// ============================================================
// Qwen (通义千问) Provider - DashScope 兼容模式
// ============================================================

import { OpenAICompatibleProvider } from './LLMProvider';
import { type LLMConfig, PROVIDER_DEFAULTS } from '../../types/llm';

export class QwenProvider extends OpenAICompatibleProvider {
  constructor(config: LLMConfig) {
    const mergedConfig: LLMConfig = {
      ...config,
      baseUrl: config.baseUrl || PROVIDER_DEFAULTS.qwen.baseUrl,
      model: config.model || PROVIDER_DEFAULTS.qwen.model,
    };
    super(mergedConfig);
  }
}
