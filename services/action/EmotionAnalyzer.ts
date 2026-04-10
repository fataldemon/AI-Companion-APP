// ============================================================
// 情感分析器 - 根据文本情感自动推断动作
// ============================================================

import { type PredefinedAction } from '../../types/model3d';

/** 情感关键词映射 */
const EMOTION_KEYWORDS: Record<PredefinedAction, string[]> = {
  happy: [
    '开心', '高兴', '快乐', '太好了', '棒', '哈哈', '嘻嘻', '😊', '😄', '🎉',
    'happy', 'great', 'wonderful', 'awesome', 'excellent', 'glad',
  ],
  sad: [
    '难过', '伤心', '遗憾', '可惜', '抱歉', '对不起', '😢', '😞',
    'sad', 'sorry', 'unfortunately', 'regret',
  ],
  thinking: [
    '让我想想', '思考', '嗯', '这个问题', '分析', '考虑', '🤔',
    'think', 'consider', 'hmm', 'let me',
  ],
  waving: [
    '你好', '嗨', '再见', '拜拜', '欢迎', '👋',
    'hello', 'hi', 'bye', 'goodbye', 'welcome',
  ],
  nodding: [
    '是的', '没错', '对', '确实', '同意', '明白', '了解', '好的',
    'yes', 'right', 'correct', 'agree', 'understood',
  ],
  surprised: [
    '哇', '天哪', '不会吧', '真的吗', '太惊人了', '😮', '😲',
    'wow', 'amazing', 'incredible', 'really', 'unbelievable',
  ],
  talking: [],
  idle: [],
};

/**
 * 根据文本内容分析情感，返回推荐的动作
 */
export function analyzeEmotion(text: string): PredefinedAction {
  const lowerText = text.toLowerCase();

  let bestMatch: PredefinedAction = 'talking';
  let maxScore = 0;

  for (const [action, keywords] of Object.entries(EMOTION_KEYWORDS)) {
    if (keywords.length === 0) continue;

    let score = 0;
    for (const keyword of keywords) {
      if (lowerText.includes(keyword.toLowerCase())) {
        score++;
      }
    }

    if (score > maxScore) {
      maxScore = score;
      bestMatch = action as PredefinedAction;
    }
  }

  return bestMatch;
}

/**
 * 综合动作解析和情感分析，确定最终动作
 * 优先使用显式标记的动作，没有标记时使用情感分析
 */
export function determineAction(
  explicitActions: string[],
  text: string
): string {
  if (explicitActions.length > 0) {
    return explicitActions[explicitActions.length - 1]; // 使用最后一个显式动作
  }
  return analyzeEmotion(text);
}
