// ============================================================
// 主页 - 3D模型展示 + 快捷聊天
// ============================================================

import React, { useState, useCallback } from 'react';
import {
  View,
  FlatList,
  StyleSheet,
  useWindowDimensions,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { ModelViewer } from '../../components/three/ModelViewer';
import { ChatBubble } from '../../components/chat/ChatBubble';
import { ChatInput } from '../../components/chat/ChatInput';
import { VoiceRecordModal } from '../../components/chat/VoiceButton';
import { CameraModal } from '../../components/chat/CameraButton';
import { useChatStore } from '../../stores/useChatStore';
import { COLORS } from '../../utils/constants';

export default function HomeScreen() {
  const { width } = useWindowDimensions();
  const router = useRouter();
  const {
    currentSession,
    isGenerating,
    sendMessage,
  } = useChatStore();

  const [showVoice, setShowVoice] = useState(false);
  const [showCamera, setShowCamera] = useState(false);
  const [pendingImages, setPendingImages] = useState<string[]>([]);

  const messages = currentSession?.messages || [];

  const handleSendMessage = useCallback(
    async (text: string, images?: string[]) => {
      try {
        await sendMessage(text, images || pendingImages);
        setPendingImages([]);
      } catch (error) {
        console.error('发送消息失败:', error);
      }
    },
    [sendMessage, pendingImages]
  );

  const handleVoiceTranscribed = useCallback(
    (text: string) => {
      handleSendMessage(text);
    },
    [handleSendMessage]
  );

  const handleCameraCapture = useCallback((base64DataUrl: string) => {
    setPendingImages((prev) => [...prev, base64DataUrl]);
  }, []);

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={90}
    >
      {/* 3D 模型展示区 */}
      <View style={styles.modelContainer}>
        <ModelViewer width={width - 32} height={220} />
      </View>

      {/* 聊天消息列表 */}
      <FlatList
        style={styles.chatList}
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <ChatBubble message={item} />}
        inverted={false}
        contentContainerStyle={styles.chatContent}
      />

      {/* 输入区域 */}
      <ChatInput
        onSendMessage={handleSendMessage}
        onVoicePress={() => setShowVoice(true)}
        onCameraPress={() => setShowCamera(true)}
        isGenerating={isGenerating}
      />

      {/* 语音录入弹窗 */}
      <VoiceRecordModal
        visible={showVoice}
        onClose={() => setShowVoice(false)}
        onTranscribed={handleVoiceTranscribed}
      />

      {/* 摄像头弹窗 */}
      <CameraModal
        visible={showCamera}
        onClose={() => setShowCamera(false)}
        onCapture={handleCameraCapture}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  modelContainer: {
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  chatList: {
    flex: 1,
  },
  chatContent: {
    paddingVertical: 8,
  },
});
