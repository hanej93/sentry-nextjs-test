// instrumentation.ts
// Next.js 공식 계측(instrumentation) 파일
// 서버(Node.js)와 Edge 런타임을 분기하여 각각의 Sentry 설정을 로드

export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    // Node.js 서버 런타임 (API Routes, Server Components)
    await import("./sentry.server.config");
  }

  if (process.env.NEXT_RUNTIME === "edge") {
    // Vercel Edge 런타임 (Middleware, Edge API Routes)
    await import("./sentry.edge.config");
  }
}

// Server Components와 API Routes에서 발생하는 요청 에러를 Sentry로 자동 전달 (필수)
// @sentry/nextjs v10에서는 captureRequestError를 onRequestError로 export
export { captureRequestError as onRequestError } from "@sentry/nextjs";
