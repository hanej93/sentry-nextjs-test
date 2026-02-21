// src/components/SentryStatusBar.tsx
// 상단 Sentry 연결 상태 표시 바: DSN, Client, Replay, Tracing, 환경 이름 표시

"use client";

import { useEffect, useState } from "react";
import * as Sentry from "@sentry/nextjs";

interface SentryStatus {
  dsnConfigured: boolean;
  clientInitialized: boolean;
  replayEnabled: boolean;
  tracingEnabled: boolean;
  environment: string;
  maskedDsn: string | null;
}

function StatusBadge({ label, active }: { label: string; active: boolean }) {
  return (
    <div
      className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium
        ${
          active
            ? "bg-green-900/50 text-green-400 border border-green-700"
            : "bg-red-900/50 text-red-400 border border-red-700"
        }`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${active ? "bg-green-400" : "bg-red-400"}`} />
      {label}: {active ? "ON" : "OFF"}
    </div>
  );
}

export default function SentryStatusBar() {
  const [status, setStatus] = useState<SentryStatus>({
    dsnConfigured: false,
    clientInitialized: false,
    replayEnabled: false,
    tracingEnabled: false,
    environment: "unknown",
    maskedDsn: null,
  });

  useEffect(() => {
    const client = Sentry.getClient();
    const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN ?? null;

    // DSN 마스킹: 앞 20자 + ... + 뒤 10자
    const maskedDsn = dsn ? `${dsn.slice(0, 20)}...${dsn.slice(-10)}` : null;

    const options = client?.getOptions() as
      | { environment?: string; tracesSampleRate?: number }
      | undefined;

    setStatus({
      dsnConfigured: !!dsn,
      clientInitialized: !!client,
      replayEnabled: !!client?.getIntegrationByName("Replay"),
      tracingEnabled: !!(options?.tracesSampleRate),
      environment:
        options?.environment ?? process.env.NEXT_PUBLIC_SENTRY_ENVIRONMENT ?? "development",
      maskedDsn,
    });
  }, []);

  return (
    <div className="bg-gray-900 border-b border-gray-800 px-6 py-3">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-gray-500 uppercase tracking-wider mr-1">Sentry 상태:</span>

          <StatusBadge label="DSN" active={status.dsnConfigured} />
          <StatusBadge label="Client" active={status.clientInitialized} />
          <StatusBadge label="Replay" active={status.replayEnabled} />
          <StatusBadge label="Tracing" active={status.tracingEnabled} />

          {/* 환경 이름 */}
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-blue-900/50 text-blue-400 border border-blue-700">
            ENV: {status.environment}
          </div>

          {/* 마스킹된 DSN 표시 */}
          {status.maskedDsn && (
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-mono text-gray-400 bg-gray-800 border border-gray-700">
              {status.maskedDsn}
            </div>
          )}

          {/* DSN 미설정 경고 */}
          {!status.dsnConfigured && (
            <span className="text-xs text-yellow-500">
              .env.local에 NEXT_PUBLIC_SENTRY_DSN을 설정하세요
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
