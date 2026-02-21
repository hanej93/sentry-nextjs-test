// sentry.server.config.ts
// Node.js 서버 사이드 Sentry 초기화 (API Routes, Server Components)

import * as Sentry from "@sentry/nextjs";

Sentry.init({
  // 서버 전용 DSN이 없으면 클라이언트 공용 DSN 사용
  dsn: process.env.SENTRY_DSN ?? process.env.NEXT_PUBLIC_SENTRY_DSN,

  // 서버 트레이스 샘플링
  tracesSampleRate: process.env.NODE_ENV === "production" ? 0.1 : 1.0,

  environment: process.env.SENTRY_ENVIRONMENT ?? "development",

  // 서버에서는 디버그 로그 비활성화 (서버 로그 노이즈 방지)
  debug: false,

  // PII 데이터 전송 허용
  sendDefaultPii: true,

  // 이벤트 필터링 예시: 특정 에러는 Sentry에 보내지 않음
  beforeSend(event) {
    // 404 에러는 Sentry에 보내지 않음 (노이즈 방지)
    if (event.tags?.statusCode === "404") {
      return null;
    }
    return event;
  },
});
