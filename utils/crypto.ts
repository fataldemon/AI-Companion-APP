// ============================================================
// 加密工具 - 用于安全存储 API Key 等敏感数据
// ============================================================

import * as SecureStore from 'expo-secure-store';
import { SECURE_STORAGE_KEYS } from './constants';

/**
 * 安全存储 API Key
 */
export async function saveApiKey(configId: string, apiKey: string): Promise<void> {
  const key = `${SECURE_STORAGE_KEYS.API_KEY_PREFIX}${configId}`;
  await SecureStore.setItemAsync(key, apiKey);
}

/**
 * 读取 API Key
 */
export async function getApiKey(configId: string): Promise<string | null> {
  const key = `${SECURE_STORAGE_KEYS.API_KEY_PREFIX}${configId}`;
  return await SecureStore.getItemAsync(key);
}

/**
 * 删除 API Key
 */
export async function deleteApiKey(configId: string): Promise<void> {
  const key = `${SECURE_STORAGE_KEYS.API_KEY_PREFIX}${configId}`;
  await SecureStore.deleteItemAsync(key);
}

/**
 * 保存 PIN 码
 */
export async function savePinCode(pin: string): Promise<void> {
  await SecureStore.setItemAsync(SECURE_STORAGE_KEYS.PIN_CODE, pin);
}

/**
 * 验证 PIN 码
 */
export async function verifyPinCode(pin: string): Promise<boolean> {
  const stored = await SecureStore.getItemAsync(SECURE_STORAGE_KEYS.PIN_CODE);
  return stored === pin;
}

/**
 * 生成唯一 ID
 */
export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substring(2);
}

/**
 * 遮蔽 API Key 显示
 */
export function maskApiKey(apiKey: string): string {
  if (!apiKey || apiKey.length < 8) return '****';
  return apiKey.substring(0, 4) + '****' + apiKey.substring(apiKey.length - 4);
}
