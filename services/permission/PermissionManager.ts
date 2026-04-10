// ============================================================
// 权限管理服务 - 统一管理应用权限
// ============================================================

import { Camera } from 'expo-camera';
import { Audio } from 'expo-av';
import * as LocalAuthentication from 'expo-local-authentication';
import { type AppPermissions, type PermissionStatus } from '../../types/auth';

/**
 * 获取所有权限状态
 */
export async function getAllPermissions(): Promise<AppPermissions> {
  const [camera, microphone, biometric] = await Promise.all([
    getCameraPermission(),
    getMicrophonePermission(),
    getBiometricPermission(),
  ]);

  return {
    camera,
    microphone,
    storage: 'granted', // Android 13+ 不需要存储权限，使用 scoped storage
    biometric,
  };
}

/**
 * 获取摄像头权限状态
 */
async function getCameraPermission(): Promise<PermissionStatus> {
  const { status } = await Camera.getCameraPermissionsAsync();
  return mapStatus(status);
}

/**
 * 获取麦克风权限状态
 */
async function getMicrophonePermission(): Promise<PermissionStatus> {
  const { status } = await Audio.getPermissionsAsync();
  return mapStatus(status);
}

/**
 * 获取生物识别权限状态
 */
async function getBiometricPermission(): Promise<PermissionStatus> {
  const isSupported = await LocalAuthentication.hasHardwareAsync();
  if (!isSupported) return 'denied';
  const isEnrolled = await LocalAuthentication.isEnrolledAsync();
  return isEnrolled ? 'granted' : 'undetermined';
}

/**
 * 请求摄像头权限
 */
export async function requestCameraPermission(): Promise<PermissionStatus> {
  const { status } = await Camera.requestCameraPermissionsAsync();
  return mapStatus(status);
}

/**
 * 请求麦克风权限
 */
export async function requestMicrophonePermission(): Promise<PermissionStatus> {
  const { status } = await Audio.requestPermissionsAsync();
  return mapStatus(status);
}

/**
 * 映射 Expo 权限状态到应用权限状态
 */
function mapStatus(status: string): PermissionStatus {
  switch (status) {
    case 'granted':
      return 'granted';
    case 'denied':
      return 'denied';
    default:
      return 'undetermined';
  }
}

/**
 * 权限名称映射
 */
export const PERMISSION_LABELS: Record<keyof AppPermissions, { name: string; description: string }> = {
  camera: { name: '摄像头', description: '用于多模态图像输入' },
  microphone: { name: '麦克风', description: '用于语音输入' },
  storage: { name: '存储', description: '用于保存/加载3D模型文件' },
  biometric: { name: '生物识别', description: '用于指纹/面容身份验证' },
};
