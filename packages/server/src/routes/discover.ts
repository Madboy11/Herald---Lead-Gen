import { z } from 'zod';
import { Request, Response } from 'express';
import { withRetry } from '../utils/retry';
import { getServerConfig } from '../config';
import Anthropic from '@anthropic-ai/sdk';

import { scrapeGoogleMaps } from '../utils/scraper';

const DiscoverRequestSchema = z.object({
  lat: z.number(),
  lng: z.number(),
  radius: z.number().max(50000).default(5000), // meters, max 50km
  targetCount: z.number().max(500).default(100),
  generateBriefs: z.boolean().default(true)
});

export const discoverHandler = async (req: Request, res: Response) => {
  try {
    const parsed = DiscoverRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid request', details: parsed.error.issues });
    }

    const { lat, lng, radius, targetCount, generateBriefs } = parsed.data;
    const config = getServerConfig();
    
    // 1. Prepare Broad Overpass Query
    // Use the user's radius directly (up to 50km per schema)
    const overpassQuery = `[out:json][timeout:25];(node["amenity"](around:${radius}, ${lat}, ${lng});node["shop"](around:${radius}, ${lat}, ${lng});node["leisure"](around:${radius}, ${lat}, ${lng});node["tourism"](around:${radius}, ${lat}, ${lng});node["craft"](around:${radius}, ${lat}, ${lng}););out tags;`;

    // 2. Fetch from both sources in parallel
    const [scrapedCandidates, overpassNodes] = await Promise.all([
      scrapeGoogleMaps('stores, restaurants, clinics', lat, lng).catch(e => {
        console.error("Puppeteer scraping failed:", e);
        return [];
      }),
      withRetry(
        async () => {
          const response = await fetch('https://overpass-api.de/api/interpreter', {
            method: 'POST',
            body: 'data=' + encodeURIComponent(overpassQuery),
            headers: { 
              'Content-Type': 'application/x-www-form-urlencoded',
              'Accept': 'application/json',
              'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
            }
          });
          if (!response.ok) throw new Error(`Overpass API error: ${response.statusText}`);
          const data = await response.json();
          return data.elements || [];
        },
        { maxRetries: 3, timeout: 10000 }
      ).catch(e => {
        console.error("Overpass fetching failed:", e);
        return [];
      })
    ]);

    const overpassCandidates = [];
    for (const node of overpassNodes) {
      if (!node.id || !node.tags || !node.tags.name) continue;
      
      const hasWebsite = node.tags.website || node.tags["contact:website"];
      let businessType = node.tags.amenity || node.tags.shop || node.tags.leisure || node.tags.tourism || node.tags.craft || 'Business';
      businessType = businessType.replace(/_/g, ' '); // 'fast_food' -> 'fast food'
      
      overpassCandidates.push({
        place_id: `osm-${node.id}`,
        name: node.tags.name,
        address: node.tags["addr:street"] 
          ? `${node.tags["addr:housenumber"] || ''} ${node.tags["addr:street"]}`.trim() 
          : 'Address unknown',
        phone: node.tags.phone || node.tags["contact:phone"],
        website: hasWebsite ? 'yes' : undefined,
        type: businessType
      });
    }

    // 4. Merge and Deduplicate
    const allCandidates = [...scrapedCandidates, ...overpassCandidates];
    const uniqueCandidates = [];
    const seenNames = new Set<string>();

    for (const c of allCandidates) {
      const lowerName = c.name.toLowerCase().trim();
      if (!seenNames.has(lowerName)) {
        seenNames.add(lowerName);
        if (!c.type) c.type = 'Business'; // Ensure all have a type
        uniqueCandidates.push(c);
      }
    }

    // Cap the candidates to the target count
    const candidates = uniqueCandidates.slice(0, targetCount);

    if (candidates.length === 0) {
      return res.json({ candidates: [] });
    }

    let briefs: string[] = [];

    if (generateBriefs) {
      // Prepare LLM batch enrichment
      // If the list is large, we might want to cap it, but we'll try sending up to targetCount
      const listForLLM = candidates.map((c, i) => `[${i}] Name: ${c.name}, Address: ${c.address}, Type: ${c.type}`).join('\n');
      const prompt = `You are an expert business analyst. Here is a list of local businesses.
  For each business, write a short, professional 1-sentence brief describing what they likely do or offer based on their name and type.

  List:
  ${listForLLM}

  Respond ONLY with a JSON array of strings, where each string is the brief corresponding to the index in the list. Do not use markdown blocks.
  Example format:
  ["Brief for index 0", "Brief for index 1", ...]`;

      try {
        await withRetry(async () => {
          if (config.llmProvider === 'anthropic') {
            const anthropic = new Anthropic({ apiKey: config.llmApiKey });
            const msg = await anthropic.messages.create({
              model: 'claude-3-haiku-20240307',
              max_tokens: 4000,
              system: "You output only raw valid JSON arrays without markdown wrapping.",
              messages: [{ role: 'user', content: prompt }]
            });
            const content = msg.content[0].type === 'text' ? msg.content[0].text : '[]';
            briefs = JSON.parse(content);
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
            briefs = JSON.parse(data.candidates[0].content.parts[0].text);
          } else if (config.llmProvider === 'openrouter') {
            const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
              method: 'POST',
              headers: {
                'Authorization': `Bearer ${config.llmApiKey}`,
                'Content-Type': 'application/json'
              },
              body: JSON.stringify({
                model: 'openrouter/free',
                messages: [{ role: 'system', content: 'You output only JSON arrays.' }, { role: 'user', content: prompt }]
              })
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error?.message || 'OpenRouter error');
            briefs = JSON.parse(data.choices[0].message.content);
          } else {
            const response = await fetch('https://api.openai.com/v1/chat/completions', {
              method: 'POST',
              headers: {
                'Authorization': `Bearer ${config.llmApiKey}`,
                'Content-Type': 'application/json'
              },
              body: JSON.stringify({
                model: 'gpt-4o-mini',
                messages: [{ role: 'system', content: 'You output only JSON arrays.' }, { role: 'user', content: prompt }]
              })
            });
            const data = await response.json();
            briefs = JSON.parse(data.choices[0].message.content);
          }
        }, { maxRetries: 2, timeout: 30000 });
      } catch (e) {
        console.error('Failed to generate AI briefs, defaulting to empty strings', e);
        briefs = Array(candidates.length).fill('');
      }
    }

    // Attach type and brief to each candidate
    const enrichedCandidates = candidates.map((c, i) => ({
      ...c,
      brief: briefs[i] || (generateBriefs ? 'Details not available.' : 'AI Brief disabled.')
    }));

    return res.json({ candidates: enrichedCandidates });

  } catch (error: any) {
    console.error('Discover error:', error);
    return res.status(502).json({ error: 'Failed to discover businesses', message: error.message });
  }
};
