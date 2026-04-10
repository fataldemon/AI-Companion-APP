// ============================================================
// LLM 配置状态管理
// ============================================================

import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { type LLMConfig, type LLMProviderType, PROVIDER_DEFAULTS } from '../types/llm';
import { STORAGE_KEYS } from '../utils/constants';
import { generateId } from '../utils/crypto';
import { DEFAULT_SYSTEM_PROMPT } from '../utils/constants';

interface LLMStore {
  configs: LLMConfig[];
  activeConfig: LLMConfig | null;
  isLoading: boolean;

  // Actions
  loadConfigs: () => Promise<void>;
  addConfig: (config: Omit<LLMConfig, 'id' | 'isActive'>) => Promise<void>;
  updateConfig: (id: string, updates: Partial<LLMConfig>) => Promise<void>;
  deleteConfig: (id: string) => Promise<void>;
  setActiveConfig: (id: string) => Promise<void>;
  createDefaultConfig: (provider: LLMProviderType) => Omit<LLMConfig, 'id' | 'isActive'>;
}

export const useLLMStore = create<LLMStore>((set, get) => ({
  configs: [],
  activeConfig: null,
  isLoading: false,

  loadConfigs: async () => {
    set({ isLoading: true });
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.LLM_CONFIGS);
      if (data) {
        const configs: LLMConfig[] = JSON.parse(data);
        const activeConfig = configs.find((c) => c.isActive) || null;
        set({ configs, activeConfig });
      }
    } catch (error) {
      console.error('加载 LLM 配置失败:', error);
    } finally {
      set({ isLoading: false });
    }
  },

  addConfig: async (configData) => {
    const newConfig: LLMConfig = {
      ...configData,
      id: generateId(),
      isActive: get().configs.length === 0, // 第一个配置自动激活
    };

    const configs = [...get().configs, newConfig];
    const activeConfig = newConfig.isActive ? newConfig : get().activeConfig;

    await AsyncStorage.setItem(STORAGE_KEYS.LLM_CONFIGS, JSON.stringify(configs));
    set({ configs, activeConfig });
  },

  updateConfig: async (id, updates) => {
    const configs = get().configs.map((c) =>
      c.id === id ? { ...c, ...updates } : c
    );

    await AsyncStorage.setItem(STORAGE_KEYS.LLM_CONFIGS, JSON.stringify(configs));
    const activeConfig = configs.find((c) => c.isActive) || null;
    set({ configs, activeConfig });
  },

  deleteConfig: async (id) => {
    const configs = get().configs.filter((c) => c.id !== id);

    // 如果删除的是激活的配置，激活第一个
    if (configs.length > 0 && !configs.some((c) => c.isActive)) {
      configs[0].isActive = true;
    }

    await AsyncStorage.setItem(STORAGE_KEYS.LLM_CONFIGS, JSON.stringify(configs));
    const activeConfig = configs.find((c) => c.isActive) || null;
    set({ configs, activeConfig });
  },

  setActiveConfig: async (id) => {
    const configs = get().configs.map((c) => ({
      ...c,
      isActive: c.id === id,
    }));

    await AsyncStorage.setItem(STORAGE_KEYS.LLM_CONFIGS, JSON.stringify(configs));
    const activeConfig = configs.find((c) => c.isActive) || null;
    set({ configs, activeConfig });
  },

  createDefaultConfig: (provider: LLMProviderType) => {
    const defaults = PROVIDER_DEFAULTS[provider];
    const providerNames: Record<LLMProviderType, string> = {
      deepseek: 'DeepSeek',
      openai: 'OpenAI',
      qwen: 'Qwen (通义千问)',
      local: '本地模型',
    };

    return {
      name: providerNames[provider],
      provider,
      apiKey: '',
      baseUrl: defaults.baseUrl,
      model: defaults.model,
      temperature: 0.7,
      maxTokens: 2048,
      systemPrompt: DEFAULT_SYSTEM_PROMPT,
      supportsMultiModal: false,
    };
  },
}));
