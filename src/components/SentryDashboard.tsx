// src/components/SentryDashboard.tsx
// 메인 대시보드 컴포넌트: 모든 Sentry 기능 섹션 조합

"use client";

import SentryStatusBar from "./SentryStatusBar";
import ErrorTrackingSection from "./sections/ErrorTrackingSection";
import CustomEventsSection from "./sections/CustomEventsSection";
import UserContextSection from "./sections/UserContextSection";
import BreadcrumbSection from "./sections/BreadcrumbSection";
import PerformanceSection from "./sections/PerformanceSection";
import ServerSideSection from "./sections/ServerSideSection";
import SessionReplaySection from "./sections/SessionReplaySection";
import FeedbackSection from "./sections/FeedbackSection";

export default function SentryDashboard() {
  return (
    <div>
      {/* Sentry 연결 상태 표시 바 */}
      <SentryStatusBar />

      {/* 대시보드 본문 */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* 사용 안내 */}
        <div className="mb-6 p-4 bg-yellow-950/50 border border-yellow-800/50 rounded-lg text-sm text-yellow-300">
          <strong>사용 방법:</strong> 각 버튼을 클릭하면 해당 Sentry 기능이 실행됩니다.
          결과는 버튼 아래에 표시되며, <strong>Sentry Event ID</strong>를 통해 Sentry 대시보드에서 직접 확인할 수 있습니다.
          DSN이 설정되지 않으면 이벤트가 전송되지 않습니다.
        </div>

        {/* 섹션 그리드: 2열 레이아웃 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <ErrorTrackingSection />
          <CustomEventsSection />
          <UserContextSection />
          <BreadcrumbSection />
          <PerformanceSection />
          <ServerSideSection />
          <SessionReplaySection />
          <FeedbackSection />
        </div>
      </div>
    </div>
  );
}
