# Newket Admin v2

공연 티켓 오픈 정보 서비스 **Newket**의 관리자(어드민) 웹 애플리케이션입니다.
콘서트·페스티벌·뮤지컬 티켓 정보와 아티스트, 공연장 데이터를 한 곳에서 조회·등록·수정할 수 있습니다.

<br>

## 주요 기능

### 🎫 티켓 관리 (Ticket DB)

- **장르별 조회** — 사이드바에서 `콘서트/팬미팅`, `페스티벌`, `뮤지컬` 장르 전환
- **판매 상태별 조회** — `오픈 예정`, `예매 중`, `예매 완료` 티켓 목록 필터링
- **검색** — 공연명으로 목록 실시간 검색
- **티켓 등록 / 수정 / 삭제**
  - 기본 정보: 장르, 공연명, 티켓 이미지, 라인업 이미지
  - 공연 장소: 키워드로 등록된 공연장 검색 후 선택
  - 출연 아티스트: 이름 검색(디바운스) 후 선택, 뮤지컬은 배역(역할)까지 입력
  - 공연 일정(날짜·시간), 좌석 유형별 가격
  - 예매처(NOL티켓, yes24티켓, 멜론티켓, 티켓링크)별 URL 및 선예매·일반예매 일정
- **자동 완성** — 예매처 페이지 URL/텍스트를 입력하면 백엔드 크롤링 결과로 폼을 자동으로 채움

### 🎤 아티스트 관리 (Artist DB)

- 아티스트 목록 조회 및 그리드에서 직접 편집 (이름, 부이름, 별명, 이미지 URL)
- 검색어로 아티스트 정보를 **크롤링해 새 행으로 추가**
- **그룹-멤버 매핑** 관리 (그룹 ID ↔ 멤버 ID)

### 🏟️ 공연장 관리 (Place DB)

- 공연장 이름·URL 목록 조회 및 그리드 편집, 일괄 저장

### 🔐 관리자 인증

- 아이디/비밀번호 로그인, 로그아웃
- 세션은 백엔드 쿠키(`credentials: include`)로 유지하고, 관리자 이름은 `localStorage`에 저장해 표시

<br>

## 기술 스택

| 구분 | 사용 기술 |
| --- | --- |
| Language | TypeScript 5.8 |
| Framework | React 19 |
| Build Tool | Vite 7 |
| Routing | React Router 7 |
| UI | Flowbite React, Tailwind CSS 4, React Icons |
| Data Grid | AG Grid (Community) |
| Code Quality | ESLint 9, Prettier (+ prettier-plugin-tailwindcss) |
| Deploy | Vercel (`@vercel/config`), Vercel Web Analytics |

<br>

## 프로젝트 구조

```
newket-admin-v2
├── components/              # UI 컴포넌트
│   ├── artist/              # 아티스트 목록 · 그룹 매핑 테이블
│   ├── common/              # 공용 그리드(편집/읽기 전용), Kbd 뱃지
│   ├── layout/              # 상단 내비게이션 바, 장르 사이드바
│   ├── place/               # 공연장 테이블
│   └── ticket/              # 티켓 목록 테이블, 툴바(상태 필터·검색)
├── pages/                   # 라우트 단위 페이지
│   ├── Home.tsx             # 티켓 목록 (/)
│   ├── TicketForm.tsx       # 티켓 등록·수정 (/ticket/new, /ticket/:id/edit)
│   ├── Artist.tsx           # 아티스트 관리 (/artist)
│   ├── Place.tsx            # 공연장 관리 (/place)
│   └── Login.tsx            # 로그인 (/login)
├── src/
│   ├── api/                 # API 클라이언트 및 도메인별 API 함수
│   │   ├── client.ts        # fetch 래퍼 (GET/POST/PUT/DELETE, 에러 처리)
│   │   ├── ticketApi.ts
│   │   ├── artistApi.ts
│   │   ├── groupApi.ts
│   │   ├── placeApi.ts
│   │   ├── authApi.ts
│   │   └── types.ts         # DTO 타입 및 라벨 상수
│   ├── auth/AuthContext.tsx # 로그인 상태 Context
│   ├── utils/               # 포맷터 유틸
│   ├── App.tsx              # 라우터 설정 (lazy loading)
│   └── main.tsx             # 엔트리 포인트
├── vite.config.ts           # 개발 서버 API 프록시
└── vercel.ts                # 배포 시 API rewrite 설정
```

<br>

## 라우트

| 경로 | 화면 |
| --- | --- |
| `/` | 티켓 목록 |
| `/ticket/new?genre={GENRE}` | 티켓 등록 |
| `/ticket/:ticketId/edit` | 티켓 수정 |
| `/artist` | 아티스트 · 그룹 관리 |
| `/place` | 공연장 관리 |
| `/login` | 관리자 로그인 |

<br>

## API 통신 구조

프론트엔드는 모든 요청을 같은 오리진의 `/api/v1/admins/*` 경로로 보내고, 이를 백엔드 서버로 전달합니다.
덕분에 CORS 설정 없이 쿠키 기반 인증을 사용할 수 있습니다.

```
Browser ──▶ /api/v1/admins/*  ──▶  BACKEND_URL/api/v1/admins/*
             (dev: Vite proxy / prod: Vercel rewrite)
```

- **개발 환경**: `vite.config.ts`의 `server.proxy`가 요청을 `BACKEND_URL`로 프록시
- **배포 환경**: `vercel.ts`의 rewrite 규칙이 요청을 `BACKEND_URL`로 전달하고, 그 외 경로는 `index.html`로 SPA 라우팅

<br>

## 시작하기

### 요구 사항

- Node.js 20.19 이상 (Vite 7 요구 버전)
- npm

### 환경 변수

프로젝트 루트에 `.env` 파일을 만들고 백엔드 주소를 지정합니다.

```env
BACKEND_URL=https://your-backend.example.com
```

Vercel 배포 시에도 프로젝트 환경 변수에 `BACKEND_URL`을 설정해야 합니다. (없으면 빌드 시 에러 발생)

### 설치 및 실행

```bash
npm install
```

```bash
npm run dev
```

개발 서버는 기본적으로 http://localhost:5173 에서 실행됩니다.

<br>

## 스크립트

| 명령어 | 설명 |
| --- | --- |
| `npm run dev` | 개발 서버 실행 |
| `npm run build` | 타입 체크 후 프로덕션 빌드 (`dist/`) |
| `npm run preview` | 빌드 결과 미리보기 |
| `npm run lint` | ESLint 검사 |
| `npm run format` | Prettier로 전체 포맷팅 |
| `npm run format:check` | 포맷팅 검사 |

<br>

## 배포

`main` 브랜치 기준으로 **Vercel**에 배포됩니다.
빌드 명령은 `npm run build`, 출력 디렉터리는 `dist`이며, API 프록시와 SPA 라우팅은 `vercel.ts`에서 관리합니다.
