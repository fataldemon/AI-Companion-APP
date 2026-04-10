// ============================================================
// LLM Provider - 统一接口 + OpenAI 兼容基类
// ============================================================

import {
  type LLMConfig,
  type Message,
  type MultiModalMessage,
  type LLMOptions,
  type ChatCompletionRequest,
  type ChatCompletionResponse,
  type ChatCompletionChunk,
} from '../../types/llm';

/**
 * LLM Provider 统一接口
 */
export interface ILLMProvider {
  readonly name: string;
  readonly config: LLMConfig;

  /** 发送文本消息（流式） */
  sendMessageStream(
    messages: Message[],
    options?: LLMOptions,
    onChunk?: (text: string) => void
  ): Promise<string>;

  /** 发送多模态消息（流式） */
  sendMultiModalStream(
    messages: MultiModalMessage[],
    options?: LLMOptions,
    onChunk?: (text: string) => void
  ): Promise<string>;

  /** 验证配置是否有效（连接测试） */
  validateConfig(): Promise<{ success: boolean; message: string }>;
}

/**
 * OpenAI 兼容基类 - 所有 Provider 继承此类
 * 因为 DeepSeek、Qwen、本地模型都兼容 OpenAI 的 Chat Completions API
 */
export class OpenAICompatibleProvider implements ILLMProvider {
  readonly name: string;
  readonly config: LLMConfig;

  constructor(config: LLMConfig) {
    this.config = config;
    this.name = config.name || config.provider;
  }

  /**
   * 获取完整的 API URL
   */
  protected getApiUrl(): string {
    const baseUrl = this.config.baseUrl.replace(/\/+$/, '');
    return `${baseUrl}/chat/completions`;
  }

  /**
   * 构建请求头
   */
  protected getHeaders(): Record<string, string> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (this.config.apiKey) {
      headers['Authorization'] = `Bearer ${this.config.apiKey}`;
    }
    return headers;
  }

  /**
   * 构建请求体
   */
  protected buildRequestBody(
    messages: (Message | MultiModalMessage)[],
    options?: LLMOptions
  ): ChatCompletionRequest {
    return {
      model: this.config.model,
      messages,
      temperature: options?.temperature ?? this.config.temperature,
      max_tokens: options?.maxTokens ?? this.config.maxTokens,
      stream: options?.stream ?? true,
    };
  }

  /**
   * 发送文本消息（流式）
   */
  async sendMessageStream(
    messages: Message[],
    options?: LLMOptions,
    onChunk?: (text: string) => void
  ): Promise<string> {
    // 添加系统 prompt
    const fullMessages: Message[] = [];
    if (this.config.systemPrompt) {
      fullMessages.push({ role: 'system', content: this.config.systemPrompt });
    }
    fullMessages.push(...messages);

    return this.doStreamRequest(fullMessages, options, onChunk);
  }

  /**
   * 发送多模态消息（流式）
   */
  async sendMultiModalStream(
    messages: MultiModalMessage[],
    options?: LLMOptions,
    onChunk?: (text: string) => void
  ): Promise<string> {
    if (!this.config.supportsMultiModal) {
      throw new Error(`模型 ${this.config.model} 不支持多模态输入`);
    }

    const fullMessages: MultiModalMessage[] = [];
    if (this.config.systemPrompt) {
      fullMessages.push({ role: 'system', content: this.config.systemPrompt });
    }
    fullMessages.push(...messages);

    return this.doStreamRequest(fullMessages, options, onChunk);
  }

  /**
   * 执行流式请求
   */
  protected async doStreamRequest(
    messages: (Message | MultiModalMessage)[],
    options?: LLMOptions,
    onChunk?: (text: string) => void
  ): Promise<string> {
    const url = this.getApiUrl();
    const headers = this.getHeaders();
    const body = this.buildRequestBody(messages, { ...options, stream: true });

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers,
        body: JSON.stringify(body),
        signal: options?.signal,
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`API 请求失败 (${response.status}): ${errorText}`);
      }

      // 处理流式响应
      const reader = response.body?.getReader();
      if (!reader) {
        // 降级为非流式处理
        const data: ChatCompletionResponse = await response.json();
        const content = data.choices?.[0]?.message?.content || '';
        onChunk?.(content);
        return content;
      }

      const decoder = new TextDecoder();
      let fullContent = '';
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed || !trimmed.startsWith('data: ')) continue;

          const data = trimmed.slice(6);
          if (data === '[DONE]') continue;

          try {
            const chunk: ChatCompletionChunk = JSON.parse(data);
            const content = chunk.choices?.[0]?.delta?.content;
            if (content) {
              fullContent += content;
              onChunk?.(content);
            }
          } catch {
            // 忽略解析错误的行
          }
        }
      }

      return fullContent;
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        throw new Error('请求已取消');
      }
      throw error;
    }
  }

  /**
   * 验证配置（连接测试）
   */
  async validateConfig(): Promise<{ success: boolean; message: string }> {
    try {
      const url = this.getApiUrl();
      const headers = this.getHeaders();
      const body: ChatCompletionRequest = {
        model: this.config.model,
        messages: [{ role: 'user', content: 'Hi' }],
        max_tokens: 5,
        stream: false,
      };

      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 10000);

      const response = await fetch(url, {
        method: 'POST',
        headers,
        body: JSON.stringify(body),
        signal: controller.signal,
      });

      clearTimeout(timeout);

      if (response.ok) {
        return { success: true, message: '连接成功！模型响应正常。' };
      } else {
        const errorText = await response.text();
        return {
          success: false,
          message: `连接失败 (${response.status}): ${errorText.substring(0, 200)}`,
        };
      }
    } catch (error) {
      const msg = error instanceof Error ? error.message : '未知错误';
      return { success: false, message: `连接失败: ${msg}` };
    }
  }
}
