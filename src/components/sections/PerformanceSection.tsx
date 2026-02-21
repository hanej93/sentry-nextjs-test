// src/components/sections/PerformanceSection.tsx
// 성능 모니터링 테스트: startSpan, 느린 작업 시뮬레이션, Web Vitals

"use client";

import { useState } from "react";
import * as Sentry from "@sentry/nextjs";
import TestButton from "@/components/ui/TestButton";
import ResultDisplay, { TestResult } from "@/components/ui/ResultDisplay";
import SectionCard from "@/components/ui/SectionCard";

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function makeResult(
  status: TestResult["status"],
  message: string,
  extra?: Partial<TestResult>
): TestResult {
  return { status, message, timestamp: new Date().toLocaleTimeString("ko-KR"), ...extra };
}

export default function PerformanceSection() {
  const [result, setResult] = useState<TestResult | null>(null);

  // startSpan: 중첩 스팬 생성 (DB 쿼리 시뮬레이션)
  const handleStartSpan = async () => {
    const startTime = performance.now();

    await Sentry.startSpan(
      {
        name: "custom-database-query",
        op: "db.query",
        attributes: {
          "db.system": "postgresql",
          "db.name": "test_db",
          "db.statement": "SELECT * FROM users WHERE active = true",
        },
      },
      async (span) => {
        // 가상 DB 쿼리 (300ms)
        await sleep(300);

        // 중첩 스팬: 쿼리 결과 처리
        await Sentry.startSpan({ name: "process-query-results", op: "function" }, async () => {
          await sleep(150);
        });

        span.addEvent("query-completed", { rowCount: 42 });
        span.setAttribute("db.rows_affected", 42);
      }
    );

    const duration = Math.round(performance.now() - startTime);
    setResult(
      makeResult("success", `커스텀 스팬 완료 (${duration}ms) - Sentry Performance > Transactions에서 확인`, {
        details: {
          operation: "db.query",
          duration: `${duration}ms`,
          childSpans: 1,
          attributes: "db.system, db.name, db.statement",
        },
      })
    );
  };

  // 느린 작업 시뮬레이션 (500ms)
  const handleSlowOperation = async () => {
    const startTime = performance.now();

    await Sentry.startSpan({ name: "slow-operation-500ms", op: "task" }, async () => {
      await sleep(500);
    });

    const duration = Math.round(performance.now() - startTime);
    setResult(
      makeResult("success", `느린 작업 완료 (${duration}ms) - Performance 탭에서 트레이스 확인`, {
        details: { simulatedDelay: "500ms", actualDuration: `${duration}ms` },
      })
    );
  };

  // 매우 느린 작업 시뮬레이션 (2000ms) - 성능 경고 유발
  const handleVerySlowOperation = async () => {
    const startTime = performance.now();

    await Sentry.startSpan(
      { name: "very-slow-operation-2s", op: "task", attributes: { "task.type": "heavy-computation" } },
      async () => {
        await sleep(2000);
      }
    );

    const duration = Math.round(performance.now() - startTime);
    setResult(
      makeResult("success", `매우 느린 작업 완료 (${duration}ms) - Sentry에서 성능 저하 감지 가능`, {
        details: { simulatedDelay: "2000ms", actualDuration: `${duration}ms` },
      })
    );
  };

  // Web Vitals 정보 수집 및 표시 (Navigation Timing API)
  const handleCheckWebVitals = () => {
    const navigation = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming;

    if (!navigation) {
      setResult(makeResult("error", "Navigation Timing API 정보 없음 - 페이지 새로고침 후 시도"));
      return;
    }

    const vitals = {
      "TTFB (Time to First Byte)": `${Math.round(navigation.responseStart - navigation.startTime)}ms`,
      "DOM Content Loaded": `${Math.round(navigation.domContentLoadedEventEnd - navigation.startTime)}ms`,
      "Load Event": `${Math.round(navigation.loadEventEnd - navigation.startTime)}ms`,
      "DNS Lookup": `${Math.round(navigation.domainLookupEnd - navigation.domainLookupStart)}ms`,
      "Connection": `${Math.round(navigation.connectEnd - navigation.connectStart)}ms`,
      "힌트": "LCP, FID, CLS는 Sentry가 browserTracingIntegration으로 자동 수집",
    };

    setResult(makeResult("info", "Navigation Timing 정보 수집 완료", { details: vitals }));
  };

  return (
    <SectionCard
      title="성능 모니터링"
      description="코드 특정 구간이 얼마나 걸리는지 측정해 느린 부분을 파악"
      icon="⚡"
    >
      <div className="bg-gray-800/60 border border-gray-700/50 rounded-lg px-3 py-2.5 text-xs space-y-1">
        <p className="text-gray-300">
          <span className="text-yellow-400 font-medium">💡 이 기능은?</span>{" "}
          코드의 특정 구간이 얼마나 걸리는지 측정합니다. DB 쿼리·API 호출 등에 구간을 설정하면 어디서 느려지는지 파악할 수 있습니다. Sentry는 이 데이터를 트레이스/스팬 형태로 시각화해줍니다.
        </p>
        <p className="text-gray-500">
          <span className="text-blue-400">📍 확인 위치:</span>{" "}
          Sentry &gt; Performance 탭 &gt; Transactions
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <TestButton
          label="커스텀 스팬 생성"
          description="DB쿼리 + 결과처리 중첩 구간 측정 (~450ms)"
          onClick={handleStartSpan}
          variant="green"
        />
        <TestButton
          label="느린 작업 (500ms)"
          description="0.5초 지연 구간을 Sentry에 기록"
          onClick={handleSlowOperation}
          variant="orange"
        />
        <TestButton
          label="매우 느린 작업 (2s)"
          description="2초 지연 — Sentry에서 성능 이상으로 감지될 수 있음"
          onClick={handleVerySlowOperation}
          variant="red"
        />
        <TestButton
          label="Web Vitals 확인"
          description="페이지 로딩 지표(TTFB, DOM, Load) 측정 및 표시"
          onClick={handleCheckWebVitals}
          variant="blue"
        />
      </div>

      <ResultDisplay result={result} />
    </SectionCard>
  );
}
