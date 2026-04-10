// ============================================================
// 动作解析引擎 - 从大模型响应中提取动作指令
// ============================================================

import { type PredefinedAction, PREDEFINED_ACTIONS } from '../../types/model3d';

/** 动作解析结果 */
export interface ParsedAction {
  action: string;
  position: number; // 在原文中的位置
}

/** 解析后的响应 */
export interface ParsedResponse {
  cleanText: string; // 去除动作标记后的纯文本
  actions: ParsedAction[];
}

// 动作标记正则: [action:xxx]
const ACTION_REGEX = /\[action:(\w+)\]/g;

/**
 * 从文本中解析动作指令
 */
export function parseActions(text: string): ParsedResponse {
  const actions: ParsedAction[] = [];
  let match: RegExpExecArray | null;

  // 重置正则状态
  ACTION_REGEX.lastIndex = 0;

  while ((match = ACTION_REGEX.exec(text)) !== null) {
    actions.push({
      action: match[1],
      position: match.index,
    });
  }

  // 去除动作标记，生成纯文本
  const cleanText = text.replace(ACTION_REGEX, '').replace(/\s+/g, ' ').trim();

  return { cleanText, actions };
}

/**
 * 从流式文本中实时检测新的动作
 * 返回新检测到的动作列表
 */
export function detectNewActions(
  previousText: string,
  currentText: string
): string[] {
  const prevActions = parseActions(previousText).actions.map((a) => `${a.action}_${a.position}`);
  const currActions = parseActions(currentText).actions;

  return currActions
    .filter((a) => !prevActions.includes(`${a.action}_${a.position}`))
    .map((a) => a.action);
}

/**
 * 检查动作是否为预定义动作
 */
export function isPredefinedAction(action: string): action is PredefinedAction {
  return (PREDEFINED_ACTIONS as readonly string[]).includes(action);
}
