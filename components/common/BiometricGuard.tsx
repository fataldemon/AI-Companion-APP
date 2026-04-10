// ============================================================
// 生物识别守卫组件 - 需要验证时显示验证界面
// ============================================================

import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../../stores/useAuthStore';
import { COLORS } from '../../utils/constants';

interface BiometricGuardProps {
  children: React.ReactNode;
}

export function BiometricGuard({ children }: BiometricGuardProps) {
  const { isAuthenticated, biometricConfig, isLoading, authenticate, loadConfig } = useAuthStore();
  const [authError, setAuthError] = useState<string>('');

  useEffect(() => {
    loadConfig();
  }, []);

  useEffect(() => {
    if (!isLoading && biometricConfig.enabled && biometricConfig.requiredForAppLaunch && !isAuthenticated) {
      handleAuthenticate();
    }
  }, [isLoading, biometricConfig, isAuthenticated]);

  const handleAuthenticate = async () => {
    setAuthError('');
    const success = await authenticate('请验证身份以使用 AI Companion');
    if (!success) {
      setAuthError('验证失败，请重试');
    }
  };

  if (isLoading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>加载中...</Text>
      </View>
    );
  }

  if (biometricConfig.enabled && biometricConfig.requiredForAppLaunch && !isAuthenticated) {
    return (
      <View style={styles.container}>
        <Ionicons name="finger-print" size={80} color={COLORS.primary} />
        <Text style={styles.title}>身份验证</Text>
        <Text style={styles.subtitle}>请验证身份以继续使用</Text>
        {authError ? <Text style={styles.error}>{authError}</Text> : null}
        <TouchableOpacity style={styles.button} onPress={handleAuthenticate}>
          <Ionicons name="finger-print" size={24} color="#FFF" />
          <Text style={styles.buttonText}>验证身份</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return <>{children}</>;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    padding: 20,
  },
  loadingText: {
    color: COLORS.textSecondary,
    marginTop: 16,
    fontSize: 16,
  },
  title: {
    color: COLORS.text,
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 24,
  },
  subtitle: {
    color: COLORS.textSecondary,
    fontSize: 16,
    marginTop: 8,
    marginBottom: 32,
  },
  error: {
    color: COLORS.error,
    fontSize: 14,
    marginBottom: 16,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
  },
  buttonText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '600',
  },
});
