// ============================================================
// 生物识别认证服务 - 指纹/面容识别
// ============================================================

import * as LocalAuthentication from 'expo-local-authentication';
import { type BiometricType } from '../../types/auth';

/** 认证结果 */
export interface AuthResult {
  success: boolean;
  error?: string;
}

/**
 * 检查设备是否支持生物识别
 */
export async function isBiometricSupported(): Promise<boolean> {
  const compatible = await LocalAuthentication.hasHardwareAsync();
  return compatible;
}

/**
 * 检查是否已注册生物识别数据（如已录入指纹）
 */
export async function isBiometricEnrolled(): Promise<boolean> {
  const enrolled = await LocalAuthentication.isEnrolledAsync();
  return enrolled;
}

/**
 * 获取支持的生物识别类型
 */
export async function getSupportedBiometricTypes(): Promise<BiometricType[]> {
  const types = await LocalAuthentication.supportedAuthenticationTypesAsync();
  const typeMap: Record<number, BiometricType> = {
    [LocalAuthentication.AuthenticationType.FINGERPRINT]: 'fingerprint',
    [LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION]: 'facial',
    [LocalAuthentication.AuthenticationType.IRIS]: 'iris',
  };

  return types.map((t) => typeMap[t]).filter(Boolean);
}

/**
 * 执行生物识别认证
 */
export async function authenticate(
  promptMessage: string = '请验证身份'
): Promise<AuthResult> {
  try {
    // 检查硬件支持
    const isSupported = await isBiometricSupported();
    if (!isSupported) {
      return { success: false, error: '设备不支持生物识别' };
    }

    // 检查是否已注册
    const isEnrolled = await isBiometricEnrolled();
    if (!isEnrolled) {
      return { success: false, error: '未注册生物识别数据，请先在系统设置中录入指纹或面容' };
    }

    // 执行认证
    const result = await LocalAuthentication.authenticateAsync({
      promptMessage,
      cancelLabel: '取消',
      fallbackLabel: '使用密码',
      disableDeviceFallback: false, // 允许回退到设备密码
    });

    if (result.success) {
      return { success: true };
    } else {
      const errorMsg = 'error' in result ? String(result.error) : '';
      return {
        success: false,
        error: errorMsg === 'user_cancel' ? '用户取消了验证' : '验证失败',
      };
    }
  } catch (error) {
    return {
      success: false,
      error: `认证异常: ${error instanceof Error ? error.message : '未知错误'}`,
    };
  }
}

/**
 * 获取生物识别能力描述
 */
export async function getBiometricDescription(): Promise<string> {
  const types = await getSupportedBiometricTypes();
  if (types.length === 0) return '不支持生物识别';

  const typeNames: Record<BiometricType, string> = {
    fingerprint: '指纹识别',
    facial: '面容识别',
    iris: '虹膜识别',
  };

  return types.map((t) => typeNames[t]).join('、');
}
