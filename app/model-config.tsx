// ============================================================
// 3D 模型配置页面
// ============================================================

import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system';
import { useModelStore } from '../stores/useModelStore';
import { PREDEFINED_ACTIONS, DEFAULT_ANIMATION_MAP } from '../types/model3d';
import { COLORS } from '../utils/constants';

export default function ModelConfigScreen() {
  const router = useRouter();
  const { configs, activeConfig, addConfig, updateConfig, setActiveConfig, deleteConfig } =
    useModelStore();

  const [editingConfig, setEditingConfig] = useState(activeConfig);

  const handleImportModel = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['model/gltf-binary', 'model/gltf+json', 'application/octet-stream'],
        copyToCacheDirectory: true,
      });

      if (!result.canceled && result.assets?.[0]) {
        const asset = result.assets[0];
        // 复制到应用文档目录
        const destUri = `${FileSystem.documentDirectory}models/${asset.name}`;
        await FileSystem.makeDirectoryAsync(`${FileSystem.documentDirectory}models/`, {
          intermediates: true,
        });
        await FileSystem.copyAsync({ from: asset.uri, to: destUri });

        if (editingConfig) {
          setEditingConfig({
            ...editingConfig,
            modelUri: destUri,
            name: asset.name.replace(/\.(glb|gltf|vrm)$/i, ''),
          });
        }

        Alert.alert('成功', `模型 "${asset.name}" 已导入`);
      }
    } catch (error) {
      Alert.alert('错误', '导入模型失败');
    }
  };

  const handleSave = async () => {
    if (editingConfig) {
      await updateConfig(editingConfig.id, editingConfig);
      Alert.alert('成功', '配置已保存');
    }
  };

  const handleAnimationMapChange = (action: string, animName: string) => {
    if (editingConfig) {
      setEditingConfig({
        ...editingConfig,
        animationMap: {
          ...editingConfig.animationMap,
          [action]: animName,
        },
      });
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* 当前模型信息 */}
      <Text style={styles.sectionTitle}>当前3D模型</Text>

      <View style={styles.modelCard}>
        <View style={styles.modelInfo}>
          <Text style={styles.modelName}>{editingConfig?.name || '默认角色'}</Text>
          <Text style={styles.modelUri} numberOfLines={1}>
            {editingConfig?.modelUri || '未导入模型文件'}
          </Text>
        </View>

        <TouchableOpacity style={styles.importButton} onPress={handleImportModel}>
          <Ionicons name="cloud-upload-outline" size={24} color="#FFF" />
          <Text style={styles.importButtonText}>导入模型</Text>
        </TouchableOpacity>

        <Text style={styles.hint}>支持 GLB、GLTF、VRM 格式</Text>
      </View>

      {/* 模型参数 */}
      <Text style={styles.sectionTitle}>模型参数</Text>

      <Text style={styles.formLabel}>缩放比例</Text>
      <TextInput
        style={styles.input}
        value={String(editingConfig?.scale || 1)}
        onChangeText={(v) =>
          editingConfig && setEditingConfig({ ...editingConfig, scale: parseFloat(v) || 1 })
        }
        keyboardType="decimal-pad"
        placeholderTextColor={COLORS.textMuted}
      />

      <Text style={styles.formLabel}>位置 (X, Y, Z)</Text>
      <View style={styles.row}>
        {[0, 1, 2].map((i) => (
          <TextInput
            key={i}
            style={[styles.input, styles.smallInput]}
            value={String(editingConfig?.position?.[i] || 0)}
            onChangeText={(v) => {
              if (editingConfig) {
                const pos = [...editingConfig.position] as [number, number, number];
                pos[i] = parseFloat(v) || 0;
                setEditingConfig({ ...editingConfig, position: pos });
              }
            }}
            keyboardType="decimal-pad"
            placeholder={['X', 'Y', 'Z'][i]}
            placeholderTextColor={COLORS.textMuted}
          />
        ))}
      </View>

      {/* 动作映射 */}
      <Text style={styles.sectionTitle}>动作映射</Text>
      <Text style={styles.hint}>
        将大模型的动作指令映射到3D模型中的动画名称
      </Text>

      {PREDEFINED_ACTIONS.map((action) => (
        <View key={action} style={styles.mappingRow}>
          <Text style={styles.mappingLabel}>{action}</Text>
          <TextInput
            style={[styles.input, styles.mappingInput]}
            value={editingConfig?.animationMap?.[action] || DEFAULT_ANIMATION_MAP[action]}
            onChangeText={(v) => handleAnimationMapChange(action, v)}
            placeholder={DEFAULT_ANIMATION_MAP[action]}
            placeholderTextColor={COLORS.textMuted}
          />
        </View>
      ))}

      {/* 保存按钮 */}
      <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
        <Text style={styles.saveButtonText}>保存配置</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 16, paddingBottom: 40 },
  sectionTitle: { color: COLORS.text, fontSize: 18, fontWeight: '700', marginBottom: 12, marginTop: 16 },
  modelCard: {
    backgroundColor: COLORS.backgroundLight, borderRadius: 12, padding: 16,
    borderWidth: 1, borderColor: COLORS.border,
  },
  modelInfo: { marginBottom: 12 },
  modelName: { color: COLORS.text, fontSize: 16, fontWeight: '600' },
  modelUri: { color: COLORS.textMuted, fontSize: 13, marginTop: 4 },
  importButton: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    backgroundColor: COLORS.primary, borderRadius: 10, padding: 14, gap: 8,
  },
  importButtonText: { color: '#FFF', fontSize: 16, fontWeight: '600' },
  hint: { color: COLORS.textMuted, fontSize: 12, marginTop: 8, textAlign: 'center' },
  formLabel: { color: COLORS.textSecondary, fontSize: 14, marginBottom: 6, marginTop: 12 },
  input: {
    backgroundColor: COLORS.inputBg, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12,
    color: COLORS.text, fontSize: 15, borderWidth: 1, borderColor: COLORS.border,
  },
  row: { flexDirection: 'row', gap: 8 },
  smallInput: { flex: 1 },
  mappingRow: {
    flexDirection: 'row', alignItems: 'center', marginBottom: 8, gap: 12,
  },
  mappingLabel: {
    color: COLORS.textSecondary, fontSize: 14, width: 80, fontWeight: '500',
  },
  mappingInput: { flex: 1 },
  saveButton: {
    backgroundColor: COLORS.primary, borderRadius: 12, padding: 16,
    alignItems: 'center', marginTop: 24,
  },
  saveButtonText: { color: '#FFF', fontSize: 18, fontWeight: '700' },
});
