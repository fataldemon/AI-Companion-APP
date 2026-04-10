// ============================================================
// 语音录入按钮组件
// ============================================================

import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../utils/constants';
import { startRecording, stopRecording, transcribeAudio } from '../../services/audio/SpeechToText';
import { type RecordingStatus } from '../../services/audio/SpeechToText';

interface VoiceButtonProps {
  onTranscribed: (text: string) => void;
  visible: boolean;
  onClose: () => void;
}

export function VoiceRecordModal({ onTranscribed, visible, onClose }: VoiceButtonProps) {
  const [status, setStatus] = useState<RecordingStatus>('idle');
  const [error, setError] = useState<string>('');

  const handleStartRecording = useCallback(async () => {
    try {
      setError('');
      await startRecording();
      setStatus('recording');
    } catch (err) {
      setError(err instanceof Error ? err.message : '录音启动失败');
    }
  }, []);

  const handleStopRecording = useCallback(async () => {
    try {
      setStatus('processing');
      const uri = await stopRecording();
      if (uri) {
        const text = await transcribeAudio(uri);
        if (text) {
          onTranscribed(text);
          onClose();
        } else {
          setError('未识别到语音内容');
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : '语音识别失败');
    } finally {
      setStatus('idle');
    }
  }, [onTranscribed, onClose]);

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.modal}>
          <TouchableOpacity style={styles.closeButton} onPress={onClose}>
            <Ionicons name="close" size={24} color={COLORS.textSecondary} />
          </TouchableOpacity>

          <Text style={styles.title}>
            {status === 'idle' && '点击开始录音'}
            {status === 'recording' && '正在录音...'}
            {status === 'processing' && '识别中...'}
          </Text>

          {error ? <Text style={styles.error}>{error}</Text> : null}

          {status === 'processing' ? (
            <ActivityIndicator size="large" color={COLORS.primary} style={styles.indicator} />
          ) : (
            <TouchableOpacity
              style={[styles.recordButton, status === 'recording' && styles.recordingButton]}
              onPress={status === 'recording' ? handleStopRecording : handleStartRecording}
            >
              <Ionicons
                name={status === 'recording' ? 'stop' : 'mic'}
                size={40}
                color="#FFF"
              />
            </TouchableOpacity>
          )}

          <Text style={styles.hint}>
            {status === 'recording' ? '点击停止录音' : '点击麦克风开始'}
          </Text>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modal: {
    backgroundColor: COLORS.backgroundLight,
    borderRadius: 20,
    padding: 32,
    alignItems: 'center',
    width: '80%',
  },
  closeButton: {
    position: 'absolute',
    top: 12,
    right: 12,
  },
  title: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 24,
  },
  error: {
    color: COLORS.error,
    fontSize: 14,
    marginBottom: 16,
  },
  recordButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  recordingButton: {
    backgroundColor: COLORS.error,
  },
  indicator: {
    marginVertical: 20,
  },
  hint: {
    color: COLORS.textMuted,
    fontSize: 14,
    marginTop: 16,
  },
});
