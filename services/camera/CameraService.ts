// ============================================================
// 摄像头服务 - 拍照并转换为 base64 用于多模态输入
// ============================================================

import { Camera } from 'expo-camera';
import * as FileSystem from 'expo-file-system';

/** 拍照结果 */
export interface CaptureResult {
  uri: string;
  base64: string;
  width: number;
  height: number;
}

/**
 * 请求摄像头权限
 */
export async function requestCameraPermission(): Promise<boolean> {
  const { status } = await Camera.requestCameraPermissionsAsync();
  return status === 'granted';
}

/**
 * 检查摄像头权限
 */
export async function checkCameraPermission(): Promise<boolean> {
  const { status } = await Camera.getCameraPermissionsAsync();
  return status === 'granted';
}

/**
 * 将图片文件转换为 base64 data URL
 */
export async function imageToBase64DataUrl(uri: string): Promise<string> {
  const base64 = await FileSystem.readAsStringAsync(uri, {
    encoding: FileSystem.EncodingType.Base64,
  });
  return `data:image/jpeg;base64,${base64}`;
}

/**
 * 构建多模态图片消息内容
 */
export function buildImageContent(base64DataUrl: string, prompt?: string) {
  const content: any[] = [];

  if (prompt) {
    content.push({ type: 'text', text: prompt });
  }

  content.push({
    type: 'image_url',
    image_url: {
      url: base64DataUrl,
      detail: 'auto',
    },
  });

  return content;
}
