// sentry.edge.config.ts
// Vercel Edge Runtime / Middleware용 Sentry 초기화

import * as Sentry from "@sentry/nextjs";

Sentry.init({
  dsn: process.env.SENTRY_DSN ?? process.env.NEXT_PUBLIC_SENTRY_DSN,

  // Edge에서는 낮은 샘플링 (Edge 리소스 제약 고려)
  tracesSampleRate: 0.5,

  environment: process.env.SENTRY_ENVIRONMENT ?? "development",

  debug: false,
});
