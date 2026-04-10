// ============================================================
// 大模型配置页面
// ============================================================

import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Switch,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useLLMStore } from '../stores/useLLMStore';
import { type LLMProviderType, PROVIDER_DEFAULTS } from '../types/llm';
import { COLORS } from '../utils/constants';
import { createLLMProvider } from '../services/llm';
import { maskApiKey } from '../utils/crypto';

const PROVIDERS: { key: LLMProviderType; label: string; icon: string }[] = [
  { key: 'deepseek', label: 'DeepSeek', icon: '🔮' },
  { key: 'openai', label: 'OpenAI', icon: '🤖' },
  { key: 'qwen', label: 'Qwen (通义千问)', icon: '🌟' },
  { key: 'local', label: '本地/私有模型', icon: '🏠' },
];

export default function LLMConfigScreen() {
  const router = useRouter();
  const { configs, activeConfig, addConfig, updateConfig, deleteConfig, setActiveConfig, createDefaultConfig } =
    useLLMStore();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [selectedProvider, setSelectedProvider] = useState<LLMProviderType>('deepseek');
  const [formData, setFormData] = useState(createDefaultConfig('deepseek'));
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);

  const handleProviderSelect = (provider: LLMProviderType) => {
    setSelectedProvider(provider);
    setFormData(createDefaultConfig(provider));
    setTestResult(null);
  };

  const handleSave = async () => {
    if (!formData.baseUrl && selectedProvider !== 'local') {
      // 使用默认 URL
    }
    if (selectedProvider === 'local' && !formData.baseUrl) {
      Alert.alert('错误', '本地模型必须填写 API 地址');
      return;
    }
    if (selectedProvider === 'local' && !formData.model) {
      Alert.alert('错误', '本地模型必须填写模型名称');
      return;
    }

    await addConfig({ ...formData, provider: selectedProvider });
    setShowAddForm(false);
    setFormData(createDefaultConfig('deepseek'));
    setTestResult(null);
  };

  const handleTest = async () => {
    setIsTesting(true);
    setTestResult(null);
    try {
      const config = {
        ...formData,
        provider: selectedProvider,
        id: 'test',
        isActive: false,
      };
      const provider = createLLMProvider(config);
      const result = await provider.validateConfig();
      setTestResult(result);
    } catch (error) {
      setTestResult({
        success: false,
        message: error instanceof Error ? error.message : '测试失败',
      });
    } finally {
      setIsTesting(false);
    }
  };

  const handleDelete = (id: string, name: string) => {
    Alert.alert('删除配置', `确定要删除 "${name}" 吗？`, [
      { text: '取消', style: 'cancel' },
      {
        text: '删除',
        style: 'destructive',
        onPress: () => deleteConfig(id),
      },
    ]);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* 已有配置列表 */}
      <Text style={styles.sectionTitle}>已配置的模型</Text>
      {configs.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>暂无配置，请添加一个大模型</Text>
        </View>
      ) : (
        configs.map((config) => (
          <TouchableOpacity
            key={config.id}
            style={[styles.configCard, config.isActive && styles.activeCard]}
            onPress={() => setActiveConfig(config.id)}
          >
            <View style={styles.configHeader}>
              <Text style={styles.configName}>{config.name}</Text>
              {config.isActive && (
                <View style={styles.activeBadge}>
                  <Text style={styles.activeBadgeText}>当前使用</Text>
                </View>
              )}
            </View>
            <Text style={styles.configDetail}>
              模型: {config.model} | 提供商: {config.provider}
            </Text>
            <Text style={styles.configDetail} numberOfLines={1}>
              地址: {config.baseUrl}
            </Text>
            <View style={styles.configActions}>
              <TouchableOpacity onPress={() => handleDelete(config.id, config.name)}>
                <Ionicons name="trash-outline" size={20} color={COLORS.error} />
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        ))
      )}

      {/* 添加新配置 */}
      {!showAddForm ? (
        <TouchableOpacity style={styles.addButton} onPress={() => setShowAddForm(true)}>
          <Ionicons name="add-circle" size={24} color={COLORS.primary} />
          <Text style={styles.addButtonText}>添加新模型配置</Text>
        </TouchableOpacity>
      ) : (
        <View style={styles.formContainer}>
          <Text style={styles.sectionTitle}>添加新配置</Text>

          {/* Provider 选择 */}
          <Text style={styles.formLabel}>选择提供商</Text>
          <View style={styles.providerGrid}>
            {PROVIDERS.map((p) => (
              <TouchableOpacity
                key={p.key}
                style={[
                  styles.providerButton,
                  selectedProvider === p.key && styles.providerButtonActive,
                ]}
                onPress={() => handleProviderSelect(p.key)}
              >
                <Text style={styles.providerIcon}>{p.icon}</Text>
                <Text
                  style={[
                    styles.providerLabel,
                    selectedProvider === p.key && styles.providerLabelActive,
                  ]}
                >
                  {p.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* 配置名称 */}
          <Text style={styles.formLabel}>配置名称</Text>
          <TextInput
            style={styles.input}
            value={formData.name}
            onChangeText={(v) => setFormData({ ...formData, name: v })}
            placeholder="例如: 我的 DeepSeek"
            placeholderTextColor={COLORS.textMuted}
          />

          {/* API Key */}
          <Text style={styles.formLabel}>
            API Key {selectedProvider === 'local' ? '(可选)' : ''}
          </Text>
          <TextInput
            style={styles.input}
            value={formData.apiKey}
            onChangeText={(v) => setFormData({ ...formData, apiKey: v })}
            placeholder="sk-..."
            placeholderTextColor={COLORS.textMuted}
            secureTextEntry
          />

          {/* Base URL */}
          <Text style={styles.formLabel}>
            API 地址 {selectedProvider === 'local' ? '(必填)' : '(可选，有默认值)'}
          </Text>
          <TextInput
            style={styles.input}
            value={formData.baseUrl}
            onChangeText={(v) => setFormData({ ...formData, baseUrl: v })}
            placeholder={
              selectedProvider === 'local'
                ? 'http://192.168.x.x:11434/v1'
                : PROVIDER_DEFAULTS[selectedProvider].baseUrl
            }
            placeholderTextColor={COLORS.textMuted}
            autoCapitalize="none"
          />

          {/* 模型名称 */}
          <Text style={styles.formLabel}>模型名称</Text>
          <TextInput
            style={styles.input}
            value={formData.model}
            onChangeText={(v) => setFormData({ ...formData, model: v })}
            placeholder={
              selectedProvider === 'local'
                ? '输入模型名称'
                : PROVIDER_DEFAULTS[selectedProvider].model
            }
            placeholderTextColor={COLORS.textMuted}
            autoCapitalize="none"
          />

          {/* 预设模型列表 */}
          {PROVIDER_DEFAULTS[selectedProvider].models.length > 0 && (
            <View style={styles.modelChips}>
              {PROVIDER_DEFAULTS[selectedProvider].models.map((m) => (
                <TouchableOpacity
                  key={m}
                  style={[styles.chip, formData.model === m && styles.chipActive]}
                  onPress={() => setFormData({ ...formData, model: m })}
                >
                  <Text
                    style={[styles.chipText, formData.model === m && styles.chipTextActive]}
                  >
                    {m}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}

          {/* 多模态开关 */}
          <View style={styles.switchRow}>
            <Text style={styles.formLabel}>支持多模态（图片输入）</Text>
            <Switch
              value={formData.supportsMultiModal}
              onValueChange={(v) => setFormData({ ...formData, supportsMultiModal: v })}
              trackColor={{ false: COLORS.border, true: COLORS.primaryLight }}
            />
          </View>

          {/* 温度 */}
          <Text style={styles.formLabel}>温度: {formData.temperature}</Text>
          <TextInput
            style={styles.input}
            value={String(formData.temperature)}
            onChangeText={(v) => setFormData({ ...formData, temperature: parseFloat(v) || 0.7 })}
            keyboardType="decimal-pad"
            placeholderTextColor={COLORS.textMuted}
          />

          {/* 连接测试 */}
          <TouchableOpacity
            style={styles.testButton}
            onPress={handleTest}
            disabled={isTesting}
          >
            {isTesting ? (
              <ActivityIndicator size="small" color="#FFF" />
            ) : (
              <Ionicons name="flash" size={20} color="#FFF" />
            )}
            <Text style={styles.testButtonText}>
              {isTesting ? '测试中...' : '连接测试'}
            </Text>
          </TouchableOpacity>

          {testResult && (
            <View
              style={[
                styles.testResult,
                testResult.success ? styles.testSuccess : styles.testFail,
              ]}
            >
              <Ionicons
                name={testResult.success ? 'checkmark-circle' : 'close-circle'}
                size={20}
                color={testResult.success ? COLORS.success : COLORS.error}
              />
              <Text
                style={[
                  styles.testResultText,
                  { color: testResult.success ? COLORS.success : COLORS.error },
                ]}
              >
                {testResult.message}
              </Text>
            </View>
          )}

          {/* 保存/取消 */}
          <View style={styles.formActions}>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => {
                setShowAddForm(false);
                setTestResult(null);
              }}
            >
              <Text style={styles.cancelButtonText}>取消</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
              <Text style={styles.saveButtonText}>保存</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 16, paddingBottom: 40 },
  sectionTitle: { color: COLORS.text, fontSize: 18, fontWeight: '700', marginBottom: 12, marginTop: 8 },
  emptyContainer: { alignItems: 'center', paddingVertical: 32 },
  emptyText: { color: COLORS.textMuted, fontSize: 15 },
  configCard: {
    backgroundColor: COLORS.backgroundLight, borderRadius: 12, padding: 16, marginBottom: 12,
    borderWidth: 1, borderColor: COLORS.border,
  },
  activeCard: { borderColor: COLORS.primary, borderWidth: 2 },
  configHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
  configName: { color: COLORS.text, fontSize: 16, fontWeight: '600' },
  activeBadge: { backgroundColor: COLORS.primary, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8 },
  activeBadgeText: { color: '#FFF', fontSize: 11, fontWeight: '600' },
  configDetail: { color: COLORS.textSecondary, fontSize: 13, marginBottom: 2 },
  configActions: { flexDirection: 'row', justifyContent: 'flex-end', marginTop: 8 },
  addButton: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    backgroundColor: COLORS.backgroundLight, borderRadius: 12, padding: 16,
    borderWidth: 1, borderColor: COLORS.border, borderStyle: 'dashed', gap: 8, marginTop: 8,
  },
  addButtonText: { color: COLORS.primary, fontSize: 16, fontWeight: '600' },
  formContainer: { marginTop: 16 },
  formLabel: { color: COLORS.textSecondary, fontSize: 14, marginBottom: 6, marginTop: 12 },
  input: {
    backgroundColor: COLORS.inputBg, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12,
    color: COLORS.text, fontSize: 15, borderWidth: 1, borderColor: COLORS.border,
  },
  providerGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  providerButton: {
    flex: 1, minWidth: '45%', backgroundColor: COLORS.inputBg, borderRadius: 12,
    padding: 12, alignItems: 'center', borderWidth: 1, borderColor: COLORS.border,
  },
  providerButtonActive: { borderColor: COLORS.primary, backgroundColor: COLORS.surface },
  providerIcon: { fontSize: 24, marginBottom: 4 },
  providerLabel: { color: COLORS.textSecondary, fontSize: 13, textAlign: 'center' },
  providerLabelActive: { color: COLORS.primary, fontWeight: '600' },
  modelChips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 },
  chip: { backgroundColor: COLORS.inputBg, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16, borderWidth: 1, borderColor: COLORS.border },
  chipActive: { borderColor: COLORS.primary, backgroundColor: COLORS.surface },
  chipText: { color: COLORS.textSecondary, fontSize: 13 },
  chipTextActive: { color: COLORS.primary, fontWeight: '600' },
  switchRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 12 },
  testButton: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    backgroundColor: COLORS.surface, borderRadius: 10, padding: 14, marginTop: 16, gap: 8,
  },
  testButtonText: { color: '#FFF', fontSize: 15, fontWeight: '600' },
  testResult: { flexDirection: 'row', alignItems: 'center', padding: 12, borderRadius: 10, marginTop: 8, gap: 8 },
  testSuccess: { backgroundColor: '#1a3a1a' },
  testFail: { backgroundColor: '#3a1a1a' },
  testResultText: { fontSize: 13, flex: 1 },
  formActions: { flexDirection: 'row', gap: 12, marginTop: 20 },
  cancelButton: { flex: 1, padding: 14, borderRadius: 10, alignItems: 'center', backgroundColor: COLORS.inputBg },
  cancelButtonText: { color: COLORS.textSecondary, fontSize: 16, fontWeight: '600' },
  saveButton: { flex: 1, padding: 14, borderRadius: 10, alignItems: 'center', backgroundColor: COLORS.primary },
  saveButtonText: { color: '#FFF', fontSize: 16, fontWeight: '600' },
});
