// ============================================================
// 应用常量
// ============================================================

/** 应用名称 */
export const APP_NAME = 'AI Companion';

/** 存储 Key */
export const STORAGE_KEYS = {
  LLM_CONFIGS: 'llm_configs',
  MODEL3D_CONFIGS: 'model3d_configs',
  CHAT_SESSIONS: 'chat_sessions',
  USER_PROFILE: 'user_profile',
  BIOMETRIC_CONFIG: 'biometric_config',
  SETTINGS: 'app_settings',
} as const;

/** 安全存储 Key（用于敏感数据） */
export const SECURE_STORAGE_KEYS = {
  API_KEY_PREFIX: 'api_key_',
  PIN_CODE: 'pin_code',
} as const;

/** 默认系统 Prompt */
export const DEFAULT_SYSTEM_PROMPT = `你是一个友好的AI助手。在回复中，你可以使用以下动作标记来表达情感：
- [action:happy] - 开心
- [action:sad] - 悲伤
- [action:thinking] - 思考
- [action:waving] - 挥手
- [action:nodding] - 点头
- [action:surprised] - 惊讶
- [action:talking] - 说话

请在合适的时候自然地使用这些标记。例如：
"你好呀！[action:waving] 很高兴见到你！[action:happy]"`;

/** 主题颜色 */
export const COLORS = {
  primary: '#6C63FF',
  primaryDark: '#5A52D5',
  primaryLight: '#8B85FF',
  secondary: '#FF6584',
  background: '#1a1a2e',
  backgroundLight: '#16213e',
  surface: '#0f3460',
  surfaceLight: '#1a4a7a',
  text: '#FFFFFF',
  textSecondary: '#B0B0B0',
  textMuted: '#707070',
  success: '#4CAF50',
  warning: '#FF9800',
  error: '#F44336',
  border: '#2a2a4a',
  inputBg: '#252545',
} as const;

/** 动画持续时间 */
export const ANIMATION_DURATION = {
  fast: 200,
  normal: 300,
  slow: 500,
} as const;
