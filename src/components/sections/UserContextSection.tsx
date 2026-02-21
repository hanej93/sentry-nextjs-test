// src/components/sections/UserContextSection.tsx
// 사용자 컨텍스트 테스트: setUser, setTag, setContext, clearUser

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

export default function UserContextSection() {
  const [result, setResult] = useState<TestResult | null>(null);
  const [currentUser, setCurrentUser] = useState<string | null>(null);

  // setUser: 사용자 정보 설정 (이후 모든 이벤트에 포함됨)
  const handleSetUser = () => {
    const user = {
      id: "user-12345",
      username: "홍길동_testuser",
      email: "test@example.com",
      ip_address: "{{auto}}", // Sentry가 자동으로 IP 감지
    };
    Sentry.setUser(user);
    setCurrentUser(user.username);
    setResult(
      makeResult("success", "사용자 컨텍스트 설정 완료 - 이후 모든 이벤트에 사용자 정보 포함됨", {
        details: user,
      })
    );
  };

  // setTag: 커스텀 태그 추가 (이슈 필터링/검색에 활용)
  const handleSetTag = () => {
    Sentry.setTag("feature_flag", "new-dashboard-v2");
    Sentry.setTag("ab_test_group", "B");
    Sentry.setTag("subscription_tier", "premium");
    setResult(
      makeResult("success", "태그 설정 완료 - 이후 이벤트의 Tags에 포함됨", {
        details: {
          feature_flag: "new-dashboard-v2",
          ab_test_group: "B",
          subscription_tier: "premium",
        },
      })
    );
  };

  // setContext: 추가 컨텍스트 데이터 설정 (구조화된 정보)
  const handleSetContext = () => {
    Sentry.setContext("app_state", {
      currentPage: "sentry-dashboard",
      lastAction: "button-click",
      sessionDuration: "00:05:30",
      featureFlags: ["flag-a", "flag-b"],
    });
    Sentry.setContext("device_info", {
      screen: `${window.screen.width}x${window.screen.height}`,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      language: navigator.language,
      cookiesEnabled: navigator.cookieEnabled,
    });
    setResult(
      makeResult("success", "컨텍스트 설정 완료 - app_state, device_info 컨텍스트 추가됨", {
        details: { contexts: ["app_state (페이지/액션/피처플래그)", "device_info (화면/타임존/언어)"] },
      })
    );
  };

  // clearUser: 사용자 정보 초기화
  const handleClearUser = () => {
    Sentry.setUser(null);
    setCurrentUser(null);
    setResult(makeResult("info", "사용자 컨텍스트 초기화 완료 - 익명 사용자로 전환"));
  };

  // 현재 컨텍스트로 이벤트 전송 (설정한 user/tag/context 포함 여부 확인)
  const handleVerifyContext = () => {
    const eventId = Sentry.captureMessage(
      "[컨텍스트 확인] 현재 설정된 컨텍스트로 이벤트 전송",
      { level: "info", tags: { testType: "context-verify" } }
    );
    setResult(
      makeResult("success", "컨텍스트 확인 이벤트 전송 완료 - Sentry에서 User/Tags/Contexts 탭 확인", {
        sentryEventId: eventId,
      })
    );
  };

  return (
    <SectionCard
      title="사용자 컨텍스트"
      description="'누가 이 에러를 겪었는지' 알 수 있게 해주는 사용자 정보 설정"
      icon="👤"
    >
      <div className="bg-gray-800/60 border border-gray-700/50 rounded-lg px-3 py-2.5 text-xs space-y-1">
        <p className="text-gray-300">
          <span className="text-yellow-400 font-medium">💡 이 기능은?</span>{" "}
          setUser로 사용자 정보를 설정해두면 이후 발생하는 모든 에러에 자동으로 첨부됩니다. '어떤 유저가 어떤 환경에서 겪었는지' 파악할 수 있어 디버깅이 훨씬 쉬워집니다.
        </p>
        <p className="text-gray-500">
          <span className="text-blue-400">📍 확인 위치:</span>{" "}
          Sentry &gt; 이슈 상세 &gt; User / Tags / Contexts 탭
        </p>
      </div>

      {/* 현재 사용자 상태 표시 */}
      <div className="flex items-center gap-2 text-xs">
        <span className="text-gray-500">현재 사용자:</span>
        <span className={currentUser ? "text-green-400 font-mono" : "text-gray-600"}>
          {currentUser ?? "익명 (미설정)"}
        </span>
      </div>

      <div className="flex flex-wrap gap-2">
        <TestButton
          label="setUser 설정"
          description="유저 이름·이메일·ID를 설정 — 이후 에러에 자동 첨부"
          onClick={handleSetUser}
          variant="green"
        />
        <TestButton
          label="setTag 추가"
          description="이슈를 분류·필터링하는 키-값 태그 붙이기"
          onClick={handleSetTag}
          variant="blue"
        />
        <TestButton
          label="setContext 추가"
          description="앱 상태·화면 크기 등 구조화된 부가 정보 기록"
          onClick={handleSetContext}
          variant="purple"
        />
        <TestButton
          label="clearUser 초기화"
          description="로그아웃 시 사용자 정보 제거 — 이후 이벤트는 익명 처리"
          onClick={handleClearUser}
          variant="gray"
        />
        <TestButton
          label="컨텍스트 확인 이벤트"
          description="지금까지 설정한 컨텍스트가 이벤트에 잘 붙었는지 확인"
          onClick={handleVerifyContext}
          variant="blue"
        />
      </div>

      <ResultDisplay result={result} />
    </SectionCard>
  );
}
