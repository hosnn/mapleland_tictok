"use client";

import { useState } from "react";
import {
  SkillType,
  SkillConfig,
  DEFAULT_SKILLS,
  calculateDuration,
  generateSkillId,
} from "@/types/buff";

// 스킬 아이콘 경로 반환 함수
function getSkillIconPath(type: SkillType): string | null {
  const iconMap: Record<string, string> = {
    holy_symbol: "/skill_icons/홀리심볼.gif",
    haste: "/skill_icons/헤이스트.gif",
    meso_up: "/skill_icons/메소업.gif",
    sharp_eyes: "/skill_icons/샤프아이즈.png",
  };
  return iconMap[type] || null;
}

export default function BuffTimerPage() {
  const [selectedSkills, setSelectedSkills] = useState<Set<SkillType>>(
    new Set()
  );
  const [skillConfigs, setSkillConfigs] = useState<Map<string, SkillConfig>>(
    new Map()
  );
  const [customSkills, setCustomSkills] = useState<SkillConfig[]>([]);
  const [notificationTime, setNotificationTime] = useState<number>(5);
  const [pipWindow, setPipWindow] = useState<Window | null>(null);

  // 스킬 선택 토글
  const toggleSkill = (type: SkillType) => {
    const newSelected = new Set(selectedSkills);
    if (newSelected.has(type)) {
      newSelected.delete(type);
      // 스킬 제거 시 설정도 제거
      const configMap = new Map(skillConfigs);
      if (type !== "custom") {
        configMap.delete(type);
      }
      setSkillConfigs(configMap);
    } else {
      newSelected.add(type);
      // 스킬 추가 시 기본 설정 생성 (최대 레벨로 설정)
      if (type !== "custom") {
        const skill = DEFAULT_SKILLS[type];
        const config: SkillConfig = {
          id: type,
          type,
          name: skill.name,
          level: skill.maxLevel,
          maxLevel: skill.maxLevel,
          duration: calculateDuration(type, skill.maxLevel),
        };
        const configMap = new Map(skillConfigs);
        configMap.set(type, config);
        setSkillConfigs(configMap);
      }
    }
    setSelectedSkills(newSelected);
  };

  // 레벨 변경
  const updateSkillLevel = (skillId: string, level: number) => {
    const config = skillConfigs.get(skillId);
    if (!config) return;

    const updatedConfig: SkillConfig = {
      ...config,
      level,
      duration: calculateDuration(config.type, level),
    };
    const configMap = new Map(skillConfigs);
    configMap.set(skillId, updatedConfig);
    setSkillConfigs(configMap);
  };

  // 최대 레벨로 설정
  const setMaxLevel = (skillId: string) => {
    const config = skillConfigs.get(skillId);
    if (!config) return;
    updateSkillLevel(skillId, config.maxLevel);
  };

  // 단축키 설정
  const updateShortcutKey = (skillId: string, key: string) => {
    const config = skillConfigs.get(skillId);
    if (!config) return;

    // 숫자키만 허용
    if (key && !/^[0-9]$/.test(key)) {
      return;
    }

    const updatedConfig: SkillConfig = {
      ...config,
      shortcutKey: key || undefined,
    };
    const configMap = new Map(skillConfigs);
    configMap.set(skillId, updatedConfig);
    setSkillConfigs(configMap);
  };

  // 커스텀 스킬 추가
  const addCustomSkill = () => {
    const newSkill: SkillConfig = {
      id: generateSkillId("custom", customSkills.length),
      type: "custom",
      name: "",
      level: 1,
      maxLevel: 1,
      duration: 0,
    };
    setCustomSkills([...customSkills, newSkill]);
    const newSelected = new Set(selectedSkills);
    newSelected.add("custom");
    setSelectedSkills(newSelected);
  };

  // 커스텀 스킬 업데이트
  const updateCustomSkill = (index: number, updates: Partial<SkillConfig>) => {
    const updated = [...customSkills];
    updated[index] = { ...updated[index], ...updates };
    setCustomSkills(updated);
  };

  // 커스텀 스킬 제거
  const removeCustomSkill = (index: number) => {
    const updated = customSkills.filter((_, i) => i !== index);
    setCustomSkills(updated);
    if (updated.length === 0) {
      const newSelected = new Set(selectedSkills);
      newSelected.delete("custom");
      setSelectedSkills(newSelected);
    }
  };

  // 완료 버튼 클릭 - PiP 모드 열기
  const handleComplete = async () => {
    // Chrome 브라우저 체크
    if (!("documentPictureInPicture" in window)) {
      alert(
        "이 기능은 Chrome 브라우저에서만 지원됩니다. Chrome을 사용해주세요."
      );
      return;
    }

    // 모든 설정된 스킬 수집
    const allSkills: SkillConfig[] = [];
    
    // 기본 스킬들
    skillConfigs.forEach((config) => {
      if (config.type !== "custom") {
        allSkills.push(config);
      }
    });

    // 커스텀 스킬들
    customSkills.forEach((skill) => {
      if (skill.name && skill.duration > 0) {
        allSkills.push(skill);
      }
    });

    if (allSkills.length === 0) {
      alert("최소 하나의 스킬을 선택해주세요.");
      return;
    }

    try {
      // documentPictureInPicture.requestWindow API 사용
      const pipWindow = await (window as any).documentPictureInPicture.requestWindow({
        width: 300,
        height: 200,
      });

      // 설정 데이터
      const settings = {
        skills: allSkills,
        notificationTime,
      };

      // PiP 창에 직접 HTML 작성 (location.href 변경은 창을 닫을 수 있음)
      pipWindow.document.write(`
        <!DOCTYPE html>
        <html lang="ko">
          <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>버프 타이머</title>
            <script src="https://cdn.tailwindcss.com"></script>
            <script>
              window.settings = ${JSON.stringify(settings)};
            </script>
            <style>
              * { margin: 0; padding: 0; box-sizing: border-box; }
              body { 
                width: 300px; 
                height: 200px; 
                background: #000; 
                color: #fff; 
                font-family: system-ui, -apple-system, sans-serif; 
                overflow: hidden; 
                display: flex;
                flex-direction: column;
              }
              #timer-container {
                flex: 1;
                overflow-y: auto;
                padding: 8px;
                position: relative;
              }
              #controls {
                padding: 6px 8px;
                background: rgba(0, 0, 0, 0.5);
                border-top: 1px solid rgba(255, 255, 255, 0.1);
                display: flex;
                gap: 4px;
              }
              #buttons {
                display: flex;
                gap: 4px;
                width: 100%;
              }
              .control-btn {
                flex: 1;
                padding: 4px 8px;
                font-size: 10px;
                border: none;
                border-radius: 4px;
                cursor: pointer;
                transition: background 0.2s;
              }
              .control-btn:hover {
                opacity: 0.8;
              }
              .control-btn:active {
                opacity: 0.6;
              }
              .btn-enable {
                background: #16a34a;
                color: white;
              }
              .btn-disable {
                background: #dc2626;
                color: white;
              }
              .btn-close {
                background: #6b7280;
                color: white;
              }
            </style>
          </head>
          <body>
            <div id="timer-container"></div>
            <div id="controls">
              <div id="buttons">
                <button id="btn-enable" class="control-btn btn-enable">활성화</button>
                <button id="btn-disable" class="control-btn btn-disable">비활성화</button>
                <button id="btn-close" class="control-btn btn-close">종료</button>
              </div>
            </div>
            <script>
              const settings = window.settings;
              const timers = settings.skills.map(skill => ({
                skill,
                startTime: null,
                remainingTime: skill.duration,
                isActive: false,
                isWarning: false
              }));

              // 상태 변수
              let isEnabled = true;  // 활성화 상태
              let isHovered = false;  // 호버 상태

              // 스킬 아이콘 경로 반환 함수
              function getSkillIconPath(type) {
                const iconMap = {
                  holy_symbol: "/skill_icons/홀리심볼.gif",
                  haste: "/skill_icons/헤이스트.gif",
                  meso_up: "/skill_icons/메소업.gif",
                  sharp_eyes: "/skill_icons/샤프아이즈.png",
                };
                return iconMap[type] || null;
              }

              function formatTime(seconds) {
                const mins = Math.floor(seconds / 60);
                const secs = Math.floor(seconds % 60);
                return mins + ":" + secs.toString().padStart(2, "0");
              }

              function render() {
                const container = document.getElementById("timer-container");
                if (timers.length === 0) {
                  container.innerHTML = '<div style="display: flex; align-items: center; justify-content: center; height: 100%; color: #888;">스킬을 선택해주세요</div>';
                  return;
                }

                // 호버 상태에 따른 테두리 스타일
                const borderStyle = isHovered && isEnabled ? "2px solid #3b82f6" : "0px solid transparent";
                container.style.border = borderStyle;
                container.style.borderRadius = "4px";
                container.style.transition = "border 0.2s";

                container.innerHTML = timers.map((timer, idx) => {
                  // 색상 로직: 비활성화 → 회색, 알림시간+5초 초과 → 초록색, 알림시간~알림시간+5초 → 주황색, 알림시간 미만 → 빨간색
                  let bgColor;
                  const notificationTime = settings.notificationTime;
                  const warningEndTime = notificationTime + 5; // 알림 시간부터 5초 후까지
                  
                  if (!isEnabled) {
                    bgColor = "#27272a"; // 비활성화: 회색
                  } else if (timer.remainingTime <= 0) {
                    bgColor = "#dc2626"; // 시간 지남: 빨간색
                  } else if (timer.remainingTime > warningEndTime) {
                    bgColor = "#16a34a"; // 알림 시간+5초 초과: 초록색
                  } else if (timer.remainingTime > notificationTime) {
                    bgColor = "#ea580c"; // 알림 시간 ~ 알림 시간+5초: 주황색
                  } else {
                    bgColor = "#dc2626"; // 알림 시간 미만: 빨간색
                  }
                  const pulse = timer.remainingTime <= notificationTime && timer.remainingTime > 0 && isEnabled ? "animation: pulse 1s infinite;" : "";
                  const iconPath = getSkillIconPath(timer.skill.type);
                  const iconHtml = iconPath ? \`<img src="\${iconPath}" alt="\${timer.skill.name}" style="width: 16px; height: 16px; object-fit: contain; flex-shrink: 0;" />\` : "";
                  return \`
                    <div key="\${idx}" style="padding: 4px 8px; margin-bottom: 4px; border-radius: 4px; background: \${bgColor}; font-size: 12px; transition: background 0.2s; \${pulse}">
                      <div style="display: flex; align-items: center; justify-content: space-between;">
                        <div style="display: flex; align-items: center; gap: 6px;">
                          \${iconHtml}
                          <span style="font-weight: 500;">\${timer.skill.name}</span>
                        </div>
                        <span style="font-family: monospace; font-weight: bold;">\${formatTime(timer.remainingTime)}</span>
                      </div>
                    </div>
                  \`;
                }).join("");

                // 호버 상태 힌트 표시 (타이머를 가리지 않도록 하단 중앙에 배치)
                const hint = document.getElementById("hover-hint");
                if (isHovered && isEnabled) {
                  if (!hint) {
                    const newHint = document.createElement("div");
                    newHint.id = "hover-hint";
                    newHint.style.cssText = "position: absolute; bottom: 4px; left: 50%; transform: translateX(-50%); background: rgba(59, 130, 246, 0.8); color: white; padding: 2px 6px; border-radius: 4px; font-size: 10px; pointer-events: none; z-index: 10;";
                    newHint.textContent = "휠 다운으로 재시작";
                    container.appendChild(newHint);
                  }
                } else {
                  if (hint) hint.remove();
                }

                // CSS 애니메이션 추가
                if (!document.getElementById("pulse-style")) {
                  const style = document.createElement("style");
                  style.id = "pulse-style";
                  style.textContent = "@keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.5; } }";
                  document.head.appendChild(style);
                }
              }

              // 호버 상태 추적
              const container = document.getElementById("timer-container");
              container.addEventListener("mouseenter", () => {
                isHovered = true;
                render();
              });

              container.addEventListener("mouseleave", () => {
                isHovered = false;
                render();
              });

              // 마우스 휠 이벤트 (호버 상태이고 활성화 상태일 때만 작동)
              container.addEventListener("wheel", (e) => {
                // 호버 상태가 아니거나 비활성화 상태면 무시
                if (!isHovered || !isEnabled) return;

                // 휠 다운만 처리 (deltaY > 0)
                if (e.deltaY > 0) {
                  e.preventDefault();
                  
                  // 모든 활성 타이머 재시작
                  timers.forEach(timer => {
                    timer.startTime = Date.now();
                    timer.remainingTime = timer.skill.duration;
                    timer.isActive = true;
                    timer.isWarning = false;
                  });
                  render();
                }
              }, { passive: false });

              // 타이머 업데이트 (활성화 상태일 때만)
              setInterval(() => {
                if (isEnabled) {
                  timers.forEach(timer => {
                    if (timer.isActive && timer.startTime !== null) {
                      const elapsed = (Date.now() - timer.startTime) / 1000;
                      const remaining = Math.max(0, timer.skill.duration - elapsed);
                      timer.remainingTime = remaining;
                      timer.isWarning = remaining <= settings.notificationTime && remaining > 0;
                      timer.isActive = remaining > 0;
                    }
                  });
                  render();
                }
              }, 100);

              // 활성화 버튼
              document.getElementById("btn-enable").addEventListener("click", () => {
                isEnabled = true;
                render();
              });

              // 비활성화 버튼
              document.getElementById("btn-disable").addEventListener("click", () => {
                isEnabled = false;
                render();
              });

              // 종료 버튼
              document.getElementById("btn-close").addEventListener("click", () => {
                window.close();
              });

              render();
            </script>
          </body>
        </html>
      `);
      pipWindow.document.close();
      setPipWindow(pipWindow);
    } catch (error) {
      console.error("PiP 모드 진입 실패:", error);
      alert("PiP 모드를 열 수 없습니다. 브라우저 설정을 확인해주세요.");
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-black dark:text-zinc-50 mb-8">
        버프 타이머 설정
      </h1>

      {/* 스킬 선택 */}
      <div className="mb-8">
        <h2 className="text-xl font-semibold text-black dark:text-zinc-50 mb-4">
          스킬 선택
        </h2>
        <div className="space-y-2">
          {Object.entries(DEFAULT_SKILLS).map(([key, skill]) => (
            <div
              key={key}
              className="flex items-center space-x-4 p-3 border border-zinc-200 dark:border-zinc-800 rounded-lg"
            >
              <input
                type="checkbox"
                id={key}
                checked={selectedSkills.has(key as SkillType)}
                onChange={() => toggleSkill(key as SkillType)}
                className="w-4 h-4"
              />
              <label
                htmlFor={key}
                className="flex-1 text-black dark:text-zinc-50 cursor-pointer flex items-center gap-2"
              >
                {getSkillIconPath(key as SkillType) && (
                  <img
                    src={getSkillIconPath(key as SkillType)!}
                    alt={skill.name}
                    className="w-5 h-5 object-contain"
                  />
                )}
                {skill.name}
              </label>
              {selectedSkills.has(key as SkillType) && (
                <div className="flex items-center space-x-2">
                  <select
                    value={skillConfigs.get(key)?.level || 1}
                    onChange={(e) =>
                      updateSkillLevel(key, parseInt(e.target.value))
                    }
                    className="px-2 py-1 border border-zinc-300 dark:border-zinc-700 rounded bg-white dark:bg-zinc-900 text-black dark:text-zinc-50"
                  >
                    {Array.from({ length: skill.maxLevel }, (_, i) => i + 1).map(
                      (level) => (
                        <option key={level} value={level}>
                          Lv.{level}
                        </option>
                      )
                    )}
                  </select>
                  <button
                    onClick={() => setMaxLevel(key)}
                    className="px-3 py-1 bg-zinc-200 dark:bg-zinc-800 text-black dark:text-zinc-50 rounded hover:bg-zinc-300 dark:hover:bg-zinc-700"
                  >
                    M
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* 커스텀 스킬 */}
      <div className="mb-8">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-black dark:text-zinc-50">
            커스텀 스킬
          </h2>
          <button
            onClick={addCustomSkill}
            className="px-4 py-2 bg-zinc-200 dark:bg-zinc-800 text-black dark:text-zinc-50 rounded hover:bg-zinc-300 dark:hover:bg-zinc-700"
          >
            + 추가
          </button>
        </div>
        <div className="space-y-2">
          {customSkills.map((skill, index) => (
            <div
              key={skill.id}
              className="flex items-center space-x-4 p-3 border border-zinc-200 dark:border-zinc-800 rounded-lg"
            >
              <input
                type="text"
                placeholder="스킬 이름"
                value={skill.name}
                onChange={(e) =>
                  updateCustomSkill(index, { name: e.target.value })
                }
                className="flex-1 px-3 py-1 border border-zinc-300 dark:border-zinc-700 rounded bg-white dark:bg-zinc-900 text-black dark:text-zinc-50"
              />
              <input
                type="number"
                placeholder="지속시간(초)"
                min="1"
                value={skill.duration || ""}
                onChange={(e) =>
                  updateCustomSkill(index, {
                    duration: parseInt(e.target.value) || 0,
                  })
                }
                className="w-32 px-3 py-1 border border-zinc-300 dark:border-zinc-700 rounded bg-white dark:bg-zinc-900 text-black dark:text-zinc-50"
              />
              <button
                onClick={() => removeCustomSkill(index)}
                className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600"
              >
                삭제
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* 알림 시간 설정 */}
      <div className="mb-8">
        <h2 className="text-xl font-semibold text-black dark:text-zinc-50 mb-4">
          알림 시간 (초)
        </h2>
        <input
          type="number"
          min="0"
          value={notificationTime}
          onChange={(e) => setNotificationTime(parseInt(e.target.value) || 0)}
          className="w-32 px-3 py-2 border border-zinc-300 dark:border-zinc-700 rounded bg-white dark:bg-zinc-900 text-black dark:text-zinc-50"
        />
      </div>

      {/* 완료 버튼 */}
      <div className="flex justify-end">
        <button
          onClick={handleComplete}
          className="px-6 py-3 bg-black dark:bg-zinc-50 text-white dark:text-black rounded-lg font-medium hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-colors"
        >
          완료
        </button>
      </div>
    </div>
  );
}
