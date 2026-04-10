// ============================================================
// 聊天状态管理
// ============================================================

import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { type ChatMessage, type ChatSession } from '../types/chat';
import { type Message, type MultiModalMessage } from '../types/llm';
import { STORAGE_KEYS } from '../utils/constants';
import { generateId } from '../utils/crypto';
import { createLLMProvider } from '../services/llm';
import { parseActions, detectNewActions } from '../services/action/ActionParser';
import { determineAction } from '../services/action/EmotionAnalyzer';
import { useLLMStore } from './useLLMStore';

interface ChatStore {
  sessions: ChatSession[];
  currentSession: ChatSession | null;
  isGenerating: boolean;
  currentAction: string; // 当前3D模型应执行的动作
  abortController: AbortController | null;

  // Actions
  loadSessions: () => Promise<void>;
  createSession: () => Promise<ChatSession>;
  setCurrentSession: (id: string) => void;
  deleteSession: (id: string) => Promise<void>;
  sendMessage: (content: string, images?: string[]) => Promise<void>;
  stopGeneration: () => void;
  setCurrentAction: (action: string) => void;
}

export const useChatStore = create<ChatStore>((set, get) => ({
  sessions: [],
  currentSession: null,
  isGenerating: false,
  currentAction: 'idle',
  abortController: null,

  loadSessions: async () => {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.CHAT_SESSIONS);
      if (data) {
        const sessions: ChatSession[] = JSON.parse(data);
        set({ sessions });
        if (sessions.length > 0) {
          set({ currentSession: sessions[0] });
        }
      }
    } catch (error) {
      console.error('加载会话失败:', error);
    }
  },

  createSession: async () => {
    const activeConfig = useLLMStore.getState().activeConfig;
    const session: ChatSession = {
      id: generateId(),
      title: '新对话',
      messages: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
      llmConfigId: activeConfig?.id || '',
    };

    const sessions = [session, ...get().sessions];
    await AsyncStorage.setItem(STORAGE_KEYS.CHAT_SESSIONS, JSON.stringify(sessions));
    set({ sessions, currentSession: session });
    return session;
  },

  setCurrentSession: (id) => {
    const session = get().sessions.find((s) => s.id === id);
    if (session) {
      set({ currentSession: session });
    }
  },

  deleteSession: async (id) => {
    const sessions = get().sessions.filter((s) => s.id !== id);
    await AsyncStorage.setItem(STORAGE_KEYS.CHAT_SESSIONS, JSON.stringify(sessions));

    const currentSession = get().currentSession;
    set({
      sessions,
      currentSession: currentSession?.id === id ? sessions[0] || null : currentSession,
    });
  },

  sendMessage: async (content, images) => {
    const { currentSession } = get();
    const activeConfig = useLLMStore.getState().activeConfig;

    if (!activeConfig) {
      throw new Error('请先配置大模型');
    }

    // 如果没有当前会话，创建一个
    let session = currentSession;
    if (!session) {
      session = await get().createSession();
    }

    // 创建用户消息
    const userMessage: ChatMessage = {
      id: generateId(),
      role: 'user',
      content,
      timestamp: Date.now(),
      status: 'done',
      images,
    };

    // 创建 AI 消息占位
    const aiMessage: ChatMessage = {
      id: generateId(),
      role: 'assistant',
      content: '',
      timestamp: Date.now(),
      status: 'sending',
      actions: [],
    };

    // 更新会话
    const updatedMessages = [...session.messages, userMessage, aiMessage];
    const updatedSession = {
      ...session,
      messages: updatedMessages,
      updatedAt: Date.now(),
      title: session.messages.length === 0 ? content.substring(0, 20) : session.title,
    };

    const sessions = get().sessions.map((s) =>
      s.id === session!.id ? updatedSession : s
    );

    const abortController = new AbortController();
    set({
      currentSession: updatedSession,
      sessions,
      isGenerating: true,
      abortController,
      currentAction: 'thinking',
    });

    try {
      // 构建消息历史
      const provider = createLLMProvider(activeConfig);
      const hasImages = images && images.length > 0;

      let fullResponse = '';
      let previousText = '';

      const onChunk = (chunk: string) => {
        fullResponse += chunk;

        // 检测新动作
        const newActions = detectNewActions(previousText, fullResponse);
        if (newActions.length > 0) {
          const { actions } = parseActions(fullResponse);
          const action = determineAction(
            actions.map((a) => a.action),
            fullResponse
          );
          set({ currentAction: action });
        }
        previousText = fullResponse;

        // 更新 AI 消息内容
        const { cleanText } = parseActions(fullResponse);
        const currentMessages = get().currentSession?.messages || [];
        const lastIdx = currentMessages.length - 1;
        if (lastIdx >= 0) {
          const updated = [...currentMessages];
          updated[lastIdx] = {
            ...updated[lastIdx],
            content: cleanText,
            status: 'streaming',
          };
          const updatedSession = { ...get().currentSession!, messages: updated };
          set({ currentSession: updatedSession });
        }
      };

      // 发送请求
      if (hasImages && activeConfig.supportsMultiModal) {
        const multiModalMessages: MultiModalMessage[] = session.messages.map((m) => ({
          role: m.role,
          content: m.content,
        }));
        multiModalMessages.push({
          role: 'user',
          content: [
            { type: 'text', text: content },
            ...images!.map((img) => ({
              type: 'image_url' as const,
              image_url: { url: img, detail: 'auto' as const },
            })),
          ],
        });
        await provider.sendMultiModalStream(multiModalMessages, { signal: abortController.signal }, onChunk);
      } else {
        const textMessages: Message[] = session.messages.map((m) => ({
          role: m.role,
          content: m.content,
        }));
        textMessages.push({ role: 'user', content });
        await provider.sendMessageStream(textMessages, { signal: abortController.signal }, onChunk);
      }

      // 完成：更新最终状态
      const { cleanText, actions } = parseActions(fullResponse);
      const finalAction = determineAction(
        actions.map((a) => a.action),
        fullResponse
      );

      const finalMessages = get().currentSession?.messages || [];
      const lastIdx = finalMessages.length - 1;
      if (lastIdx >= 0) {
        const updated = [...finalMessages];
        updated[lastIdx] = {
          ...updated[lastIdx],
          content: cleanText,
          status: 'done',
          actions: actions.map((a) => a.action),
        };
        const finalSession = {
          ...get().currentSession!,
          messages: updated,
          updatedAt: Date.now(),
        };
        const finalSessions = get().sessions.map((s) =>
          s.id === finalSession.id ? finalSession : s
        );
        await AsyncStorage.setItem(STORAGE_KEYS.CHAT_SESSIONS, JSON.stringify(finalSessions));
        set({
          currentSession: finalSession,
          sessions: finalSessions,
          currentAction: finalAction,
        });
      }
    } catch (error) {
      // 错误处理
      const errorMsg = error instanceof Error ? error.message : '未知错误';
      const errorMessages = get().currentSession?.messages || [];
      const lastIdx = errorMessages.length - 1;
      if (lastIdx >= 0) {
        const updated = [...errorMessages];
        updated[lastIdx] = {
          ...updated[lastIdx],
          content: `错误: ${errorMsg}`,
          status: 'error',
        };
        set({ currentSession: { ...get().currentSession!, messages: updated } });
      }
      set({ currentAction: 'sad' });
    } finally {
      set({ isGenerating: false, abortController: null });
      // 几秒后回到 idle
      setTimeout(() => {
        if (!get().isGenerating) {
          set({ currentAction: 'idle' });
        }
      }, 3000);
    }
  },

  stopGeneration: () => {
    const { abortController } = get();
    if (abortController) {
      abortController.abort();
    }
    set({ isGenerating: false, abortController: null });
  },

  setCurrentAction: (action) => {
    set({ currentAction: action });
  },
}));
