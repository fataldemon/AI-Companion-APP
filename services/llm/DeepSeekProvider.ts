// ============================================================
// DeepSeek Provider
// ============================================================

import { OpenAICompatibleProvider } from './LLMProvider';
import { type LLMConfig, PROVIDER_DEFAULTS } from '../../types/llm';

export class DeepSeekProvider extends OpenAICompatibleProvider {
  constructor(config: LLMConfig) {
    const mergedConfig: LLMConfig = {
      ...config,
      baseUrl: config.baseUrl || PROVIDER_DEFAULTS.deepseek.baseUrl,
      model: config.model || PROVIDER_DEFAULTS.deepseek.model,
    };
    super(mergedConfig);
  }
}
