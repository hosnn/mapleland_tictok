"use client";

import { useEffect, useRef, useState } from "react";
import { SkillConfig } from "@/types/buff";

interface TimerState {
  skill: SkillConfig;
  startTime: number | null;
  remainingTime: number;
  isActive: boolean;
  isWarning: boolean;
}

export default function TimerPage() {
  const [timers, setTimers] = useState<TimerState[]>([]);
  const [notificationTime, setNotificationTime] = useState<number>(5);
  const timersRef = useRef<TimerState[]>([]);
  timersRef.current = timers;

  useEffect(() => {
    // URL 파라미터에서 설정 가져오기
    const params = new URLSearchParams(window.location.search);
    const settingsJson = params.get("settings");
    
    if (settingsJson) {
      try {
        const settings = JSON.parse(decodeURIComponent(settingsJson));
        setNotificationTime(settings.notificationTime || 5);
        
        const initialTimers: TimerState[] = settings.skills.map(
          (skill: SkillConfig) => ({
            skill,
            startTime: null,
            remainingTime: skill.duration,
            isActive: false,
            isWarning: false,
          })
        );
        setTimers(initialTimers);
        timersRef.current = initialTimers;
      } catch (error) {
        console.error("설정 파싱 오류:", error);
      }
    }

    // 키보드 이벤트 리스너
    const handleKeyPress = (e: KeyboardEvent) => {
      const key = e.key;
      if (!/^[0-9]$/.test(key)) return;

      // 해당 단축키를 가진 스킬들 찾기 (최신 timers 참조)
      const currentTimers = timersRef.current;
      const skillsToStart = currentTimers.filter(
        (timer) => timer.skill.shortcutKey === key
      );

      if (skillsToStart.length > 0) {
        setTimers((prevTimers) =>
          prevTimers.map((timer) => {
            if (timer.skill.shortcutKey === key) {
              return {
                ...timer,
                startTime: Date.now(),
                remainingTime: timer.skill.duration,
                isActive: true,
                isWarning: false,
              };
            }
            return timer;
          })
        );
      }
    };

    window.addEventListener("keydown", handleKeyPress);

    return () => {
      window.removeEventListener("keydown", handleKeyPress);
    };
  }, []);

  // 타이머 업데이트
  useEffect(() => {
    const interval = setInterval(() => {
      setTimers((prevTimers) =>
        prevTimers.map((timer) => {
          if (!timer.isActive || timer.startTime === null) {
            return timer;
          }

          const elapsed = (Date.now() - timer.startTime) / 1000;
          const remaining = Math.max(0, timer.skill.duration - elapsed);
          const isWarning = remaining <= notificationTime && remaining > 0;
          const isActive = remaining > 0;

          return {
            ...timer,
            remainingTime: remaining,
            isActive,
            isWarning,
          };
        })
      );
    }, 100); // 100ms마다 업데이트

    return () => clearInterval(interval);
  }, [notificationTime]);

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <div className="w-[300px] h-[200px] bg-black text-white p-2 overflow-y-auto">
      <div className="space-y-1">
        {timers.map((timer) => (
          <div
            key={timer.skill.id}
            className={`px-2 py-1 rounded text-xs transition-colors ${
              timer.isWarning
                ? "bg-red-600 animate-pulse"
                : timer.isActive
                ? "bg-green-600"
                : "bg-zinc-800"
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1">
                <span className="font-medium">{timer.skill.name}</span>
                {timer.skill.shortcutKey && (
                  <span className="text-zinc-400 text-[10px]">
                    [{timer.skill.shortcutKey}]
                  </span>
                )}
              </div>
              <span
                className={`font-mono font-bold ${
                  timer.isWarning ? "text-white" : "text-white"
                }`}
              >
                {formatTime(timer.remainingTime)}
              </span>
            </div>
          </div>
        ))}
      </div>
      {timers.length === 0 && (
        <div className="flex items-center justify-center h-full text-zinc-500 text-sm">
          스킬을 선택해주세요
        </div>
      )}
    </div>
  );
}
