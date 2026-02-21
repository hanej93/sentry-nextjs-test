// src/app/global-error.tsx
// App Router 전체를 감싸는 최상위 에러 바운더리
// layout.tsx에서 발생하는 에러도 이 컴포넌트에서 처리됨

"use client";

import * as Sentry from "@sentry/nextjs";
import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // 글로벌 에러를 Sentry로 전송
    Sentry.captureException(error);
  }, [error]);

  return (
    <html lang="ko">
      <body className="bg-gray-950 text-white flex items-center justify-center min-h-screen">
        <div className="text-center p-8">
          <h1 className="text-3xl font-bold text-red-500 mb-4">
            치명적 오류 발생
          </h1>
          <p className="text-gray-400 mb-2">{error.message}</p>
          {error.digest && (
            <p className="text-xs text-gray-600 mb-6 font-mono">
              에러 Digest: {error.digest}
            </p>
          )}
          <button
            onClick={reset}
            className="px-6 py-2 bg-red-600 hover:bg-red-700 rounded-lg transition-colors"
          >
            다시 시도
          </button>
        </div>
      </body>
    </html>
  );
}
