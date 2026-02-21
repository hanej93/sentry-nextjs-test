// src/app/api/sentry-test-error/route.ts
// 서버 사이드 에러 테스트용 API 라우트
// ?type=basic|async|custom 쿼리 파라미터로 에러 유형 선택

import * as Sentry from "@sentry/nextjs";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type") ?? "basic";

  try {
    switch (type) {
      case "basic":
        // 기본 동기 서버 에러
        throw new Error("[서버 에러 테스트] 의도적으로 발생시킨 동기 서버 에러");

      case "async":
        // 비동기 서버 에러
        await Promise.reject(
          new Error("[비동기 서버 에러] Promise rejection in API route")
        );
        break;

      case "custom": {
        // 커스텀 에러 클래스 (추가 속성 포함)
        const customError = new Error("[커스텀 서버 에러] Custom error with extra properties");
        customError.name = "CustomServerError";
        (customError as Error & { statusCode: number; context: object }).statusCode = 500;
        (customError as Error & { context: object }).context = {
          userId: "test-user",
          action: "api-test",
        };
        throw customError;
      }

      default:
        return NextResponse.json({ error: "알 수 없는 에러 타입" }, { status: 400 });
    }
  } catch (error) {
    // 에러를 Sentry로 전송 후 이벤트 ID를 응답에 포함
    const eventId = Sentry.captureException(error, {
      tags: { errorSource: "api-route", errorType: type },
      extra: { requestUrl: request.url },
    });

    return NextResponse.json(
      {
        success: false,
        message: "서버에서 에러가 발생했으며 Sentry로 전송되었습니다",
        sentryEventId: eventId,
        errorType: type,
      },
      { status: 500 }
    );
  }
}
