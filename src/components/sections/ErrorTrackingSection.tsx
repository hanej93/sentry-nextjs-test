// src/components/sections/ErrorTrackingSection.tsx
// 에러 추적 기능 테스트: captureException, Unhandled Promise, React Error Boundary

"use client";

import { useState } from "react";
import * as Sentry from "@sentry/nextjs";
import TestButton from "@/components/ui/TestButton";
import ResultDisplay, { TestResult } from "@/components/ui/ResultDisplay";
import SectionCard from "@/components/ui/SectionCard";

// React Error Boundary를 위한 에러 유발 컴포넌트
function BrokenComponent({ shouldCrash }: { shouldCrash: boolean }) {
  if (shouldCrash) {
    throw new Error("[React Error Boundary] 컴포넌트 렌더링 중 발생한 에러");
  }
  return null;
}

function makeResult(
  status: TestResult["status"],
  message: string,
  extra?: Partial<TestResult>
): TestResult {
  return { status, message, timestamp: new Date().toLocaleTimeString("ko-KR"), ...extra };
}

export default function ErrorTrackingSection() {
  const [result, setResult] = useState<TestResult | null>(null);
  const [triggerBoundary, setTriggerBoundary] = useState(false);

  // 1. 기본 클라이언트 에러 (try/catch로 포착)
  const handleClientError = () => {
    try {
      throw new Error("[클라이언트 에러] 의도적으로 발생시킨 동기 에러");
    } catch (error) {
      const eventId = Sentry.captureException(error);
      setResult(makeResult("success", "클라이언트 에러가 Sentry로 전송됨", { sentryEventId: eventId }));
    }
  };

  // 2. 처리되지 않은 Promise 에러 (Sentry가 자동 캡처)
  const handleUnhandledPromise = () => {
    Promise.reject(new Error("[Unhandled Promise] 처리되지 않은 비동기 에러"));
    setResult(
      makeResult(
        "info",
        "Unhandled Promise rejection 발생 - Sentry가 자동으로 캡처합니다 (브라우저 콘솔 확인)"
      )
    );
  };

  // 3. React Error Boundary 트리거
  const handleErrorBoundary = () => {
    setTriggerBoundary(true);
    setResult(makeResult("info", "Error Boundary 트리거됨 - error.tsx 컴포넌트가 에러를 처리합니다"));
  };

  return (
    <SectionCard
      title="에러 추적"
      description="앱에서 에러가 터졌을 때 Sentry가 감지·기록하는 핵심 기능"
      icon="🚨"
    >
      <div className="bg-gray-800/60 border border-gray-700/50 rounded-lg px-3 py-2.5 text-xs space-y-1">
        <p className="text-gray-300">
          <span className="text-yellow-400 font-medium">💡 이 기능은?</span>{" "}
          앱에서 에러가 발생하면 Sentry가 자동으로 감지합니다. 어디서·어떻게 터졌는지, 스택 트레이스까지 전부 기록됩니다. 에러를 직접 잡아서 보낼 수도 있고, 잡지 않으면 Sentry가 자동으로 캡처합니다.
        </p>
        <p className="text-gray-500">
          <span className="text-blue-400">📍 확인 위치:</span>{" "}
          Sentry &gt; Issues 탭
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <TestButton
          label="클라이언트 에러"
          description="try/catch로 잡은 에러를 수동으로 Sentry에 전송 (captureException)"
          onClick={handleClientError}
          variant="red"
        />
        <TestButton
          label="Unhandled Promise"
          description="try/catch 없이 실패한 비동기 작업 — Sentry가 자동으로 감지"
          onClick={handleUnhandledPromise}
          variant="orange"
        />
        <TestButton
          label="Error Boundary 트리거"
          description="컴포넌트 렌더링 중 충돌 → 화면 전체가 에러 UI로 교체됨"
          onClick={handleErrorBoundary}
          variant="red"
        />
      </div>

      {/* Error Boundary 트리거용 숨겨진 컴포넌트 */}
      {triggerBoundary && <BrokenComponent shouldCrash={true} />}

      <ResultDisplay result={result} />
    </SectionCard>
  );
}
