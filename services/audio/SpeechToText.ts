// ============================================================
// 语音转文字服务 (STT)
// 支持通过 Whisper API 或其他兼容接口进行语音识别
// ============================================================

import { Audio } from 'expo-av';
import * as FileSystem from 'expo-file-system';

/** STT 配置 */
export interface STTConfig {
  apiUrl: string; // Whisper API 地址
  apiKey?: string;
  language?: string;
  model?: string;
}

/** 录音状态 */
export type RecordingStatus = 'idle' | 'recording' | 'processing';

/** 默认 STT 配置（使用 OpenAI Whisper） */
const DEFAULT_STT_CONFIG: STTConfig = {
  apiUrl: 'https://api.openai.com/v1/audio/transcriptions',
  model: 'whisper-1',
  language: 'zh',
};

let recording: Audio.Recording | null = null;

/**
 * 开始录音
 */
export async function startRecording(): Promise<void> {
  try {
    // 请求权限
    const permission = await Audio.requestPermissionsAsync();
    if (!permission.granted) {
      throw new Error('需要麦克风权限才能录音');
    }

    // 设置音频模式
    await Audio.setAudioModeAsync({
      allowsRecordingIOS: true,
      playsInSilentModeIOS: true,
    });

    // 开始录音
    const { recording: newRecording } = await Audio.Recording.createAsync(
      Audio.RecordingOptionsPresets.HIGH_QUALITY
    );
    recording = newRecording;
  } catch (error) {
    throw new Error(`录音启动失败: ${error instanceof Error ? error.message : '未知错误'}`);
  }
}

/**
 * 停止录音并返回音频文件 URI
 */
export async function stopRecording(): Promise<string | null> {
  if (!recording) return null;

  try {
    await recording.stopAndUnloadAsync();
    await Audio.setAudioModeAsync({
      allowsRecordingIOS: false,
    });

    const uri = recording.getURI();
    recording = null;
    return uri;
  } catch (error) {
    recording = null;
    throw new Error(`停止录音失败: ${error instanceof Error ? error.message : '未知错误'}`);
  }
}

/**
 * 将音频文件发送到 Whisper API 进行语音识别
 */
export async function transcribeAudio(
  audioUri: string,
  config?: Partial<STTConfig>
): Promise<string> {
  const sttConfig = { ...DEFAULT_STT_CONFIG, ...config };

  try {
    // 读取音频文件信息
    const fileInfo = await FileSystem.getInfoAsync(audioUri);
    if (!fileInfo.exists) {
      throw new Error('音频文件不存在');
    }

    // 构建 FormData
    const formData = new FormData();
    formData.append('file', {
      uri: audioUri,
      type: 'audio/m4a',
      name: 'recording.m4a',
    } as any);
    formData.append('model', sttConfig.model || 'whisper-1');
    if (sttConfig.language) {
      formData.append('language', sttConfig.language);
    }

    // 发送请求
    const headers: Record<string, string> = {};
    if (sttConfig.apiKey) {
      headers['Authorization'] = `Bearer ${sttConfig.apiKey}`;
    }

    const response = await fetch(sttConfig.apiUrl, {
      method: 'POST',
      headers,
      body: formData,
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`语音识别失败 (${response.status}): ${errorText}`);
    }

    const result = await response.json();
    return result.text || '';
  } catch (error) {
    throw new Error(`语音识别失败: ${error instanceof Error ? error.message : '未知错误'}`);
  }
}
