"use client";

// 관심 회사 저장 (브라우저 localStorage). 회사명으로 저장합니다.
// 저장소를 쓸 수 없는 환경(사생활 보호 모드 등)에서도 앱이 멈추지 않도록 try/catch로 감쌉니다.
import { useCallback, useMemo, useSyncExternalStore } from "react";

const STORAGE_KEY = "contractor-dashboard:favorites";
const CHANGE_EVENT = "contractor-dashboard:favorites-change";

function readRaw(): string {
  try {
    return window.localStorage.getItem(STORAGE_KEY) ?? "[]";
  } catch {
    return "[]";
  }
}

function parse(raw: string): string[] {
  try {
    const value: unknown = JSON.parse(raw);
    return Array.isArray(value) ? value.filter((v): v is string => typeof v === "string") : [];
  } catch {
    return [];
  }
}

function write(names: string[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(names));
  } catch {
    // 저장 실패 시 조용히 넘어감 (화면 동작은 유지)
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

function subscribe(onChange: () => void): () => void {
  window.addEventListener("storage", onChange); // 다른 탭에서 바뀐 경우
  window.addEventListener(CHANGE_EVENT, onChange); // 같은 탭에서 바뀐 경우
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

export function useFavorites() {
  // 서버에서 그릴 때는 빈 목록, 브라우저에서는 저장된 목록
  const raw = useSyncExternalStore(subscribe, readRaw, () => "[]");
  const favorites = useMemo(() => new Set(parse(raw)), [raw]);

  const toggle = useCallback((name: string) => {
    const current = parse(readRaw());
    write(current.includes(name) ? current.filter((n) => n !== name) : [...current, name]);
  }, []);

  return { favorites, toggle };
}
