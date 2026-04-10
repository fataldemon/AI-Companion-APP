// ============================================================
// 设置页面
// ============================================================

import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Switch,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useLLMStore } from '../../stores/useLLMStore';
import { useModelStore } from '../../stores/useModelStore';
import { useAuthStore } from '../../stores/useAuthStore';
import { COLORS } from '../../utils/constants';
import { PERMISSION_LABELS } from '../../services/permission/PermissionManager';

export default function SettingsScreen() {
  const router = useRouter();
  const activeConfig = useLLMStore((s) => s.activeConfig);
  const activeModel = useModelStore((s) => s.activeConfig);
  const {
    biometricConfig,
    biometricDescription,
    permissions,
    updateBiometricConfig,
  } = useAuthStore();

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* 大模型配置 */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🤖 大模型配置</Text>
        <TouchableOpacity
          style={styles.settingItem}
          onPress={() => router.push('/llm-config')}
        >
          <View style={styles.settingInfo}>
            <Text style={styles.settingLabel}>模型提供商</Text>
            <Text style={styles.settingValue}>
              {activeConfig?.name || '未配置'}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={COLORS.textMuted} />
        </TouchableOpacity>

        {activeConfig && (
          <>
            <View style={styles.settingItem}>
              <View style={styles.settingInfo}>
                <Text style={styles.settingLabel}>当前模型</Text>
                <Text style={styles.settingValue}>{activeConfig.model}</Text>
              </View>
            </View>
            <View style={styles.settingItem}>
              <View style={styles.settingInfo}>
                <Text style={styles.settingLabel}>API 地址</Text>
                <Text style={styles.settingValue} numberOfLines={1}>
                  {activeConfig.baseUrl}
                </Text>
              </View>
            </View>
            <View style={styles.settingItem}>
              <View style={styles.settingInfo}>
                <Text style={styles.settingLabel}>多模态支持</Text>
                <Text style={styles.settingValue}>
                  {activeConfig.supportsMultiModal ? '✅ 已启用' : '❌ 未启用'}
                </Text>
              </View>
            </View>
          </>
        )}
      </View>

      {/* 3D 模型配置 */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🎭 3D模型配置</Text>
        <TouchableOpacity
          style={styles.settingItem}
          onPress={() => router.push('/model-config')}
        >
          <View style={styles.settingInfo}>
            <Text style={styles.settingLabel}>当前模型</Text>
            <Text style={styles.settingValue}>
              {activeModel?.name || '默认角色'}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={COLORS.textMuted} />
        </TouchableOpacity>
      </View>

      {/* 安全与隐私 */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🔐 安全与隐私</Text>

        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingLabel}>生物识别</Text>
            <Text style={styles.settingDescription}>{biometricDescription}</Text>
          </View>
        </View>

        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingLabel}>启用指纹/面容解锁</Text>
          </View>
          <Switch
            value={biometricConfig.enabled}
            onValueChange={(v) => updateBiometricConfig({ enabled: v })}
            trackColor={{ false: COLORS.border, true: COLORS.primaryLight }}
            thumbColor={biometricConfig.enabled ? COLORS.primary : '#f4f3f4'}
          />
        </View>

        {biometricConfig.enabled && (
          <>
            <View style={styles.settingItem}>
              <View style={styles.settingInfo}>
                <Text style={styles.settingLabel}>启动APP时验证</Text>
              </View>
              <Switch
                value={biometricConfig.requiredForAppLaunch}
                onValueChange={(v) => updateBiometricConfig({ requiredForAppLaunch: v })}
                trackColor={{ false: COLORS.border, true: COLORS.primaryLight }}
                thumbColor={biometricConfig.requiredForAppLaunch ? COLORS.primary : '#f4f3f4'}
              />
            </View>
            <View style={styles.settingItem}>
              <View style={styles.settingInfo}>
                <Text style={styles.settingLabel}>访问API Key时验证</Text>
              </View>
              <Switch
                value={biometricConfig.requiredForApiKeyAccess}
                onValueChange={(v) => updateBiometricConfig({ requiredForApiKeyAccess: v })}
                trackColor={{ false: COLORS.border, true: COLORS.primaryLight }}
                thumbColor={biometricConfig.requiredForApiKeyAccess ? COLORS.primary : '#f4f3f4'}
              />
            </View>
          </>
        )}
      </View>

      {/* 权限管理 */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>📋 权限状态</Text>
        {(Object.entries(permissions) as [keyof typeof permissions, string][]).map(
          ([key, status]) => (
            <View key={key} style={styles.settingItem}>
              <View style={styles.settingInfo}>
                <Text style={styles.settingLabel}>
                  {PERMISSION_LABELS[key]?.name || key}
                </Text>
                <Text style={styles.settingDescription}>
                  {PERMISSION_LABELS[key]?.description}
                </Text>
              </View>
              <Text
                style={[
                  styles.permissionBadge,
                  status === 'granted' && styles.permissionGranted,
                  status === 'denied' && styles.permissionDenied,
                ]}
              >
                {status === 'granted' ? '已授权' : status === 'denied' ? '已拒绝' : '未请求'}
              </Text>
            </View>
          )
        )}
      </View>

      {/* 关于 */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>ℹ️ 关于</Text>
        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingLabel}>AI Companion</Text>
            <Text style={styles.settingDescription}>版本 1.0.0</Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    paddingBottom: 40,
  },
  section: {
    marginTop: 24,
    marginHorizontal: 16,
  },
  sectionTitle: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 12,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.backgroundLight,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 12,
    marginBottom: 8,
  },
  settingInfo: {
    flex: 1,
    marginRight: 12,
  },
  settingLabel: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '500',
  },
  settingValue: {
    color: COLORS.textSecondary,
    fontSize: 13,
    marginTop: 2,
  },
  settingDescription: {
    color: COLORS.textMuted,
    fontSize: 12,
    marginTop: 2,
  },
  permissionBadge: {
    fontSize: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    overflow: 'hidden',
    color: COLORS.textMuted,
    backgroundColor: COLORS.inputBg,
  },
  permissionGranted: {
    color: COLORS.success,
    backgroundColor: '#1a3a1a',
  },
  permissionDenied: {
    color: COLORS.error,
    backgroundColor: '#3a1a1a',
  },
});
