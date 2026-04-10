// ============================================================
// 认证与安全状态管理
// ============================================================

import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { type BiometricConfig, type AppPermissions } from '../types/auth';
import { STORAGE_KEYS } from '../utils/constants';
import * as BiometricService from '../services/auth/BiometricService';
import * as PermissionManager from '../services/permission/PermissionManager';

interface AuthStore {
  isAuthenticated: boolean;
  biometricConfig: BiometricConfig;
  biometricDescription: string;
  permissions: AppPermissions;
  isLoading: boolean;

  // Actions
  loadConfig: () => Promise<void>;
  updateBiometricConfig: (updates: Partial<BiometricConfig>) => Promise<void>;
  authenticate: (prompt?: string) => Promise<boolean>;
  refreshPermissions: () => Promise<void>;
  requestPermission: (type: 'camera' | 'microphone') => Promise<boolean>;
  setAuthenticated: (value: boolean) => void;
}

const DEFAULT_BIOMETRIC_CONFIG: BiometricConfig = {
  enabled: false,
  requiredForAppLaunch: false,
  requiredForApiKeyAccess: true,
  fallbackToPin: true,
};

export const useAuthStore = create<AuthStore>((set, get) => ({
  isAuthenticated: false,
  biometricConfig: DEFAULT_BIOMETRIC_CONFIG,
  biometricDescription: '',
  permissions: {
    camera: 'undetermined',
    microphone: 'undetermined',
    storage: 'granted',
    biometric: 'undetermined',
  },
  isLoading: false,

  loadConfig: async () => {
    set({ isLoading: true });
    try {
      // 加载生物识别配置
      const data = await AsyncStorage.getItem(STORAGE_KEYS.BIOMETRIC_CONFIG);
      if (data) {
        const biometricConfig: BiometricConfig = JSON.parse(data);
        set({ biometricConfig });
      }

      // 获取生物识别能力描述
      const description = await BiometricService.getBiometricDescription();
      set({ biometricDescription: description });

      // 获取权限状态
      const permissions = await PermissionManager.getAllPermissions();
      set({ permissions });

      // 如果不需要启动验证，直接标记为已认证
      const config = get().biometricConfig;
      if (!config.enabled || !config.requiredForAppLaunch) {
        set({ isAuthenticated: true });
      }
    } catch (error) {
      console.error('加载认证配置失败:', error);
      set({ isAuthenticated: true }); // 出错时不阻止使用
    } finally {
      set({ isLoading: false });
    }
  },

  updateBiometricConfig: async (updates) => {
    const config = { ...get().biometricConfig, ...updates };
    await AsyncStorage.setItem(STORAGE_KEYS.BIOMETRIC_CONFIG, JSON.stringify(config));
    set({ biometricConfig: config });
  },

  authenticate: async (prompt) => {
    const result = await BiometricService.authenticate(prompt);
    if (result.success) {
      set({ isAuthenticated: true });
    }
    return result.success;
  },

  refreshPermissions: async () => {
    const permissions = await PermissionManager.getAllPermissions();
    set({ permissions });
  },

  requestPermission: async (type) => {
    let status;
    if (type === 'camera') {
      status = await PermissionManager.requestCameraPermission();
    } else {
      status = await PermissionManager.requestMicrophonePermission();
    }
    await get().refreshPermissions();
    return status === 'granted';
  },

  setAuthenticated: (value) => {
    set({ isAuthenticated: value });
  },
}));
