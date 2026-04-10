// ============================================================
// 根布局 - 应用入口
// ============================================================

import React, { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useLLMStore } from '../stores/useLLMStore';
import { useModelStore } from '../stores/useModelStore';
import { useChatStore } from '../stores/useChatStore';
import { useAuthStore } from '../stores/useAuthStore';
import { BiometricGuard } from '../components/common/BiometricGuard';
import { COLORS } from '../utils/constants';

export default function RootLayout() {
  const loadLLMConfigs = useLLMStore((s) => s.loadConfigs);
  const loadModelConfigs = useModelStore((s) => s.loadConfigs);
  const loadChatSessions = useChatStore((s) => s.loadSessions);

  useEffect(() => {
    // 初始化加载所有配置
    loadLLMConfigs();
    loadModelConfigs();
    loadChatSessions();
  }, []);

  return (
    <BiometricGuard>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: COLORS.backgroundLight },
          headerTintColor: COLORS.text,
          headerTitleStyle: { fontWeight: '600' },
          contentStyle: { backgroundColor: COLORS.background },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="llm-config"
          options={{ title: '大模型配置', presentation: 'modal' }}
        />
        <Stack.Screen
          name="model-config"
          options={{ title: '3D模型配置', presentation: 'modal' }}
        />
      </Stack>
    </BiometricGuard>
  );
}
