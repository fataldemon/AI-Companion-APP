// ============================================================
// 3D 模型配置状态管理
// ============================================================

import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { type Model3DConfig, DEFAULT_ANIMATION_MAP } from '../types/model3d';
import { STORAGE_KEYS } from '../utils/constants';
import { generateId } from '../utils/crypto';

interface ModelStore {
  configs: Model3DConfig[];
  activeConfig: Model3DConfig | null;
  isLoading: boolean;

  // Actions
  loadConfigs: () => Promise<void>;
  addConfig: (config: Omit<Model3DConfig, 'id' | 'isActive'>) => Promise<void>;
  updateConfig: (id: string, updates: Partial<Model3DConfig>) => Promise<void>;
  deleteConfig: (id: string) => Promise<void>;
  setActiveConfig: (id: string) => Promise<void>;
}

export const useModelStore = create<ModelStore>((set, get) => ({
  configs: [],
  activeConfig: null,
  isLoading: false,

  loadConfigs: async () => {
    set({ isLoading: true });
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.MODEL3D_CONFIGS);
      if (data) {
        const configs: Model3DConfig[] = JSON.parse(data);
        const activeConfig = configs.find((c) => c.isActive) || null;
        set({ configs, activeConfig });
      } else {
        // 创建默认配置
        const defaultConfig: Model3DConfig = {
          id: generateId(),
          name: '默认角色',
          modelUri: '', // 用户需要导入模型
          modelFormat: 'glb',
          scale: 1.0,
          position: [0, -1, 0],
          rotation: [0, 0, 0],
          animationMap: { ...DEFAULT_ANIMATION_MAP },
          isActive: true,
        };
        const configs = [defaultConfig];
        await AsyncStorage.setItem(STORAGE_KEYS.MODEL3D_CONFIGS, JSON.stringify(configs));
        set({ configs, activeConfig: defaultConfig });
      }
    } catch (error) {
      console.error('加载3D模型配置失败:', error);
    } finally {
      set({ isLoading: false });
    }
  },

  addConfig: async (configData) => {
    const newConfig: Model3DConfig = {
      ...configData,
      id: generateId(),
      isActive: get().configs.length === 0,
    };

    const configs = [...get().configs, newConfig];
    await AsyncStorage.setItem(STORAGE_KEYS.MODEL3D_CONFIGS, JSON.stringify(configs));
    const activeConfig = newConfig.isActive ? newConfig : get().activeConfig;
    set({ configs, activeConfig });
  },

  updateConfig: async (id, updates) => {
    const configs = get().configs.map((c) =>
      c.id === id ? { ...c, ...updates } : c
    );
    await AsyncStorage.setItem(STORAGE_KEYS.MODEL3D_CONFIGS, JSON.stringify(configs));
    const activeConfig = configs.find((c) => c.isActive) || null;
    set({ configs, activeConfig });
  },

  deleteConfig: async (id) => {
    const configs = get().configs.filter((c) => c.id !== id);
    if (configs.length > 0 && !configs.some((c) => c.isActive)) {
      configs[0].isActive = true;
    }
    await AsyncStorage.setItem(STORAGE_KEYS.MODEL3D_CONFIGS, JSON.stringify(configs));
    const activeConfig = configs.find((c) => c.isActive) || null;
    set({ configs, activeConfig });
  },

  setActiveConfig: async (id) => {
    const configs = get().configs.map((c) => ({
      ...c,
      isActive: c.id === id,
    }));
    await AsyncStorage.setItem(STORAGE_KEYS.MODEL3D_CONFIGS, JSON.stringify(configs));
    const activeConfig = configs.find((c) => c.isActive) || null;
    set({ configs, activeConfig });
  },
}));
