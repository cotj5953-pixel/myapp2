"use client";

import { useFavorites } from "@/lib/favorites";

// ☆(관심 아님) / ★(관심 회사) 토글 버튼
export default function FavoriteButton({ name, size = "sm" }: { name: string; size?: "sm" | "lg" }) {
  const { favorites, toggle } = useFavorites();
  const on = favorites.has(name);
  return (
    <button
      type="button"
      onClick={() => toggle(name)}
      aria-pressed={on}
      aria-label={on ? `${name} 관심 회사에서 빼기` : `${name} 관심 회사로 추가`}
      title={on ? "관심 회사에서 빼기" : "관심 회사로 추가"}
      className={`leading-none ${size === "lg" ? "text-2xl" : "text-base"} ${
        on ? "text-amber-500" : "text-gray-400 hover:text-gray-600"
      }`}
    >
      {on ? "★" : "☆"}
    </button>
  );
}
