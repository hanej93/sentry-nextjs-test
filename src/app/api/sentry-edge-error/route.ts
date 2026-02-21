// src/app/api/sentry-edge-error/route.ts
// Edge Runtime에서 에러 발생 테스트

import * as Sentry from "@sentry/nextjs";
import { NextRequest, NextResponse } from "next/server";

// Edge Runtime으로 명시적 지정
export const runtime = "edge";

export async function GET(request: NextRequest) {
  try {
    throw new Error("[Edge 에러 테스트] Vercel Edge Runtime에서 발생한 에러");
  } catch (error) {
    const eventId = Sentry.captureException(error, {
      tags: { runtime: "edge", source: "edge-api-route" },
      extra: { requestUrl: request.url },
    });

    return NextResponse.json(
      {
        success: false,
        message: "Edge Runtime 에러가 Sentry로 전송되었습니다",
        sentryEventId: eventId,
        runtime: "edge",
      },
      { status: 500 }
    );
  }
}
