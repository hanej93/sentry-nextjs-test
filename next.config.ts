import type { NextConfig } from "next";
import { withSentryConfig } from "@sentry/nextjs";

const nextConfig: NextConfig = {
  /* config options here */
};

export default withSentryConfig(nextConfig, {
  // Sentry 조직/프로젝트 슬러그 (소스맵 업로드에 필요)
  org: process.env.SENTRY_ORG,
  project: process.env.SENTRY_PROJECT,

  // 소스맵 업로드용 인증 토큰
  authToken: process.env.SENTRY_AUTH_TOKEN,

  // CI 환경에서만 로그 표시 (로컬 개발 시 로그 최소화)
  silent: !process.env.CI,

  // 광고 차단기 우회용 터널 라우트 (/monitoring 경로로 Sentry 요청 프록시)
  tunnelRoute: "/monitoring",

  // 더 정확한 스택 트레이스를 위해 더 넓은 파일 범위 업로드
  widenClientFileUpload: true,

  // React 컴포넌트 이름을 에러 스택 트레이스에 포함 (webpack 빌드에서만 적용)
  webpack: {
    reactComponentAnnotation: {
      enabled: true,
    },
  },

  // 빌드 후 소스맵 자동 삭제 (배포 후 보안 강화)
  sourcemaps: {
    deleteSourcemapsAfterUpload: true,
  },
});
