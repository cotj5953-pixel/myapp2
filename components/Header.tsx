"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const MENUS = [
  { href: "/", label: "대시보드" },
  { href: "/about", label: "자료 안내" },
];

export default function Header() {
  const pathname = usePathname();
  // 회사 상세 화면은 대시보드 메뉴에 속한 것으로 표시
  const isActive = (href: string) =>
    href === "/" ? pathname === "/" || pathname.startsWith("/company") : pathname.startsWith(href);

  return (
    <header className="border-b border-gray-200 bg-white">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4">
        <Link href="/" className="text-base font-bold text-brand sm:text-lg">
          시공사 시공능력·신용등급
        </Link>
        <nav className="flex gap-1">
          {MENUS.map((m) => (
            <Link
              key={m.href}
              href={m.href}
              className={`rounded px-3 py-1.5 text-sm font-medium ${
                isActive(m.href) ? "bg-brand-light text-brand" : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              {m.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
