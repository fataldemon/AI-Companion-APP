// ============================================================
// OpenAI Provider
// ============================================================

import { OpenAICompatibleProvider } from './LLMProvider';
import { type LLMConfig, PROVIDER_DEFAULTS } from '../../types/llm';

export class OpenAIProvider extends OpenAICompatibleProvider {
  constructor(config: LLMConfig) {
    const mergedConfig: LLMConfig = {
      ...config,
      baseUrl: config.baseUrl || PROVIDER_DEFAULTS.openai.baseUrl,
      model: config.model || PROVIDER_DEFAULTS.openai.model,
    };
    super(mergedConfig);
  }
}
