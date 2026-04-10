// ============================================================
// 聊天气泡组件
// ============================================================

import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { type ChatMessage } from '../../types/chat';
import { COLORS } from '../../utils/constants';

interface ChatBubbleProps {
  message: ChatMessage;
}

export function ChatBubble({ message }: ChatBubbleProps) {
  const isUser = message.role === 'user';
  const isError = message.status === 'error';
  const isStreaming = message.status === 'streaming';

  return (
    <View style={[styles.container, isUser ? styles.userContainer : styles.aiContainer]}>
      {/* 头像 */}
      <View style={[styles.avatar, isUser ? styles.userAvatar : styles.aiAvatar]}>
        <Text style={styles.avatarText}>{isUser ? '👤' : '🤖'}</Text>
      </View>

      {/* 消息内容 */}
      <View style={[styles.bubble, isUser ? styles.userBubble : styles.aiBubble, isError && styles.errorBubble]}>
        {/* 图片预览 */}
        {message.images && message.images.length > 0 && (
          <View style={styles.imageContainer}>
            {message.images.map((img, idx) => (
              <Image key={idx} source={{ uri: img }} style={styles.image} />
            ))}
          </View>
        )}

        {/* 文本内容 */}
        <Text style={[styles.text, isError && styles.errorText]}>
          {message.content || (message.status === 'sending' ? '思考中...' : '')}
        </Text>

        {/* 流式指示器 */}
        {isStreaming && <Text style={styles.cursor}>▊</Text>}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    marginVertical: 4,
    paddingHorizontal: 12,
  },
  userContainer: {
    flexDirection: 'row-reverse',
  },
  aiContainer: {
    flexDirection: 'row',
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 8,
  },
  userAvatar: {
    backgroundColor: COLORS.primary,
  },
  aiAvatar: {
    backgroundColor: COLORS.surface,
  },
  avatarText: {
    fontSize: 18,
  },
  bubble: {
    maxWidth: '75%',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 16,
  },
  userBubble: {
    backgroundColor: COLORS.primary,
    borderTopRightRadius: 4,
  },
  aiBubble: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: 4,
  },
  errorBubble: {
    backgroundColor: '#3d1515',
    borderColor: COLORS.error,
    borderWidth: 1,
  },
  text: {
    color: COLORS.text,
    fontSize: 15,
    lineHeight: 22,
  },
  errorText: {
    color: COLORS.error,
  },
  cursor: {
    color: COLORS.primary,
    fontSize: 15,
  },
  imageContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 8,
    gap: 4,
  },
  image: {
    width: 120,
    height: 120,
    borderRadius: 8,
  },
});
