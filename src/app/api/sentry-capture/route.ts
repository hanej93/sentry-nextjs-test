// src/app/api/sentry-capture/route.ts
// 서버 사이드 captureMessage / captureEvent API

import * as Sentry from "@sentry/nextjs";
import { NextRequest, NextResponse } from "next/server";

interface CapturePayload {
  action: "captureMessage" | "captureEvent";
  payload: {
    message: string;
    level?: "debug" | "info" | "warning" | "error" | "fatal";
    tags?: Record<string, string>;
    extra?: Record<string, unknown>;
    user?: { id?: string; username?: string; email?: string };
  };
}

export async function POST(request: NextRequest) {
  const body: CapturePayload = await request.json();
  const { action, payload } = body;

  let eventId: string | undefined;

  switch (action) {
    case "captureMessage":
      eventId = Sentry.captureMessage(payload.message, {
        level: payload.level ?? "info",
        tags: { source: "server-api", ...payload.tags },
        extra: payload.extra,
      });
      break;

    case "captureEvent":
      eventId = Sentry.captureEvent({
        message: payload.message,
        level: payload.level ?? "info",
        tags: payload.tags ?? {},
        extra: payload.extra ?? {},
        user: payload.user,
        timestamp: Date.now() / 1000,
      });
      break;

    default:
      return NextResponse.json({ error: "알 수 없는 액션" }, { status: 400 });
  }

  return NextResponse.json({
    success: true,
    sentryEventId: eventId,
    action,
  });
}
