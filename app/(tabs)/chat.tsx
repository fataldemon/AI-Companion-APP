// ============================================================
// 纯聊天页面 - 全屏聊天界面
// ============================================================

import React, { useState, useCallback, useRef } from 'react';
import {
  View,
  FlatList,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Text,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ChatBubble } from '../../components/chat/ChatBubble';
import { ChatInput } from '../../components/chat/ChatInput';
import { VoiceRecordModal } from '../../components/chat/VoiceButton';
import { CameraModal } from '../../components/chat/CameraButton';
import { useChatStore } from '../../stores/useChatStore';
import { useLLMStore } from '../../stores/useLLMStore';
import { COLORS } from '../../utils/constants';

export default function ChatScreen() {
  const {
    currentSession,
    sessions,
    isGenerating,
    sendMessage,
    createSession,
    setCurrentSession,
  } = useChatStore();
  const activeConfig = useLLMStore((s) => s.activeConfig);

  const [showVoice, setShowVoice] = useState(false);
  const [showCamera, setShowCamera] = useState(false);
  const [pendingImages, setPendingImages] = useState<string[]>([]);
  const flatListRef = useRef<FlatList>(null);

  const messages = currentSession?.messages || [];

  const handleSendMessage = useCallback(
    async (text: string, images?: string[]) => {
      try {
        await sendMessage(text, images || pendingImages);
        setPendingImages([]);
        // 滚动到底部
        setTimeout(() => {
          flatListRef.current?.scrollToEnd({ animated: true });
        }, 100);
      } catch (error) {
        console.error('发送消息失败:', error);
      }
    },
    [sendMessage, pendingImages]
  );

  const handleNewChat = useCallback(async () => {
    await createSession();
  }, [createSession]);

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={90}
    >
      {/* 顶部工具栏 */}
      <View style={styles.toolbar}>
        <Text style={styles.sessionTitle} numberOfLines={1}>
          {currentSession?.title || '新对话'}
        </Text>
        <TouchableOpacity style={styles.newChatButton} onPress={handleNewChat}>
          <Ionicons name="add-circle-outline" size={24} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      {/* 无配置提示 */}
      {!activeConfig && (
        <View style={styles.noConfigContainer}>
          <Ionicons name="settings-outline" size={48} color={COLORS.textMuted} />
          <Text style={styles.noConfigText}>请先在设置中配置大模型</Text>
        </View>
      )}

      {/* 聊天消息列表 */}
      <FlatList
        ref={flatListRef}
        style={styles.chatList}
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <ChatBubble message={item} />}
        contentContainerStyle={[
          styles.chatContent,
          messages.length === 0 && styles.emptyContent,
        ]}
        ListEmptyComponent={
          activeConfig ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyEmoji}>💬</Text>
              <Text style={styles.emptyText}>开始对话吧！</Text>
              <Text style={styles.emptySubtext}>
                当前模型: {activeConfig.name} ({activeConfig.model})
              </Text>
            </View>
          ) : null
        }
        onContentSizeChange={() => {
          if (messages.length > 0) {
            flatListRef.current?.scrollToEnd({ animated: false });
          }
        }}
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
        onTranscribed={(text) => handleSendMessage(text)}
      />

      {/* 摄像头弹窗 */}
      <CameraModal
        visible={showCamera}
        onClose={() => setShowCamera(false)}
        onCapture={(img) => setPendingImages((prev) => [...prev, img])}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  sessionTitle: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: '600',
    flex: 1,
  },
  newChatButton: {
    padding: 4,
  },
  noConfigContainer: {
    alignItems: 'center',
    paddingVertical: 40,
    gap: 12,
  },
  noConfigText: {
    color: COLORS.textMuted,
    fontSize: 16,
  },
  chatList: {
    flex: 1,
  },
  chatContent: {
    paddingVertical: 8,
  },
  emptyContent: {
    flex: 1,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  emptyEmoji: {
    fontSize: 48,
  },
  emptyText: {
    color: COLORS.textSecondary,
    fontSize: 18,
    fontWeight: '600',
  },
  emptySubtext: {
    color: COLORS.textMuted,
    fontSize: 14,
  },
});
