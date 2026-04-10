// ============================================================
// 认证与安全相关类型定义
// ============================================================

/** 生物识别类型 */
export type BiometricType = 'fingerprint' | 'facial' | 'iris';

/** 生物识别配置 */
export interface BiometricConfig {
  enabled: boolean;
  requiredForAppLaunch: boolean;
  requiredForApiKeyAccess: boolean;
  fallbackToPin: boolean;
}

/** 权限状态 */
export type PermissionStatus = 'granted' | 'denied' | 'undetermined';

/** 应用权限 */
export interface AppPermissions {
  camera: PermissionStatus;
  microphone: PermissionStatus;
  storage: PermissionStatus;
  biometric: PermissionStatus;
}

/** 用户配置档案 */
export interface UserProfile {
  id: string;
  name: string;
  activeLLMConfigId: string;
  activeModel3DConfigId: string;
  biometricConfig: BiometricConfig;
  createdAt: number;
}
