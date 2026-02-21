// src/app/error.tsx
// 개별 라우트 세그먼트의 에러 바운더리

"use client";

import * as Sentry from "@sentry/nextjs";
import { useEffect } from "react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    Sentry.captureException(error);
  }, [error]);

  return (
    <div className="flex flex-col items-center justify-center p-12 text-center">
      <div className="bg-red-950 border border-red-800 rounded-xl p-8 max-w-md">
        <h2 className="text-2xl font-bold text-red-400 mb-3">
          페이지 오류 발생
        </h2>
        <p className="text-gray-300 mb-2">{error.message}</p>
        {error.digest && (
          <p className="text-xs text-gray-500 font-mono mb-4">
            Digest: {error.digest}
          </p>
        )}
        <button
          onClick={reset}
          className="px-4 py-2 bg-red-700 hover:bg-red-600 rounded-lg text-sm"
        >
          다시 시도
        </button>
      </div>
    </div>
  );
}
