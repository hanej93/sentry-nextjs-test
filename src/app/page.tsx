// src/app/page.tsx
// 메인 페이지 (Server Component): SentryDashboard 클라이언트 컴포넌트를 렌더링

import SentryDashboard from "@/components/SentryDashboard";

export default function HomePage() {
  return (
    <main className="min-h-screen">
      <header className="border-b border-gray-800 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">
              Sentry SDK 테스트 대시보드
            </h1>
            <p className="text-gray-400 text-sm mt-1">
              Next.js 15 App Router + @sentry/nextjs
            </p>
          </div>
          <div className="text-xs text-gray-500 text-right">
            <div>Next.js 15 · TypeScript</div>
            <div>Tailwind CSS v4</div>
          </div>
        </div>
      </header>
      <SentryDashboard />
    </main>
  );
}
