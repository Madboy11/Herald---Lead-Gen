import prompts from 'prompts';
import { ConfigSchema, Config } from '@herald/engine';
import { loadConfig, saveConfig, validateLLMKey } from './configUtils';

export async function runWizard() {
  console.log("Welcome to HERALD Setup Wizard\\n");
  const currentConfig = loadConfig();
  let selectedProvider = currentConfig.llmProvider || 'anthropic';

  const responses = await prompts([

    {
      type: 'select',
      name: 'llmProvider',
      message: 'LLM Provider:',
      choices: [
        { title: 'Anthropic (Claude)', value: 'anthropic' },
        { title: 'OpenAI', value: 'openai' },
        { title: 'Google Gemini (AI Studio)', value: 'gemini' },
        { title: 'OpenRouter (Free/Paid Models)', value: 'openrouter' }
      ],
      initial: currentConfig.llmProvider === 'openai' ? 1 : (currentConfig.llmProvider === 'gemini' ? 2 : (currentConfig.llmProvider === 'openrouter' ? 3 : 0)),
      onState: (state: any) => {
        if (state.value) selectedProvider = state.value;
      }
    },
    {
      type: 'password',
      name: 'llmApiKey',
      message: 'LLM API Key:',
      initial: currentConfig.llmApiKey,
      validate: async (val: string) => {
        if (!val) return 'Required';
        const isValid = await validateLLMKey(selectedProvider, val);
        return isValid ? true : 'Invalid LLM API Key (401 Unauthorized)';
      }
    },

    {
      type: 'number',
      name: 'serverPort',
      message: 'Local Server Port:',
      initial: currentConfig.serverPort || 4177
    }
  ], {
    onCancel: () => {
      console.log("\\nSetup cancelled.");
      process.exit(1);
    }
  });

  // Final zod validation to ensure completeness
  try {
    const finalConfig = ConfigSchema.parse({ ...currentConfig, ...responses });
    saveConfig(finalConfig);
    console.log("\\nConfig saved to ~/.herald/config.json");
    console.log("Wizard complete! Ready to start the server.");
  } catch (err: any) {
    console.error("\\nConfig validation failed:");
    console.error(err.errors);
    process.exit(1);
  }
}
