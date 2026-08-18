import { z } from 'zod';
import { Request, Response } from 'express';
import { withRetry } from '../utils/retry';
import { getServerConfig } from '../config';
import Anthropic from '@anthropic-ai/sdk';

import { renderTemplate, SiteDraft, GeneratedCopy } from '@herald/engine';

const GenerateRequestSchema = z.object({
  business: z.object({
    place_id: z.string(),
    name: z.string(),
    address: z.string(),
    phone: z.string().optional()
  })
});

export const generateHandler = async (req: Request, res: Response) => {
  try {
    const parsed = GenerateRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid request', details: parsed.error.issues });
    }

    const { business } = parsed.data;
    const config = getServerConfig();

    const businessData = {
      place_id: business.place_id,
      name: business.name,
      category: 'Local Business',
      address: business.address,
      phone: business.phone || null,
      hours: null
    };

    // 2. LLM Call for Copy
    const prompt = `You are an expert copywriter. Write website copy for a local business with the following details:
Name: ${businessData.name}
Category: ${businessData.category}
Address: ${businessData.address || 'N/A'}
Phone: ${businessData.phone || 'N/A'}
Hours: ${businessData.hours ? businessData.hours.join(', ') : 'N/A'}

Respond ONLY with a JSON object matching this schema, no markdown blocks:
{
  "headline": "Catchy short headline",
  "about": "One paragraph about the business",
  "services": ["Service 1", "Service 2", "Service 3"],
  "ctaText": "Short call to action text like 'Call Now' or 'Visit Us'"
}`;

    let copy: GeneratedCopy;

    await withRetry(async () => {
      if (config.llmProvider === 'anthropic') {
        const anthropic = new Anthropic({ apiKey: config.llmApiKey });
        const msg = await anthropic.messages.create({
          model: 'claude-3-haiku-20240307',
          max_tokens: 500,
          system: "You output only raw valid JSON without markdown wrapping.",
          messages: [{ role: 'user', content: prompt }]
        });
        const content = msg.content[0].type === 'text' ? msg.content[0].text : '{}';
        copy = JSON.parse(content);
      } else if (config.llmProvider === 'gemini') {
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-pro:generateContent?key=${config.llmApiKey}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { responseMimeType: "application/json" }
          })
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error?.message || 'Gemini error');
        copy = JSON.parse(data.candidates[0].content.parts[0].text);
      } else if (config.llmProvider === 'openrouter') {
        const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${config.llmApiKey}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            model: 'openrouter/free',
            response_format: { type: 'json_object' },
            messages: [{ role: 'system', content: 'You output only JSON.' }, { role: 'user', content: prompt }]
          })
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error?.message || 'OpenRouter error');
        copy = JSON.parse(data.choices[0].message.content);
      } else {
        const response = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${config.llmApiKey}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            model: 'gpt-4o-mini',
            response_format: { type: 'json_object' },
            messages: [{ role: 'system', content: 'You output only JSON.' }, { role: 'user', content: prompt }]
          })
        });
        const data = await response.json();
        copy = JSON.parse(data.choices[0].message.content);
      }
    }, { maxRetries: 3, timeout: 20000 });

    // 3. Assemble Draft & Template Render
    const draft: SiteDraft = {
      businessData,
      copy: copy!,
      brandTokens: {
        primaryColor: '#2563eb', // Default blue for now, can be configured later
        fontFamily: 'Inter'
      }
    };

    const html = renderTemplate(draft);

    const siteRecord = {
      id: `local_${Date.now()}`,
      business_id: `biz_${place_id}`,
      draft_json: draft,
      brand_tokens: draft.brandTokens,
      created_at: new Date().toISOString()
    };

    return res.json({ message: 'Site generated successfully (local mode)', site: siteRecord, html });

  } catch (error: any) {
    console.error('Generate error:', error);
    return res.status(502).json({ error: 'Failed to generate site', message: error.message });
  }
};
