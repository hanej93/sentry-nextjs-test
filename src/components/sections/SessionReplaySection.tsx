// src/components/sections/SessionReplaySection.tsx
// 세션 리플레이 상태 확인 및 제어 테스트

"use client";

import { useState, useEffect } from "react";
import * as Sentry from "@sentry/nextjs";
import TestButton from "@/components/ui/TestButton";
import ResultDisplay, { TestResult } from "@/components/ui/ResultDisplay";
import SectionCard from "@/components/ui/SectionCard";

function makeResult(
  status: TestResult["status"],
  message: string,
  extra?: Partial<TestResult>
): TestResult {
  return { status, message, timestamp: new Date().toLocaleTimeString("ko-KR"), ...extra };
}

export default function SessionReplaySection() {
  const [result, setResult] = useState<TestResult | null>(null);
  const [replayStatus, setReplayStatus] = useState<string>("확인 중...");

  // 컴포넌트 마운트 시 리플레이 통합 상태 확인
  useEffect(() => {
    const client = Sentry.getClient();
    const replay = client?.getIntegrationByName("Replay");
    setReplayStatus(
      replay
        ? "replayIntegration 활성화됨"
        : "비활성화 (DSN 미설정 또는 샘플링 미충족)"
    );
  }, []);

  // 리플레이 상태 상세 확인
  const handleCheckReplayStatus = () => {
    const client = Sentry.getClient();

    if (!client) {
      setResult(makeResult("error", "Sentry 클라이언트 미초기화 - NEXT_PUBLIC_SENTRY_DSN 설정 확인"));
      return;
    }

    const replay = client.getIntegrationByName("Replay") as {
      getReplayId?: () => string | undefined;
    } | null;
    const replayId = replay?.getReplayId?.();
    const options = client.getOptions();

    setResult(
      makeResult("info", replay ? "Session Replay 통합 활성화됨" : "Session Replay 통합 없음", {
        details: {
          clientInitialized: true,
          replayIntegration: !!replay,
          replayId: replayId ?? "세션 미시작 또는 샘플링 제외됨",
          replaysSessionSampleRate: (options as { replaysSessionSampleRate?: number }).replaysSessionSampleRate ?? "미설정",
          replaysOnErrorSampleRate: (options as { replaysOnErrorSampleRate?: number }).replaysOnErrorSampleRate ?? "미설정",
          hint: "replaysSessionSampleRate: 0.1 (10% 확률로 세션 시작)",
        },
      })
    );
  };

  // 에러 발생으로 리플레이 강제 트리거 (replaysOnErrorSampleRate: 1.0)
  const handleTriggerErrorReplay = () => {
    const eventId = Sentry.captureException(
      new Error("[Session Replay 테스트] 에러 발생 시 replaysOnErrorSampleRate: 1.0 적용")
    );
    setResult(
      makeResult(
        "success",
        "에러 발생 → Session Replay 강제 시작 시도 (replaysOnErrorSampleRate: 1.0)",
        {
          sentryEventId: eventId,
          details: { hint: "Sentry 대시보드 > Replays 탭 또는 해당 이슈 > Replay 탭 확인" },
        }
      )
    );
  };

  // 리플레이 버퍼 즉시 플러시 (데이터 즉시 전송)
  const handleFlushReplay = async () => {
    const client = Sentry.getClient();
    const replay = client?.getIntegrationByName("Replay") as {
      flush?: () => Promise<void>;
    } | null;

    if (!replay?.flush) {
      setResult(
        makeResult(
          "error",
          "Replay flush 불가 - 세션이 시작된 상태에서만 가능 (에러 트리거 버튼으로 세션 시작 후 시도)"
        )
      );
      return;
    }

    try {
      await replay.flush();
      setResult(makeResult("success", "Session Replay 버퍼 즉시 플러시 완료 - Sentry로 전송됨"));
    } catch (error) {
      setResult(makeResult("error", `Replay flush 실패: ${String(error)}`));
    }
  };

  return (
    <SectionCard
      title="세션 리플레이"
      description="에러 발생 전후 사용자 화면을 영상처럼 녹화·재생"
      icon="🎬"
    >
      <div className="bg-gray-800/60 border border-gray-700/50 rounded-lg px-3 py-2.5 text-xs space-y-1">
        <p className="text-gray-300">
          <span className="text-yellow-400 font-medium">💡 이 기능은?</span>{" "}
          에러 발생 전후 사용자의 화면을 영상처럼 녹화해 재생합니다. '어떤 버튼을 눌렀을 때 에러가 났는지' 눈으로 직접 볼 수 있어 재현 어려운 버그 디버깅에 유용합니다.
        </p>
        <p className="text-gray-500">
          <span className="text-blue-400">📍 확인 위치:</span>{" "}
          Sentry &gt; Replays 탭
        </p>
      </div>

      {/* 현재 리플레이 상태 표시 */}
      <div className="flex items-center gap-2 text-xs">
        <span className="text-gray-500">리플레이 통합:</span>
        <span className="text-blue-400 font-mono">{replayStatus}</span>
      </div>

      <div className="flex flex-wrap gap-2">
        <TestButton
          label="리플레이 상태 확인"
          description="Replay 활성화 여부와 현재 세션 ID 확인"
          onClick={handleCheckReplayStatus}
          variant="blue"
        />
        <TestButton
          label="에러로 리플레이 트리거"
          description="에러 발생 시 녹화 시작 — 에러 전후 화면이 Sentry에 저장됨"
          onClick={handleTriggerErrorReplay}
          variant="orange"
        />
        <TestButton
          label="세션 즉시 플러시"
          description="녹화 버퍼를 즉시 Sentry로 전송 (세션 시작 후 사용)"
          onClick={handleFlushReplay}
          variant="purple"
        />
      </div>

      <ResultDisplay result={result} />
    </SectionCard>
  );
}
