// ============================================================
// 3D 模型相关类型定义
// ============================================================

/** 支持的3D模型格式 */
export type Model3DFormat = 'glb' | 'gltf' | 'vrm';

/** 动作映射表 */
export interface AnimationMap {
  idle: string;
  talking: string;
  happy: string;
  sad: string;
  thinking: string;
  waving: string;
  nodding: string;
  surprised: string;
  [custom: string]: string;
}

/** 3D 模型配置 */
export interface Model3DConfig {
  id: string;
  name: string;
  modelUri: string; // 本地文件路径或远程 URL
  modelFormat: Model3DFormat;
  scale: number;
  position: [number, number, number];
  rotation: [number, number, number];
  animationMap: Partial<AnimationMap>;
  isActive: boolean;
}

/** 默认动作映射 */
export const DEFAULT_ANIMATION_MAP: AnimationMap = {
  idle: 'Idle',
  talking: 'Talking',
  happy: 'Happy',
  sad: 'Sad',
  thinking: 'Thinking',
  waving: 'Waving',
  nodding: 'Nodding',
  surprised: 'Surprised',
};

/** 预定义的动作类型 */
export const PREDEFINED_ACTIONS = [
  'idle',
  'talking',
  'happy',
  'sad',
  'thinking',
  'waving',
  'nodding',
  'surprised',
] as const;

export type PredefinedAction = (typeof PREDEFINED_ACTIONS)[number];
