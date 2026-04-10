// ============================================================
// 聊天相关类型定义
// ============================================================

/** 聊天消息状态 */
export type ChatMessageStatus = 'sending' | 'streaming' | 'done' | 'error';

/** 聊天消息 */
export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
  status: ChatMessageStatus;
  /** 附带的图片（base64） */
  images?: string[];
  /** 解析出的动作指令 */
  actions?: string[];
}

/** 会话 */
export interface ChatSession {
  id: string;
  title: string;
  messages: ChatMessage[];
  createdAt: number;
  updatedAt: number;
  llmConfigId: string; // 关联的 LLM 配置
}
