// instrumentation-client.ts
// 클라이언트(브라우저) 사이드 Sentry 초기화
// Next.js 15+에서 sentry.client.config.ts 대신 사용하는 공식 진입점

import * as Sentry from "@sentry/nextjs";

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,

  // 트레이스 샘플링: 개발환경 100%, 프로덕션 10%
  tracesSampleRate: process.env.NODE_ENV === "production" ? 0.1 : 1.0,

  // 세션 리플레이: 일반 세션 10%, 에러 발생 세션 100%
  replaysSessionSampleRate: 0.1,
  replaysOnErrorSampleRate: 1.0,

  // 환경 설정
  environment:
    process.env.NEXT_PUBLIC_SENTRY_ENVIRONMENT ?? "development",

  // 디버그 모드 (개발환경에서만 활성화 - 콘솔에 Sentry 로그 출력)
  debug: process.env.NODE_ENV === "development",

  // PII(개인식별정보) 데이터 전송 허용 (setUser의 IP 등)
  sendDefaultPii: true,

  integrations: [
    // 세션 리플레이: 사용자 입력/미디어 마스킹 설정
    Sentry.replayIntegration({
      maskAllText: false,    // 텍스트 마스킹 (프로덕션에서는 true 권장)
      blockAllMedia: false,  // 미디어 차단 비활성화
      maskAllInputs: true,   // 입력 필드 마스킹 (보안상 권장)
    }),

    // 브라우저 성능 추적 (LCP, FID, CLS 등 Web Vitals 자동 수집)
    Sentry.browserTracingIntegration(),

    // 사용자 피드백 위젯 (autoInject: false = 자동 삽입 비활성화, 수동 제어)
    Sentry.feedbackIntegration({
      autoInject: false,
      colorScheme: "system",
    }),

    // 콘솔 로그, DOM 이벤트, Fetch/XHR 요청을 브레드크럼으로 자동 캡처
    Sentry.breadcrumbsIntegration({
      console: true,
      dom: true,
      fetch: true,
      history: true,
      xhr: true,
    }),
  ],
});

// App Router 라우트 전환 성능 추적을 위한 필수 export
export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;
