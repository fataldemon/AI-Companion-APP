// ============================================================
// 聊天输入组件 - 文字输入 + 语音 + 摄像头按钮
// ============================================================

import React, { useState } from 'react';
import {
  View,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../utils/constants';
import { useLLMStore } from '../../stores/useLLMStore';
import { useChatStore } from '../../stores/useChatStore';

interface ChatInputProps {
  onSendMessage: (text: string, images?: string[]) => void;
  onVoicePress: () => void;
  onCameraPress: () => void;
  isGenerating: boolean;
}

export function ChatInput({
  onSendMessage,
  onVoicePress,
  onCameraPress,
  isGenerating,
}: ChatInputProps) {
  const [text, setText] = useState('');
  const activeConfig = useLLMStore((s) => s.activeConfig);
  const stopGeneration = useChatStore((s) => s.stopGeneration);
  const supportsMultiModal = activeConfig?.supportsMultiModal ?? false;

  const handleSend = () => {
    const trimmed = text.trim();
    if (!trimmed) return;
    onSendMessage(trimmed);
    setText('');
  };

  return (
    <View style={styles.container}>
      {/* 摄像头按钮 - 仅多模态模型显示 */}
      {supportsMultiModal && (
        <TouchableOpacity
          style={styles.iconButton}
          onPress={onCameraPress}
          disabled={isGenerating}
        >
          <Ionicons
            name="camera-outline"
            size={24}
            color={isGenerating ? COLORS.textMuted : COLORS.primary}
          />
        </TouchableOpacity>
      )}

      {/* 语音按钮 */}
      <TouchableOpacity
        style={styles.iconButton}
        onPress={onVoicePress}
        disabled={isGenerating}
      >
        <Ionicons
          name="mic-outline"
          size={24}
          color={isGenerating ? COLORS.textMuted : COLORS.primary}
        />
      </TouchableOpacity>

      {/* 文字输入框 */}
      <View style={styles.inputWrapper}>
        <TextInput
          style={styles.input}
          value={text}
          onChangeText={setText}
          placeholder={activeConfig ? '输入消息...' : '请先配置大模型'}
          placeholderTextColor={COLORS.textMuted}
          multiline
          maxLength={4096}
          editable={!isGenerating && !!activeConfig}
          onSubmitEditing={handleSend}
          returnKeyType="send"
        />
      </View>

      {/* 发送/停止按钮 */}
      {isGenerating ? (
        <TouchableOpacity style={styles.stopButton} onPress={stopGeneration}>
          <Ionicons name="stop-circle" size={28} color={COLORS.error} />
        </TouchableOpacity>
      ) : (
        <TouchableOpacity
          style={[styles.sendButton, !text.trim() && styles.sendButtonDisabled]}
          onPress={handleSend}
          disabled={!text.trim() || !activeConfig}
        >
          <Ionicons
            name="send"
            size={20}
            color={text.trim() && activeConfig ? '#FFF' : COLORS.textMuted}
          />
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 8,
    paddingVertical: 8,
    backgroundColor: COLORS.backgroundLight,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    gap: 4,
  },
  iconButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  inputWrapper: {
    flex: 1,
    backgroundColor: COLORS.inputBg,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    maxHeight: 120,
  },
  input: {
    color: COLORS.text,
    fontSize: 15,
    lineHeight: 20,
    maxHeight: 100,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonDisabled: {
    backgroundColor: COLORS.inputBg,
  },
  stopButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
