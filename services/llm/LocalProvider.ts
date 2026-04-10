// ============================================================
// 本地/私有部署模型 Provider
// 用户自定义 baseUrl + model，通过 OpenAI 兼容接口调用
// ============================================================

import { OpenAICompatibleProvider } from './LLMProvider';
import { type LLMConfig } from '../../types/llm';

export class LocalProvider extends OpenAICompatibleProvider {
  constructor(config: LLMConfig) {
    if (!config.baseUrl) {
      throw new Error('本地模型必须配置 API 地址 (Base URL)');
    }
    if (!config.model) {
      throw new Error('本地模型必须配置模型名称');
    }
    super(config);
  }
}
