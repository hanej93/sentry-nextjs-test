// src/components/sections/ServerSideSection.tsx
// 서버사이드 에러 테스트: API Route, Edge Runtime, 서버 captureMessage

"use client";

import { useState } from "react";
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

export default function ServerSideSection() {
  const [result, setResult] = useState<TestResult | null>(null);

  // 기본 서버 에러 (Node.js API Route)
  const handleServerError = async () => {
    const response = await fetch("/api/sentry-test-error?type=basic");
    const data = await response.json();
    setResult(makeResult("success", data.message, { sentryEventId: data.sentryEventId }));
  };

  // 비동기 서버 에러
  const handleAsyncServerError = async () => {
    const response = await fetch("/api/sentry-test-error?type=async");
    const data = await response.json();
    setResult(makeResult("success", data.message, { sentryEventId: data.sentryEventId }));
  };

  // 커스텀 에러 객체 (name + statusCode + context 포함)
  const handleCustomServerError = async () => {
    const response = await fetch("/api/sentry-test-error?type=custom");
    const data = await response.json();
    setResult(
      makeResult("success", data.message, {
        sentryEventId: data.sentryEventId,
        details: { errorType: data.errorType },
      })
    );
  };

  // Edge Runtime 에러
  const handleEdgeError = async () => {
    const response = await fetch("/api/sentry-edge-error");
    const data = await response.json();
    setResult(
      makeResult("success", data.message, {
        sentryEventId: data.sentryEventId,
        details: { runtime: data.runtime },
      })
    );
  };

  // 서버에서 captureMessage 전송
  const handleServerCapture = async () => {
    const response = await fetch("/api/sentry-capture", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "captureMessage",
        payload: {
          message: "[서버사이드] 서버에서 직접 전송하는 captureMessage",
          level: "warning",
          tags: { source: "server-side-test" },
        },
      }),
    });
    const data = await response.json();
    setResult(
      makeResult("success", "서버사이드 captureMessage 전송 완료", {
        sentryEventId: data.sentryEventId,
      })
    );
  };

  return (
    <SectionCard
      title="서버사이드 에러"
      description="브라우저가 아닌 서버·Edge에서 발생한 에러 추적"
      icon="🖥️"
    >
      <div className="bg-gray-800/60 border border-gray-700/50 rounded-lg px-3 py-2.5 text-xs space-y-1">
        <p className="text-gray-300">
          <span className="text-yellow-400 font-medium">💡 이 기능은?</span>{" "}
          브라우저가 아닌 서버(Node.js)와 Edge Runtime에서 발생한 에러를 추적합니다. API 엔드포인트·서버 컴포넌트에서 터진 에러도 Sentry에서 확인할 수 있습니다.
        </p>
        <p className="text-gray-500">
          <span className="text-blue-400">📍 확인 위치:</span>{" "}
          Sentry &gt; Issues 탭 (runtime: node / edge 태그로 필터링)
        </p>
      </div>

      {/* API Route 에러 그룹 */}
      <div>
        <p className="text-xs text-gray-500 mb-2 uppercase tracking-wider font-mono">
          API Route 에러 (Node.js)
        </p>
        <div className="flex flex-wrap gap-2">
          <TestButton
            label="서버 에러 (기본)"
            description="서버 API에서 기본 에러 발생 — Sentry가 서버 에러로 기록"
            onClick={handleServerError}
            variant="red"
          />
          <TestButton
            label="비동기 서버 에러"
            description="서버에서 비동기 처리 중 발생한 에러 추적"
            onClick={handleAsyncServerError}
            variant="orange"
          />
          <TestButton
            label="커스텀 에러 객체"
            description="에러 이름·상태코드·부가 정보를 포함한 서버 에러"
            onClick={handleCustomServerError}
            variant="red"
          />
        </div>
      </div>

      {/* Edge Runtime 에러 그룹 */}
      <div>
        <p className="text-xs text-gray-500 mb-2 uppercase tracking-wider font-mono">
          Edge Runtime
        </p>
        <div className="flex flex-wrap gap-2">
          <TestButton
            label="Edge Runtime 에러"
            description="CDN 엣지 서버에서 실행되는 코드의 에러 — Node.js와 별도로 추적"
            onClick={handleEdgeError}
            variant="orange"
          />
        </div>
      </div>

      {/* 서버 captureMessage 그룹 */}
      <div>
        <p className="text-xs text-gray-500 mb-2 uppercase tracking-wider font-mono">
          서버 captureMessage
        </p>
        <div className="flex flex-wrap gap-2">
          <TestButton
            label="서버 captureMessage"
            description="서버에서 직접 Sentry로 메시지 전송 — 에러 없이도 기록 가능"
            onClick={handleServerCapture}
            variant="blue"
          />
        </div>
      </div>

      <ResultDisplay result={result} />
    </SectionCard>
  );
}
