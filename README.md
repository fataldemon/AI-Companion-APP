# AI Companion App

一款安卓手机APP，通过可配置的大模型基座（DeepSeek、ChatGPT、Qwen、本地/私有部署模型等）驱动可自定义的3D虚拟角色。

## 功能特性

- 🤖 **多模型支持**: DeepSeek、OpenAI、Qwen（通义千问）、本地/私有部署模型
- 🎭 **3D 虚拟角色**: 支持导入自定义 GLB/GLTF/VRM 模型，大模型驱动动作
- 🎙️ **语音交互**: 语音录入（STT）+ 语音播报（TTS）
- 📷 **多模态输入**: 摄像头拍照发送给多模态大模型
- 🔐 **指纹识别**: 支持指纹/面容身份验证
- 📋 **权限管理**: 按需申请，统一管理

## 技术栈

- React Native + Expo (TypeScript)
- Three.js (expo-gl + expo-three) 3D 渲染
- Zustand 状态管理
- OpenAI 兼容 API 协议

## 快速开始

```bash
# 安装依赖
npm install

# 启动开发服务器
npm start

# Android 运行
npm run android
```

## 项目结构

```
├── app/              # 页面路由 (Expo Router)
├── components/       # 可复用组件
├── services/         # 服务层 (LLM、音频、摄像头、认证)
├── stores/           # 状态管理 (Zustand)
├── types/            # TypeScript 类型定义
├── utils/            # 工具函数
└── assets/           # 静态资源
```

详细设计文档请参阅 [DESIGN.md](./DESIGN.md)
