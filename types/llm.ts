// ============================================================
// 大模型相关类型定义
// ============================================================

/** 支持的模型提供商 */
export type LLMProviderType = 'deepseek' | 'openai' | 'qwen' | 'local';

/** 聊天消息角色 */
export type MessageRole = 'system' | 'user' | 'assistant';

/** 文本消息 */
export interface Message {
  role: MessageRole;
  content: string;
}

/** 多模态内容块 */
export interface MultiModalContentPart {
  type: 'text' | 'image_url';
  text?: string;
  image_url?: {
    url: string; // base64 data URL 或 http URL
    detail?: 'low' | 'high' | 'auto';
  };
}

/** 多模态消息 */
export interface MultiModalMessage {
  role: MessageRole;
  content: string | MultiModalContentPart[];
}

/** LLM 调用选项 */
export interface LLMOptions {
  temperature?: number;
  maxTokens?: number;
  stream?: boolean;
  signal?: AbortSignal;
}

/** LLM 配置 */
export interface LLMConfig {
  id: string;
  name: string; // 用户自定义名称
  provider: LLMProviderType;
  apiKey: string;
  baseUrl: string;
  model: string;
  temperature: number;
  maxTokens: number;
  systemPrompt: string;
  supportsMultiModal: boolean;
  isActive: boolean; // 是否为当前激活的配置
}

/** 各 Provider 默认配置 */
export const PROVIDER_DEFAULTS: Record<
  LLMProviderType,
  { baseUrl: string; model: string; models: string[] }
> = {
  deepseek: {
    baseUrl: 'https://api.deepseek.com/v1',
    model: 'deepseek-chat',
    models: ['deepseek-chat', 'deepseek-coder', 'deepseek-reasoner'],
  },
  openai: {
    baseUrl: 'https://api.openai.com/v1',
    model: 'gpt-4o',
    models: ['gpt-4o', 'gpt-4o-mini', 'gpt-4-turbo', 'gpt-3.5-turbo', 'o1', 'o1-mini'],
  },
  qwen: {
    baseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
    model: 'qwen-max',
    models: ['qwen-max', 'qwen-plus', 'qwen-turbo', 'qwen-vl-max', 'qwen-vl-plus'],
  },
  local: {
    baseUrl: '',
    model: '',
    models: [],
  },
};

/** OpenAI 兼容的 Chat Completion 请求体 */
export interface ChatCompletionRequest {
  model: string;
  messages: (Message | MultiModalMessage)[];
  temperature?: number;
  max_tokens?: number;
  stream?: boolean;
}

/** OpenAI 兼容的 Chat Completion 响应 */
export interface ChatCompletionResponse {
  id: string;
  object: string;
  created: number;
  model: string;
  choices: {
    index: number;
    message: {
      role: string;
      content: string;
    };
    finish_reason: string;
  }[];
  usage?: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

/** 流式响应的 chunk */
export interface ChatCompletionChunk {
  id: string;
  object: string;
  created: number;
  model: string;
  choices: {
    index: number;
    delta: {
      role?: string;
      content?: string;
    };
    finish_reason: string | null;
  }[];
}
