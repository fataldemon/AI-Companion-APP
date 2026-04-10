// ============================================================
// LLM 服务入口 - Provider 工厂
// ============================================================

import { type ILLMProvider } from './LLMProvider';
import { DeepSeekProvider } from './DeepSeekProvider';
import { OpenAIProvider } from './OpenAIProvider';
import { QwenProvider } from './QwenProvider';
import { LocalProvider } from './LocalProvider';
import { type LLMConfig, type LLMProviderType } from '../../types/llm';

/**
 * 根据配置创建对应的 LLM Provider 实例
 */
export function createLLMProvider(config: LLMConfig): ILLMProvider {
  const providers: Record<LLMProviderType, new (config: LLMConfig) => ILLMProvider> = {
    deepseek: DeepSeekProvider,
    openai: OpenAIProvider,
    qwen: QwenProvider,
    local: LocalProvider,
  };

  const ProviderClass = providers[config.provider];
  if (!ProviderClass) {
    throw new Error(`不支持的模型提供商: ${config.provider}`);
  }

  return new ProviderClass(config);
}

export { type ILLMProvider } from './LLMProvider';
export { DeepSeekProvider } from './DeepSeekProvider';
export { OpenAIProvider } from './OpenAIProvider';
export { QwenProvider } from './QwenProvider';
export { LocalProvider } from './LocalProvider';
