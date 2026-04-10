# AI Companion App - 设计方案

## 一、项目概述

**项目名称**: AI Companion（AI 伴侣）

**核心功能**: 一款安卓手机APP，通过可配置的大模型基座（DeepSeek、ChatGPT、Qwen、本地/私有部署模型等）驱动可自定义的3D虚拟角色，支持语音交互、摄像头输入、手机操作权限控制及指纹身份识别。

---

## 二、技术选型

| 层级 | 技术方案 | 说明 |
|------|---------|------|
| **前端框架** | React Native + Expo | 您已有 Node.js v24 环境，无需安装 Flutter；React Native 生态成熟，社区活跃 |
| **3D 渲染引擎** | Three.js (react-three-fiber) + GLB/GLTF 模型 | 通过 `expo-gl` + `expo-three` 在 RN 中渲染3D模型，支持骨骼动画驱动 |
| **大模型对接** | REST API 统一抽象层（OpenAI 兼容协议） | 支持 DeepSeek、OpenAI、Qwen（通义千问）、本地/私有部署模型（自定义地址，OpenAI 兼容格式） |
| **语音输入/输出** | expo-speech (TTS) + expo-av (录音) + Whisper API (STT) | 语音识别可选本地或云端 |
| **摄像头** | expo-camera | 多模态输入，拍照/录像送入大模型 |
| **指纹识别** | expo-local-authentication | 支持指纹/面容 ID 身份验证 |
| **手机权限管理** | expo-permissions + 各原生模块权限 | 统一权限请求与管理 |
| **状态管理** | Zustand | 轻量级状态管理 |
| **本地存储** | expo-secure-store + AsyncStorage | 安全存储 API Key，普通数据用 AsyncStorage |
| **编程语言** | TypeScript | 类型安全，开发体验好 |

---

## 三、系统架构

```
┌─────────────────────────────────────────────────────────┐
│                    AI Companion App                       │
├─────────────────────────────────────────────────────────┤
│                                                           │
│  ┌─────────────┐  ┌──────────────┐  ┌────────────────┐  │
│  │  UI 表现层   │  │  3D 渲染层    │  │  交互输入层     │  │
│  │             │  │              │  │                │  │
│  │ - 聊天界面   │  │ - 3D模型展示  │  │ - 文字输入     │  │
│  │ - 设置页面   │  │ - 骨骼动画    │  │ - 语音录入     │  │
│  │ - 模型配置   │  │ - 表情系统    │  │ - 摄像头拍摄   │  │
│  │ - 权限管理   │  │ - 动作驱动    │  │ - 指纹验证     │  │
│  └──────┬──────┘  └──────┬───────┘  └───────┬────────┘  │
│         │                │                   │            │
│  ┌──────┴────────────────┴───────────────────┴────────┐  │
│  │                  核心业务层                          │  │
│  │                                                     │  │
│  │  ┌─────────────┐  ┌──────────────┐  ┌───────────┐  │  │
│  │  │ LLM 调度器   │  │ 动作解析引擎  │  │ 权限管理器 │  │  │
│  │  │             │  │              │  │           │  │  │
│  │  │ - 模型路由   │  │ - 意图识别    │  │ - 权限申请 │  │  │
│  │  │ - 多模态处理 │  │ - 动作映射    │  │ - 权限检查 │  │  │
│  │  │ - 流式响应   │  │ - 动画触发    │  │ - 权限撤销 │  │  │
│  │  └─────────────┘  └──────────────┘  └───────────┘  │  │
│  └─────────────────────────────────────────────────────┘  │
│                                                           │
│  ┌─────────────────────────────────────────────────────┐  │
│  │                  基础设施层                          │  │
│  │                                                     │  │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌────────┐ │  │
│  │  │ API 客户端│ │ 安全存储  │ │ 文件管理  │ │ 日志   │ │  │
│  │  └──────────┘ └──────────┘ └──────────┘ └────────┘ │  │
│  └─────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────┘
```

---

## 四、核心模块设计

### 4.1 大模型基座配置模块

**设计思路**: 采用策略模式，抽象统一的 LLM Provider 接口，各大模型实现该接口。

```typescript
// 统一接口定义
interface LLMProvider {
  name: string;
  sendMessage(messages: Message[], options?: LLMOptions): AsyncGenerator<string>;
  sendMultiModal(messages: MultiModalMessage[], options?: LLMOptions): AsyncGenerator<string>;
  validateConfig(): Promise<boolean>;
}

// 支持的模型配置
interface LLMConfig {
  provider: 'deepseek' | 'openai' | 'qwen' | 'local';  // 可扩展
  apiKey: string;           // 云端模型必填；本地模型可选（取决于后端是否需要鉴权）
  baseUrl: string;          // 云端模型有默认值；本地/私有部署模型由用户自定义
  model: string;            // 具体模型名称（如 deepseek-chat, gpt-4o, qwen-max, 或自定义模型名）
  temperature: number;
  maxTokens: number;
  systemPrompt: string;     // 角色设定 prompt
  supportsMultiModal: boolean; // 是否支持多模态
}

// 各 Provider 默认配置
const PROVIDER_DEFAULTS = {
  deepseek: { baseUrl: 'https://api.deepseek.com/v1', model: 'deepseek-chat' },
  openai:   { baseUrl: 'https://api.openai.com/v1',   model: 'gpt-4o' },
  qwen:     { baseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1', model: 'qwen-max' },
  local:    { baseUrl: '',  model: '' },  // 用户完全自定义
};
```

> **核心设计理念**: 所有 Provider 统一走 **OpenAI 兼容的 Chat Completions API 格式**（`/v1/chat/completions`）。
> - DeepSeek、Qwen（DashScope 兼容模式）本身就兼容 OpenAI 格式
> - 本地/私有部署模型（如 Ollama、vLLM、自研后端）只需实现 OpenAI 兼容接口即可接入
> - 用户只需配置 `baseUrl` + `model` + 可选的 `apiKey`，无需关心底层差异

```typescript
```

**用户可配置项**:
- 选择大模型提供商（DeepSeek / OpenAI / Qwen / 本地模型）
- 填写 API Key（加密存储，本地模型可选）
- 自定义 API Base URL（本地模型必填，云端模型有默认值但可覆盖，支持代理/私有部署）
- 填写或选择具体模型名称（云端有预设列表，本地模型自由填写）
- 调整温度、最大 Token 等参数
- 编写系统 Prompt（角色人设）
- 标记是否支持多模态（影响摄像头/语音入口的显示）

### 4.2 3D 模型与动作驱动模块

**设计思路**: 用户可导入自定义 GLB/GLTF 3D 模型，大模型返回的文本经过"动作解析引擎"提取动作指令，映射到3D模型的骨骼动画。

```
用户输入 → 大模型响应 → 动作解析引擎 → 动画控制器 → 3D模型动画播放
                ↓
           文字/语音输出
```

**3D 模型自定义配置**:
```typescript
interface Model3DConfig {
  modelUri: string;           // 模型文件路径（本地/远程URL）
  modelFormat: 'glb' | 'gltf' | 'vrm';  // 支持的格式
  scale: number;              // 缩放比例
  position: [number, number, number];
  animationMap: {             // 动作映射表（用户可自定义）
    idle: string;             // 待机动画名
    talking: string;          // 说话动画名
    happy: string;            // 开心动画名
    sad: string;              // 悲伤动画名
    thinking: string;         // 思考动画名
    waving: string;           // 挥手动画名
    [custom: string]: string; // 自定义动作映射
  };
}
```

**动作解析引擎**:
- 大模型响应中通过特殊标记（如 `[action:happy]`、`[action:waving]`）触发动作
- 也可通过情感分析自动推断动作（分析文本情绪 → 映射动画）
- 支持用户在系统 Prompt 中定义动作触发规则

### 4.3 多模态交互模块

**语音输入/输出**:
```
语音录入 → 音频数据 → STT(Whisper API/本地) → 文本 → 发送给大模型
大模型响应 → 文本 → TTS(expo-speech) → 语音播放
                  → 动作解析 → 3D动画
```

**摄像头输入**（仅多模态模型生效）:
```
摄像头拍照/录像 → 图片/视频数据 → Base64编码 → 
  → 多模态消息构建 → 发送给支持视觉的大模型（如 GPT-4o, DeepSeek-VL, Qwen-VL, 或支持多模态的本地模型）
```

**条件控制**: 
- 摄像头和语音功能仅在用户配置的模型支持多模态时才启用对应UI入口
- 非多模态模型下，这些入口自动隐藏/禁用

### 4.4 权限管理模块

```typescript
// 需要的权限列表
const PERMISSIONS = {
  CAMERA: '摄像头 - 用于多模态图像输入',
  MICROPHONE: '麦克风 - 用于语音输入',
  STORAGE: '存储 - 用于保存/加载3D模型文件',
  BIOMETRIC: '生物识别 - 用于指纹/面容身份验证',
};
```

**权限管理策略**:
- 首次使用相关功能时按需申请（非一次性全部申请）
- 设置页面提供权限状态总览和快捷跳转
- 权限被拒绝时提供友好引导

### 4.5 指纹身份识别模块

**设计思路**: 使用 `expo-local-authentication` 调用系统生物识别能力。

**应用场景**:
1. **APP 解锁**: 启动APP时可选指纹验证
2. **API Key 保护**: 查看/修改 API Key 时需要指纹验证
3. **身份切换**: 支持多用户配置，通过指纹识别切换不同用户的配置档案
4. **敏感操作确认**: 删除数据等操作需指纹确认

```typescript
interface BiometricConfig {
  enabled: boolean;
  requiredForAppLaunch: boolean;    // 启动APP时是否需要验证
  requiredForApiKeyAccess: boolean; // 访问API Key时是否需要验证
  fallbackToPin: boolean;           // 指纹不可用时是否回退到PIN码
}
```

---

## 五、项目目录结构

```
ai-companion-app/
├── app/                          # Expo Router 页面
│   ├── (tabs)/                   # Tab 导航
│   │   ├── index.tsx             # 主页 - 3D模型 + 聊天
│   │   ├── chat.tsx              # 纯聊天页面
│   │   └── settings.tsx          # 设置页面
│   ├── _layout.tsx               # 根布局
│   ├── model-config.tsx          # 3D模型配置页
│   └── llm-config.tsx            # 大模型配置页
├── components/                   # 可复用组件
│   ├── chat/                     # 聊天相关组件
│   │   ├── ChatBubble.tsx
│   │   ├── ChatInput.tsx
│   │   ├── VoiceButton.tsx
│   │   └── CameraButton.tsx
│   ├── three/                    # 3D 渲染相关
│   │   ├── ModelViewer.tsx       # 3D模型查看器
│   │   ├── AnimationController.tsx
│   │   └── ModelLoader.tsx
│   └── common/                   # 通用组件
│       ├── BiometricGuard.tsx
│       └── PermissionGate.tsx
├── services/                     # 服务层
│   ├── llm/                      # 大模型服务
│   │   ├── LLMProvider.ts        # 统一接口 + OpenAI 兼容基类
│   │   ├── DeepSeekProvider.ts   # DeepSeek（继承基类，设默认baseUrl）
│   │   ├── OpenAIProvider.ts     # OpenAI（继承基类，设默认baseUrl）
│   │   ├── QwenProvider.ts       # Qwen 通义千问（DashScope兼容模式）
│   │   └── LocalProvider.ts      # 本地/私有部署模型（用户自定义地址）
│   ├── action/                   # 动作解析
│   │   ├── ActionParser.ts       # 动作解析引擎
│   │   └── EmotionAnalyzer.ts    # 情感分析
│   ├── audio/                    # 音频服务
│   │   ├── SpeechToText.ts
│   │   └── TextToSpeech.ts
│   ├── camera/                   # 摄像头服务
│   │   └── CameraService.ts
│   ├── auth/                     # 认证服务
│   │   └── BiometricService.ts
│   └── permission/               # 权限服务
│       └── PermissionManager.ts
├── stores/                       # 状态管理 (Zustand)
│   ├── useChatStore.ts
│   ├── useLLMStore.ts
│   ├── useModelStore.ts
│   └── useAuthStore.ts
├── types/                        # TypeScript 类型定义
│   ├── llm.ts
│   ├── model3d.ts
│   ├── chat.ts
│   └── auth.ts
├── utils/                        # 工具函数
│   ├── crypto.ts                 # 加密工具
│   └── constants.ts              # 常量定义
├── assets/                       # 静态资源
│   ├── models/                   # 默认3D模型
│   └── images/
├── app.json                      # Expo 配置
├── package.json
├── tsconfig.json
└── README.md
```

---

## 六、核心交互流程

### 6.1 主流程（文字交互）
```
1. 用户在聊天框输入文字
2. 文字发送到 LLM 调度器
3. LLM 调度器根据配置选择对应 Provider
4. 调用大模型 API（流式响应）
5. 响应文本实时显示在聊天气泡中
6. 同时，动作解析引擎分析响应文本
7. 提取动作指令 → 触发3D模型对应动画
8. 如开启TTS，同步进行语音播报
```

### 6.2 语音交互流程
```
1. 用户按住语音按钮录音
2. 录音结束 → 音频发送到 STT 服务（Whisper）
3. 转换为文字 → 进入主流程步骤2
4. 响应通过 TTS 语音播放
```

### 6.3 多模态交互流程（仅多模态模型）
```
1. 用户点击摄像头按钮 → 拍照/选择图片
2. 图片 Base64 编码
3. 构建多模态消息（文字 + 图片）
4. 发送到支持视觉的大模型
5. 响应处理同主流程步骤5-8
```

### 6.4 指纹验证流程
```
1. 触发需要验证的操作
2. 检查设备是否支持生物识别
3. 支持 → 弹出系统指纹验证弹窗
4. 验证成功 → 继续操作
5. 验证失败 → 可选回退到PIN码
6. 不支持 → 跳过或使用PIN码替代
```

---

## 七、UI 设计概要

### 主页面布局
```
┌──────────────────────────┐
│      状态栏               │
├──────────────────────────┤
│                          │
│    ┌──────────────┐      │
│    │              │      │
│    │   3D 模型    │      │
│    │   展示区域    │      │
│    │              │      │
│    └──────────────┘      │
│                          │
├──────────────────────────┤
│  ┌────────────────────┐  │
│  │ AI: 你好！有什么...  │  │
│  │ User: 今天天气...   │  │
│  │ AI: 今天天气不错... │  │
│  │     [action:happy]  │  │
│  └────────────────────┘  │
├──────────────────────────┤
│ [📷] [🎤]  [输入框...]  [➤] │
├──────────────────────────┤
│  🏠主页  💬聊天  ⚙️设置  │
└──────────────────────────┘
```

### 设置页面
```
┌──────────────────────────┐
│  ⚙️ 设置                 │
├──────────────────────────┤
│                          │
│  🤖 大模型配置            │
│    ├─ 模型提供商: DeepSeek│
│    ├─ API Key: ****      │
│    ├─ 模型: deepseek-chat│
│    └─ 高级参数 >         │
│                          │
│  🎭 3D模型配置            │
│    ├─ 当前模型: 默认角色  │
│    ├─ 导入模型 >         │
│    └─ 动作映射配置 >     │
│                          │
│  🔐 安全与隐私            │
│    ├─ 指纹解锁: [开关]   │
│    ├─ API Key保护: [开关] │
│    └─ 权限管理 >         │
│                          │
│  🎙️ 语音设置              │
│    ├─ 语音输入: [开关]    │
│    ├─ 语音输出: [开关]    │
│    └─ TTS语速/音色 >     │
│                          │
└──────────────────────────┘
```

---

## 八、开发环境要求

| 工具 | 当前状态 | 说明 |
|------|---------|------|
| Node.js | ✅ v24.14.0 | 已安装 |
| Java JDK | ✅ OpenJDK 11 | Android 构建需要 |
| Android Studio | ❓ 需确认 | Android SDK + 模拟器 |
| Expo CLI | 需安装 | `npm install -g expo-cli` |
| EAS CLI | 需安装 | `npm install -g eas-cli`（用于构建APK） |

---

## 九、开发计划（分阶段）

### Phase 1: 基础框架搭建 🏗️
- 初始化 Expo + React Native 项目
- 搭建页面路由和导航结构
- 实现基础 UI 框架

### Phase 2: 大模型对接 🤖
- 实现 LLM Provider 抽象层（基于 OpenAI 兼容协议）
- 对接 DeepSeek API
- 对接 OpenAI API
- 对接 Qwen（通义千问）API
- 实现本地/私有部署模型接入（自定义地址 + OpenAI 兼容格式）
- 实现流式响应和聊天功能
- 实现模型配置页面（含连接测试功能）

### Phase 3: 3D 模型渲染 🎭
- 集成 Three.js 渲染引擎
- 实现 GLB/GLTF 模型加载
- 实现骨骼动画播放
- 实现动作解析引擎
- 实现模型自定义配置

### Phase 4: 多模态交互 🎙️📷
- 集成语音录入（STT）
- 集成语音播报（TTS）
- 集成摄像头拍照
- 多模态消息构建与发送

### Phase 5: 安全与权限 🔐
- 实现权限管理系统
- 集成指纹/生物识别
- API Key 加密存储
- 多用户配置档案

### Phase 6: 优化与发布 🚀
- UI/UX 优化
- 性能优化
- 构建 APK/AAB
- 测试与修复

---

## 十、关键技术风险与应对

| 风险 | 应对方案 |
|------|---------|
| React Native 中 3D 渲染性能 | 使用 `expo-gl` + `three.js`，控制模型面数；必要时使用原生模块 |
| 大模型 API 网络延迟 | 流式响应 + 加载动画 + 超时重试机制 |
| 3D 模型格式兼容性 | 优先支持 GLB（二进制GLTF），提供模型验证工具 |
| 指纹识别设备兼容性 | 使用 `expo-local-authentication` 统一封装，不支持时优雅降级 |
| 多模态模型可用性 | 运行时检测模型能力，动态显示/隐藏多模态入口 |
| 本地模型连接失败 | 提供连接测试按钮，实时检测自定义地址可达性；超时/错误时给出明确提示 |

---

---

## 十一、大模型接入架构详解

由于所有 Provider 统一基于 **OpenAI Chat Completions 兼容协议**，架构非常简洁：

```
┌─────────────────────────────────────────────────────┐
│                  LLM 调度器                          │
│                                                     │
│  用户选择 Provider → 加载对应配置 → 统一调用接口     │
└──────────────────────┬──────────────────────────────┘
                       │
          ┌────────────┼────────────┬────────────┐
          ▼            ▼            ▼            ▼
   ┌────────────┐ ┌─────────┐ ┌─────────┐ ┌──────────────┐
   │  DeepSeek  │ │ OpenAI  │ │  Qwen   │ │ 本地/私有模型 │
   │            │ │         │ │(通义千问)│ │              │
   │ 默认地址:  │ │ 默认地址:│ │ 默认地址:│ │ 用户自定义:   │
   │ api.deep   │ │ api.open│ │ dash    │ │ 如:          │
   │ seek.com   │ │ ai.com  │ │ scope.. │ │ localhost:   │
   │ /v1        │ │ /v1     │ │ /v1     │ │ 11434/v1     │
   └────────────┘ └─────────┘ └─────────┘ └──────────────┘
          │            │            │            │
          └────────────┴────────────┴────────────┘
                       │
              统一请求格式:
              POST {baseUrl}/chat/completions
              {
                "model": "xxx",
                "messages": [...],
                "stream": true,
                "temperature": 0.7
              }
```

**本地模型典型场景**:
- **Ollama**: `baseUrl = http://192.168.x.x:11434/v1`，`model = llama3`
- **vLLM**: `baseUrl = http://your-server:8000/v1`，`model = your-model`
- **自研后端**: `baseUrl = http://your-api.com/v1`，`model = custom-model`，只需后端实现 `/chat/completions` 接口即可

> **请确认以上设计方案是否符合您的预期，或者有需要调整的地方。确认后我将开始编码实现。**
