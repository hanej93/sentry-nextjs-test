// src/components/sections/FeedbackSection.tsx
// 사용자 피드백 테스트: showReportDialog, captureFeedback, feedbackIntegration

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

export default function FeedbackSection() {
  const [result, setResult] = useState<TestResult | null>(null);

  // showReportDialog: 에러와 연결된 사용자 보고 폼
  const handleShowReportDialog = () => {
    const eventId = Sentry.captureException(
      new Error("[피드백 테스트] showReportDialog 트리거를 위한 에러")
    );

    Sentry.showReportDialog({
      eventId,
      title: "문제가 발생했나요?",
      subtitle: "무슨 일이 일어났는지 알려주세요",
      subtitle2: "팀이 최대한 빨리 수정하겠습니다",
      labelName: "이름",
      labelEmail: "이메일",
      labelComments: "어떤 일이 발생했나요?",
      labelClose: "닫기",
      labelSubmit: "전송",
      successMessage: "피드백이 전송되었습니다. 감사합니다!",
    });

    setResult(
      makeResult("info", "Report Dialog 열림 - 폼을 작성하고 전송하면 Sentry > User Feedback에서 확인 가능", {
        sentryEventId: eventId,
      })
    );
  };

  // captureFeedback: 프로그래매틱 피드백 전송 (UI 없이 직접 전송)
  const handleCaptureFeedback = () => {
    const eventId = Sentry.captureMessage("[피드백] 사용자가 피드백 버튼을 클릭함", "info");

    Sentry.captureFeedback({
      message: "이것은 테스트 피드백입니다. 대시보드의 captureFeedback 버튼을 통해 전송된 수동 피드백입니다.",
      name: "테스트 사용자",
      email: "test@example.com",
      source: "api",
      associatedEventId: eventId,
    });

    setResult(
      makeResult("success", "captureFeedback 프로그래매틱 전송 완료 - Sentry > User Feedback에서 확인", {
        sentryEventId: eventId,
        details: {
          name: "테스트 사용자",
          email: "test@example.com",
          message: "이것은 테스트 피드백입니다...",
        },
      })
    );
  };

  // feedbackIntegration: 내장 위젯 다이얼로그 열기
  const handleFeedbackWidget = () => {
    const client = Sentry.getClient();
    const feedback = client?.getIntegrationByName("Feedback") as {
      openDialog?: () => void;
    } | null;

    if (!feedback?.openDialog) {
      setResult(
        makeResult(
          "error",
          "Feedback 통합 없음 - instrumentation-client.ts에 feedbackIntegration() 추가 및 DSN 설정 필요"
        )
      );
      return;
    }

    feedback.openDialog();
    setResult(makeResult("info", "Feedback 위젯 다이얼로그 열림 (feedbackIntegration autoInject: false 모드)"));
  };

  return (
    <SectionCard
      title="피드백 위젯"
      description="사용자가 직접 버그·불편함을 제보하는 피드백 폼"
      icon="💬"
    >
      <div className="bg-gray-800/60 border border-gray-700/50 rounded-lg px-3 py-2.5 text-xs space-y-1">
        <p className="text-gray-300">
          <span className="text-yellow-400 font-medium">💡 이 기능은?</span>{" "}
          사용자가 직접 버그나 불편함을 제보할 수 있는 폼을 제공합니다. 에러와 연결하거나, 코드에서 직접 피드백을 전송하거나, 사이트에 떠있는 위젯을 통해 수집할 수 있습니다.
        </p>
        <p className="text-gray-500">
          <span className="text-blue-400">📍 확인 위치:</span>{" "}
          Sentry &gt; User Feedback 탭
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <TestButton
          label="Report Dialog 열기"
          description="에러와 연결된 피드백 폼 — 사용자가 직접 상황을 설명할 수 있음"
          onClick={handleShowReportDialog}
          variant="blue"
        />
        <TestButton
          label="수동 피드백 전송"
          description="UI 없이 코드로 피드백 직접 전송 — 자동화된 제보에 유용"
          onClick={handleCaptureFeedback}
          variant="green"
        />
        <TestButton
          label="Feedback 위젯 열기"
          description="사이트에 내장된 피드백 위젯 열기 (한국어 폼)"
          onClick={handleFeedbackWidget}
          variant="purple"
        />
      </div>

      <ResultDisplay result={result} />
    </SectionCard>
  );
}
