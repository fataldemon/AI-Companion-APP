// ============================================================
// 权限门控组件 - 检查权限后才显示子组件
// ============================================================

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../../stores/useAuthStore';
import { COLORS } from '../../utils/constants';
import { PERMISSION_LABELS } from '../../services/permission/PermissionManager';

interface PermissionGateProps {
  permission: 'camera' | 'microphone';
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export function PermissionGate({ permission, children, fallback }: PermissionGateProps) {
  const { permissions, requestPermission } = useAuthStore();
  const status = permissions[permission];
  const label = PERMISSION_LABELS[permission];

  if (status === 'granted') {
    return <>{children}</>;
  }

  if (fallback) {
    return <>{fallback}</>;
  }

  return (
    <View style={styles.container}>
      <Ionicons
        name={permission === 'camera' ? 'camera-outline' : 'mic-outline'}
        size={48}
        color={COLORS.textMuted}
      />
      <Text style={styles.title}>需要{label.name}权限</Text>
      <Text style={styles.description}>{label.description}</Text>
      <TouchableOpacity
        style={styles.button}
        onPress={() => requestPermission(permission)}
      >
        <Text style={styles.buttonText}>授予权限</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  title: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: '600',
    marginTop: 16,
  },
  description: {
    color: COLORS.textSecondary,
    fontSize: 14,
    marginTop: 8,
    marginBottom: 24,
  },
  button: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  buttonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
