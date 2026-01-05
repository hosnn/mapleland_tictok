export type SkillType = "holy_symbol" | "haste" | "meso_up" | "sharp_eyes" | "custom";

export interface SkillConfig {
  id: string;
  type: SkillType;
  name: string;
  level: number;
  maxLevel: number;
  duration: number; // 초 단위
  shortcutKey?: string; // 숫자키 (0-9)
}

export interface BuffTimerSettings {
  skills: SkillConfig[];
  notificationTime: number; // 초 단위
}

// 기본 스킬 정보
export const DEFAULT_SKILLS = {
  holy_symbol: {
    name: "홀리심볼",
    maxLevel: 30,
    baseDuration: 32,
    durationPerLevel: 3,
  },
  haste: {
    name: "헤이스트",
    maxLevel: 20,
    baseDuration: 10,
    durationPerLevel: 10,
  },
  meso_up: {
    name: "메소업",
    maxLevel: 20,
    baseDuration: 25,
    durationPerLevel: 5,
  },
  sharp_eyes: {
    name: "샤프아이즈",
    maxLevel: 30,
    baseDuration: 10,
    durationPerLevel: 10,
  },
} as const;

// 지속시간 계산 함수
export function calculateDuration(
  type: SkillType,
  level: number,
  customDuration?: number
): number {
  if (type === "custom") {
    return customDuration || 0;
  }

  const skill = DEFAULT_SKILLS[type];
  if (!skill) return 0;

  // 홀리심볼은 특별한 계산: 19레벨에서 20레벨로 올라갈 때만 4초 증가
  if (type === "holy_symbol") {
    if (level <= 19) {
      return skill.baseDuration + (level - 1) * skill.durationPerLevel;
    } else {
      // 19레벨까지: 32 + 18 * 3 = 86초
      // 20레벨: 86 + 4 = 90초
      // 21레벨 이후: 90 + (level - 20) * 3
      return 90 + (level - 20) * skill.durationPerLevel;
    }
  }

  return skill.baseDuration + (level - 1) * skill.durationPerLevel;
}

// 스킬 ID 생성
export function generateSkillId(type: SkillType, index?: number): string {
  if (type === "custom") {
    return `custom-${Date.now()}-${index || 0}`;
  }
  return type;
}

