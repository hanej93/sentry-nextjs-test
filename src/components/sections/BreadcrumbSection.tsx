// src/components/sections/BreadcrumbSection.tsx
// 브레드크럼 테스트: addBreadcrumb 수동 추가, 다중 타입, 자동 캡처 확인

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

export default function BreadcrumbSection() {
  const [result, setResult] = useState<TestResult | null>(null);
  const [breadcrumbCount, setBreadcrumbCount] = useState(0);

  // 수동 브레드크럼 추가 (category: user-action)
  const handleAddBreadcrumb = () => {
    const count = breadcrumbCount + 1;
    setBreadcrumbCount(count);

    Sentry.addBreadcrumb({
      category: "user-action",
      message: `[수동 브레드크럼 #${count}] 사용자가 버튼을 클릭함`,
      level: "info",
      data: {
        buttonId: "add-breadcrumb",
        clickCount: count,
        timestamp: new Date().toISOString(),
        page: "sentry-dashboard",
      },
    });

    setResult(makeResult("success", `수동 브레드크럼 #${count} 추가됨 - 다음 이벤트에 포함됩니다`));
  };

  // 다양한 타입의 브레드크럼 한 번에 추가
  const handleAddMultipleBreadcrumbs = () => {
    // navigation: 페이지 이동
    Sentry.addBreadcrumb({
      category: "navigation",
      message: "사용자가 /dashboard로 이동",
      level: "info",
      type: "navigation",
      data: { from: "/home", to: "/dashboard" },
    });

    // http: API 요청
    Sentry.addBreadcrumb({
      category: "http",
      message: "API 호출: GET /api/users",
      level: "info",
      type: "http",
      data: { url: "/api/users", method: "GET", status_code: 200 },
    });

    // error: 검증 오류
    Sentry.addBreadcrumb({
      category: "validation",
      message: "검증 오류: 이메일 형식 불일치",
      level: "warning",
      type: "error",
      data: { field: "email", value: "invalid-email" },
    });

    // ui: 사용자 인터랙션
    Sentry.addBreadcrumb({
      category: "ui",
      message: "모달 열기 버튼 클릭",
      level: "info",
      type: "user",
      data: { element: "button", action: "click", target: "modal-open" },
    });

    setResult(makeResult("success", "4가지 타입 브레드크럼 추가 완료 (navigation, http, validation, ui)"));
  };

  // 자동 캡처 확인: console.log/warn은 브레드크럼으로 자동 수집됨
  const handleVerifyBreadcrumbs = () => {
    console.log("[자동 브레드크럼] 이 console.log가 info 레벨 브레드크럼으로 자동 수집됩니다");
    console.warn("[자동 브레드크럼] 이 console.warn은 warning 레벨로 수집됩니다");

    const eventId = Sentry.captureMessage(
      "[브레드크럼 확인] 현재까지 쌓인 브레드크럼 확인용 이벤트",
      { level: "info" }
    );

    setResult(
      makeResult("success", "브레드크럼 확인 이벤트 전송 완료 - Sentry 이슈 > Breadcrumbs 탭에서 확인", {
        sentryEventId: eventId,
        details: { hint: "이슈 상세 페이지 > Breadcrumbs 탭에서 타임라인 순서대로 확인 가능" },
      })
    );
  };

  return (
    <SectionCard
      title="브레드크럼"
      description="에러 직전까지 사용자가 무엇을 했는지 순서대로 기록하는 발자국"
      icon="🍞"
    >
      <div className="bg-gray-800/60 border border-gray-700/50 rounded-lg px-3 py-2.5 text-xs space-y-1">
        <p className="text-gray-300">
          <span className="text-yellow-400 font-medium">💡 이 기능은?</span>{" "}
          에러 발생 직전까지 사용자가 무엇을 했는지 순서대로 기록합니다. '버튼 클릭 → API 호출 → 에러 발생'처럼 발자국을 남겨 에러 원인 추적을 돕습니다. 클릭·콘솔·HTTP 요청은 Sentry가 자동으로 기록합니다.
        </p>
        <p className="text-gray-500">
          <span className="text-blue-400">📍 확인 위치:</span>{" "}
          Sentry &gt; 이슈 상세 &gt; Breadcrumbs 탭 (시간 순서대로 표시)
        </p>
      </div>

      {/* 추가된 브레드크럼 카운터 */}
      <div className="text-xs text-gray-500">
        수동 추가된 브레드크럼:{" "}
        <span className="text-yellow-400 font-mono">{breadcrumbCount}</span>개
      </div>

      <div className="flex flex-wrap gap-2">
        <TestButton
          label="수동 브레드크럼 추가"
          description="사용자의 클릭 행동을 직접 기록 — 누를 때마다 발자국 1개 추가"
          onClick={handleAddBreadcrumb}
          variant="blue"
        />
        <TestButton
          label="다중 타입 브레드크럼"
          description="페이지 이동·API 호출·검증 오류·UI 클릭 4가지 타입 한 번에 기록"
          onClick={handleAddMultipleBreadcrumbs}
          variant="purple"
        />
        <TestButton
          label="브레드크럼 확인 이벤트"
          description="콘솔 로그 자동 수집 확인 — 이벤트 전송 후 Breadcrumbs 탭에서 타임라인 확인"
          onClick={handleVerifyBreadcrumbs}
          variant="green"
        />
      </div>

      <ResultDisplay result={result} />
    </SectionCard>
  );
}
