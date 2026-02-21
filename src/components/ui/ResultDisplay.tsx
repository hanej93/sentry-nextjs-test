// src/components/ui/ResultDisplay.tsx
// 테스트 결과 표시 컴포넌트 (상태, 메시지, Sentry Event ID 링크 포함)

"use client";

export type ResultStatus = "idle" | "success" | "error" | "info";

export interface TestResult {
  status: ResultStatus;
  message: string;
  sentryEventId?: string;
  details?: Record<string, unknown>;
  timestamp?: string;
}

interface ResultDisplayProps {
  result: TestResult | null;
}

const statusConfig = {
  idle: {
    bg: "bg-gray-800",
    border: "border-gray-700",
    icon: "○",
    text: "text-gray-400",
  },
  success: {
    bg: "bg-green-950",
    border: "border-green-800",
    icon: "✓",
    text: "text-green-400",
  },
  error: {
    bg: "bg-red-950",
    border: "border-red-800",
    icon: "✗",
    text: "text-red-400",
  },
  info: {
    bg: "bg-blue-950",
    border: "border-blue-800",
    icon: "ℹ",
    text: "text-blue-400",
  },
};

export default function ResultDisplay({ result }: ResultDisplayProps) {
  if (!result) return null;

  const config = statusConfig[result.status];

  return (
    <div className={`mt-3 p-3 rounded-lg border ${config.bg} ${config.border}`}>
      <div className="flex items-start gap-2">
        <span className={`font-bold mt-0.5 ${config.text}`}>{config.icon}</span>
        <div className="flex-1 min-w-0">
          <p className={`text-sm ${config.text}`}>{result.message}</p>

          {/* Sentry 이벤트 ID */}
          {result.sentryEventId && (
            <div className="mt-2 p-2 bg-black/30 rounded font-mono text-xs">
              <span className="text-gray-500">Sentry Event ID: </span>
              <span className="text-yellow-400">{result.sentryEventId}</span>
            </div>
          )}

          {/* 추가 세부 정보 */}
          {result.details && (
            <pre className="mt-2 text-xs text-gray-400 overflow-auto max-h-32 bg-black/20 p-2 rounded">
              {JSON.stringify(result.details, null, 2)}
            </pre>
          )}

          {/* 실행 시간 */}
          {result.timestamp && (
            <p className="text-xs text-gray-600 mt-1">{result.timestamp}</p>
          )}
        </div>
      </div>
    </div>
  );
}
