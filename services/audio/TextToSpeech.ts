// ============================================================
// 文字转语音服务 (TTS)
// 使用 expo-speech 进行本地语音合成
// ============================================================

import * as Speech from 'expo-speech';

/** TTS 配置 */
export interface TTSConfig {
  enabled: boolean;
  language: string;
  pitch: number; // 0.5 - 2.0
  rate: number; // 0.1 - 2.0
  voice?: string; // 特定语音引擎
}

/** 默认 TTS 配置 */
export const DEFAULT_TTS_CONFIG: TTSConfig = {
  enabled: false,
  language: 'zh-CN',
  pitch: 1.0,
  rate: 1.0,
};

/**
 * 朗读文本
 */
export async function speak(
  text: string,
  config?: Partial<TTSConfig>
): Promise<void> {
  const ttsConfig = { ...DEFAULT_TTS_CONFIG, ...config };

  if (!ttsConfig.enabled) return;

  // 先停止当前朗读
  await stopSpeaking();

  return new Promise<void>((resolve, reject) => {
    Speech.speak(text, {
      language: ttsConfig.language,
      pitch: ttsConfig.pitch,
      rate: ttsConfig.rate,
      voice: ttsConfig.voice,
      onDone: () => resolve(),
      onError: (error) => reject(new Error(`TTS 错误: ${error}`)),
    });
  });
}

/**
 * 停止朗读
 */
export async function stopSpeaking(): Promise<void> {
  const isSpeaking = await Speech.isSpeakingAsync();
  if (isSpeaking) {
    Speech.stop();
  }
}

/**
 * 获取可用的语音列表
 */
export async function getAvailableVoices(): Promise<Speech.Voice[]> {
  return await Speech.getAvailableVoicesAsync();
}

/**
 * 检查是否正在朗读
 */
export async function isSpeaking(): Promise<boolean> {
  return await Speech.isSpeakingAsync();
}
