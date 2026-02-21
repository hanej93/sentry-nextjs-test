# Sentry Next.js 학습 대시보드

Sentry SDK의 주요 기능을 직접 눌러보며 익히는 인터랙티브 학습용 Next.js 프로젝트입니다.

## 학습 가능한 기능

| 섹션 | 핵심 기능 | Sentry 확인 위치 |
|------|-----------|-----------------|
| 🚨 에러 추적 | captureException, Unhandled Promise, Error Boundary | Issues 탭 |
| 📤 커스텀 이벤트 | captureMessage, captureException, captureEvent | Issues / Discover 탭 |
| 👤 사용자 컨텍스트 | setUser, setTag, setContext | 이슈 상세 > User / Tags |
| 🍞 브레드크럼 | addBreadcrumb, 자동 수집(console/DOM/XHR) | 이슈 상세 > Breadcrumbs 탭 |
| ⚡ 성능 모니터링 | startSpan, 중첩 스팬, Web Vitals | Performance 탭 |
| 🖥️ 서버사이드 에러 | API Route, Edge Runtime, 서버 captureMessage | Issues 탭 |
| 🎬 세션 리플레이 | 녹화 상태 확인, 에러 트리거, flush | Replays 탭 |
| 💬 피드백 위젯 | showReportDialog, captureFeedback, feedbackIntegration | User Feedback 탭 |

## 기술 스택

- **Next.js** 16 (App Router)
- **@sentry/nextjs** v10
- **Tailwind CSS** v4

## 시작하기

### 1. 저장소 클론

```bash
git clone https://github.com/<your-username>/sentry-nextjs-test.git
cd sentry-nextjs-test
```

### 2. 의존성 설치

```bash
npm install
```

### 3. 환경변수 설정

```bash
cp .env.local.example .env.local
```

`.env.local`을 열고 Sentry DSN을 입력합니다:

```
NEXT_PUBLIC_SENTRY_DSN=https://your-key@o0.ingest.sentry.io/0
```

> DSN 위치: Sentry 대시보드 → 프로젝트 선택 → Settings → Client Keys (DSN)

### 4. 개발 서버 실행

```bash
npm run dev
```

`http://localhost:3000` 에서 대시보드를 확인합니다.

## 환경변수 설명

| 변수명 | 필수 | 설명 |
|--------|------|------|
| `NEXT_PUBLIC_SENTRY_DSN` | ✅ 필수 | Sentry 프로젝트 DSN (클라이언트+서버 공통) |
| `SENTRY_ORG` | 소스맵 업로드 시 | Sentry 조직 슬러그 |
| `SENTRY_PROJECT` | 소스맵 업로드 시 | Sentry 프로젝트 슬러그 |
| `SENTRY_AUTH_TOKEN` | 소스맵 업로드 시 | Sentry 인증 토큰 |
| `NEXT_PUBLIC_SENTRY_ENVIRONMENT` | 선택 | 환경 이름 (development/production 등) |

> `.env.local`은 `.gitignore`에 포함되어 있어 커밋되지 않습니다. `.env.local.example`을 참고하세요.

## 프로젝트 구조

```
sentry-nextjs-test/
├── src/
│   ├── app/
│   │   ├── page.tsx                    # 메인 페이지
│   │   ├── error.tsx                   # Error Boundary
│   │   └── api/
│   │       ├── sentry-test-error/      # 서버 에러 테스트 API
│   │       ├── sentry-capture/         # 서버 captureMessage API
│   │       └── sentry-edge-error/      # Edge Runtime 에러 API
│   └── components/
│       ├── SentryDashboard.tsx         # 메인 대시보드
│       ├── sections/                   # 각 기능별 섹션 컴포넌트
│       └── ui/                         # 공통 UI (SectionCard, TestButton 등)
├── instrumentation-client.ts           # 클라이언트 Sentry 초기화
├── instrumentation.ts                  # 서버/엣지 런타임 분기
├── sentry.server.config.ts             # 서버 Sentry 설정
├── sentry.edge.config.ts               # Edge Sentry 설정
└── .env.local.example                  # 환경변수 템플릿
```
