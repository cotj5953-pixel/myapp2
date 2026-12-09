"use client";

import { useEffect, useState } from "react";

// 텍스트를 클립보드에 복사하고 2초 동안 알림을 보여주는 버튼
async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // 클립보드 API를 못 쓰는 환경용 예비 방법
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      ta.remove();
      return ok;
    } catch {
      return false;
    }
  }
}

export default function CopyButton({ text, label }: { text: string; label: string }) {
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(null), 2000);
    return () => clearTimeout(timer);
  }, [message]);

  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        onClick={async () => setMessage((await copyText(text)) ? "복사했습니다" : "복사하지 못했습니다")}
        className="rounded bg-brand px-4 py-2 text-sm text-white hover:opacity-90"
      >
        {label}
      </button>
      <span role="status" className="text-sm text-gray-600">
        {message}
      </span>
    </div>
  );
}
