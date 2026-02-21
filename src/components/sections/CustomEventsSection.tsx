// src/components/sections/CustomEventsSection.tsx
// 커스텀 이벤트 테스트: captureMessage, captureException, captureEvent

"use client";

import { useState } from "react";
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

export default function CustomEventsSection() {
  const [result, setResult] = useState<TestResult | null>(null);

  // captureMessage - info 레벨
  const handleMessageInfo = () => {
    const eventId = Sentry.captureMessage("[테스트] INFO 레벨 커스텀 메시지", {
      level: "info",
      tags: { testType: "captureMessage", level: "info" },
    });
    setResult(makeResult("success", "INFO 메시지 전송 완료", { sentryEventId: eventId }));
  };

  // captureMessage - warning 레벨
  const handleMessageWarning = () => {
    const eventId = Sentry.captureMessage("[테스트] WARNING 레벨 메시지 - 주의 필요", {
      level: "warning",
      tags: { testType: "captureMessage", level: "warning" },
    });
    setResult(makeResult("success", "WARNING 메시지 전송 완료", { sentryEventId: eventId }));
  };

  // captureMessage - error 레벨
  const handleMessageError = () => {
    const eventId = Sentry.captureMessage("[테스트] ERROR 레벨 메시지 - 에러 수준", {
      level: "error",
      tags: { testType: "captureMessage", level: "error" },
    });
    setResult(makeResult("success", "ERROR 메시지 전송 완료", { sentryEventId: eventId }));
  };

  // captureException - 커스텀 에러 + extra/tags
  const handleCaptureException = () => {
    const customError = new Error("[테스트] captureException 커스텀 에러");
    customError.name = "CustomTestError";

    const eventId = Sentry.captureException(customError, {
      level: "error",
      tags: { testType: "captureException", customField: "testValue" },
      extra: {
        userId: "test-user-123",
        action: "button-click",
        component: "CustomEventsSection",
        metadata: { key: "value", count: 42 },
      },
      contexts: {
        testContext: { version: "1.0.0", environment: "test" },
      },
    });

    setResult(
      makeResult("success", "captureException 전송 완료 (name, tags, extra, contexts 포함)", {
        sentryEventId: eventId,
        details: { errorName: "CustomTestError", extra: "userId, action, metadata 포함" },
      })
    );
  };

  // captureEvent - 완전한 커스텀 이벤트 구조
  const handleCaptureEvent = () => {
    const eventId = Sentry.captureEvent({
      message: "[테스트] 완전한 커스텀 이벤트 (captureEvent)",
      level: "warning",
      platform: "javascript",
      tags: {
        testType: "captureEvent",
        source: "dashboard-button",
      },
      extra: {
        additionalInfo: "captureEvent로 생성한 완전 커스텀 이벤트",
        timestamp: new Date().toISOString(),
        payload: { key1: "value1", key2: 123, key3: true },
      },
      user: {
        id: "event-user-001",
        username: "test-user",
        email: "test@example.com",
      },
      // fingerprint: 동일 이슈로 그루핑되도록 지정
      fingerprint: ["custom-event", "dashboard-test"],
    });

    setResult(
      makeResult("success", "captureEvent 전송 완료 (message, tags, extra, user, fingerprint 포함)", {
        sentryEventId: eventId,
        details: { included: ["tags", "extra", "user", "fingerprint"] },
      })
    );
  };

  return (
    <SectionCard
      title="커스텀 이벤트"
      description="에러 없이도 원하는 정보를 Sentry에 기록할 수 있는 3가지 방법"
      icon="📤"
    >
      <div className="bg-gray-800/60 border border-gray-700/50 rounded-lg px-3 py-2.5 text-xs space-y-1">
        <p className="text-gray-300">
          <span className="text-yellow-400 font-medium">💡 이 기능은?</span>{" "}
          에러가 없어도 원하는 정보를 Sentry에 기록할 수 있습니다. 로그처럼 메시지를 보내거나(captureMessage), 에러에 부가 데이터를 붙이거나(captureException), 모든 필드를 직접 지정한 이벤트를 만들 수 있습니다(captureEvent).
        </p>
        <p className="text-gray-500">
          <span className="text-blue-400">📍 확인 위치:</span>{" "}
          Sentry &gt; Issues 탭 (ERROR/WARNING), Discover 탭 (전체 이벤트)
        </p>
      </div>

      {/* captureMessage 그룹 */}
      <div>
        <p className="text-xs text-gray-500 mb-2 uppercase tracking-wider font-mono">
          captureMessage
        </p>
        <div className="flex flex-wrap gap-2">
          <TestButton label="INFO 메시지" description="단순 로그 수준 — 정보 기록용" onClick={handleMessageInfo} variant="blue" />
          <TestButton label="WARNING 메시지" description="주의 상황 — 에러는 아니지만 이상한 것" onClick={handleMessageWarning} variant="orange" />
          <TestButton label="ERROR 메시지" description="에러 수준 메시지 — 에러 객체 없이 전송" onClick={handleMessageError} variant="red" />
        </div>
      </div>

      {/* captureException / captureEvent 그룹 */}
      <div>
        <p className="text-xs text-gray-500 mb-2 uppercase tracking-wider font-mono">
          captureException / captureEvent
        </p>
        <div className="flex flex-wrap gap-2">
          <TestButton
            label="captureException"
            description="에러 + 부가 데이터(태그·유저·컨텍스트) 함께 전송"
            onClick={handleCaptureException}
            variant="red"
          />
          <TestButton
            label="captureEvent"
            description="모든 필드를 직접 지정하는 완전 커스텀 이벤트"
            onClick={handleCaptureEvent}
            variant="purple"
          />
        </div>
      </div>

      <ResultDisplay result={result} />
    </SectionCard>
  );
}
