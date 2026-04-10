// ============================================================
// 3D 模型查看器组件
// 使用 expo-gl + expo-three 渲染 GLB/GLTF 模型
// ============================================================

import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { GLView } from 'expo-gl';
import { Renderer, THREE } from 'expo-three';
import { COLORS } from '../../utils/constants';
import { useModelStore } from '../../stores/useModelStore';
import { useChatStore } from '../../stores/useChatStore';

// 全局 Three.js 对象
let renderer: any = null;
let scene: THREE.Scene | null = null;
let camera: THREE.PerspectiveCamera | null = null;
let model: THREE.Object3D | null = null;
let mixer: THREE.AnimationMixer | null = null;
let animations: Map<string, THREE.AnimationAction> = new Map();
let clock = new THREE.Clock();
let animationFrameId: number | null = null;

interface ModelViewerProps {
  width: number;
  height: number;
}

export function ModelViewer({ width, height }: ModelViewerProps) {
  const activeConfig = useModelStore((s) => s.activeConfig);
  const currentAction = useChatStore((s) => s.currentAction);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string>('');
  const currentActionRef = useRef(currentAction);

  useEffect(() => {
    currentActionRef.current = currentAction;
    playAnimation(currentAction);
  }, [currentAction]);

  const playAnimation = (actionName: string) => {
    if (!mixer || animations.size === 0) return;

    const animName = activeConfig?.animationMap?.[actionName];
    if (!animName) return;

    const action = animations.get(animName);
    if (!action) return;

    // 淡入新动画，淡出其他动画
    animations.forEach((a, name) => {
      if (name === animName) {
        a.reset().fadeIn(0.3).play();
      } else {
        a.fadeOut(0.3);
      }
    });
  };

  const onContextCreate = async (gl: any) => {
    try {
      setIsLoading(true);
      setError('');

      // 创建渲染器
      renderer = new Renderer({ gl });
      renderer.setSize(gl.drawingBufferWidth, gl.drawingBufferHeight);
      renderer.setClearColor(0x1a1a2e, 1);

      // 创建场景
      scene = new THREE.Scene();

      // 创建相机
      camera = new THREE.PerspectiveCamera(
        45,
        gl.drawingBufferWidth / gl.drawingBufferHeight,
        0.1,
        1000
      );
      camera.position.set(0, 1, 3);
      camera.lookAt(0, 0.5, 0);

      // 添加灯光
      const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
      scene.add(ambientLight);

      const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
      directionalLight.position.set(2, 3, 2);
      scene.add(directionalLight);

      const pointLight = new THREE.PointLight(0x6C63FF, 0.5, 10);
      pointLight.position.set(-2, 2, 1);
      scene.add(pointLight);

      // 加载模型（如果有配置）
      if (activeConfig?.modelUri) {
        await loadModel(activeConfig.modelUri);
      } else {
        // 没有模型时显示占位几何体
        createPlaceholder();
      }

      setIsLoading(false);

      // 渲染循环
      const animate = () => {
        animationFrameId = requestAnimationFrame(animate);

        const delta = clock.getDelta();
        if (mixer) {
          mixer.update(delta);
        }

        // 轻微旋转效果（idle 时）
        if (model && currentActionRef.current === 'idle') {
          model.rotation.y += 0.003;
        }

        if (renderer && scene && camera) {
          renderer.render(scene, camera);
          gl.endFrameEXP();
        }
      };

      animate();
    } catch (err) {
      setError(err instanceof Error ? err.message : '3D 渲染初始化失败');
      setIsLoading(false);
    }
  };

  const loadModel = async (uri: string) => {
    // 注意：实际加载 GLB/GLTF 需要使用 GLTFLoader
    // 这里提供框架代码，实际使用时需要根据 expo-three 版本调整
    try {
      const { GLTFLoader } = require('three/examples/jsm/loaders/GLTFLoader');
      const loader = new GLTFLoader();

      return new Promise<void>((resolve, reject) => {
        loader.load(
          uri,
          (gltf: any) => {
            model = gltf.scene;
            if (model && scene) {
              const config = activeConfig;
              if (config) {
                model.scale.setScalar(config.scale);
                model.position.set(...config.position);
                model.rotation.set(...config.rotation);
              }
              scene.add(model);

              // 设置动画
              if (gltf.animations && gltf.animations.length > 0) {
                mixer = new THREE.AnimationMixer(model);
                gltf.animations.forEach((clip: THREE.AnimationClip) => {
                  if (mixer) {
                    const action = mixer.clipAction(clip);
                    animations.set(clip.name, action);
                  }
                });

                // 播放 idle 动画
                playAnimation('idle');
              }
            }
            resolve();
          },
          undefined,
          (err: any) => {
            reject(new Error(`模型加载失败: ${err.message || '未知错误'}`));
          }
        );
      });
    } catch (err) {
      console.warn('GLTFLoader 加载失败，使用占位模型:', err);
      createPlaceholder();
    }
  };

  const createPlaceholder = () => {
    if (!scene) return;

    // 创建一个简单的占位角色（胶囊体 + 球体）
    const bodyGeometry = new THREE.CapsuleGeometry(0.3, 0.8, 8, 16);
    const bodyMaterial = new THREE.MeshPhongMaterial({
      color: 0x6C63FF,
      emissive: 0x2a2a4a,
    });
    const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
    body.position.y = 0.7;

    const headGeometry = new THREE.SphereGeometry(0.25, 16, 16);
    const headMaterial = new THREE.MeshPhongMaterial({
      color: 0x8B85FF,
      emissive: 0x2a2a4a,
    });
    const head = new THREE.Mesh(headGeometry, headMaterial);
    head.position.y = 1.5;

    // 眼睛
    const eyeGeometry = new THREE.SphereGeometry(0.05, 8, 8);
    const eyeMaterial = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const leftEye = new THREE.Mesh(eyeGeometry, eyeMaterial);
    leftEye.position.set(-0.08, 1.55, 0.2);
    const rightEye = new THREE.Mesh(eyeGeometry, eyeMaterial);
    rightEye.position.set(0.08, 1.55, 0.2);

    const group = new THREE.Group();
    group.add(body, head, leftEye, rightEye);
    model = group;
    scene.add(group);
  };

  return (
    <View style={[styles.container, { width, height }]}>
      <GLView
        style={styles.glView}
        onContextCreate={onContextCreate}
      />
      {isLoading && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>加载3D模型...</Text>
        </View>
      )}
      {error ? (
        <View style={styles.errorOverlay}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : null}
      {!activeConfig?.modelUri && !isLoading && (
        <View style={styles.hintOverlay}>
          <Text style={styles.hintText}>在设置中导入3D模型</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
    borderRadius: 16,
    backgroundColor: COLORS.background,
  },
  glView: {
    flex: 1,
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(26, 26, 46, 0.8)',
  },
  loadingText: {
    color: COLORS.textSecondary,
    marginTop: 8,
    fontSize: 14,
  },
  errorOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(26, 26, 46, 0.9)',
    padding: 16,
  },
  errorText: {
    color: COLORS.error,
    fontSize: 14,
    textAlign: 'center',
  },
  hintOverlay: {
    position: 'absolute',
    bottom: 8,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  hintText: {
    color: COLORS.textMuted,
    fontSize: 12,
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
});
