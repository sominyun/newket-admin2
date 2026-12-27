# Newket Admin

공연 티켓 오픈 정보 서비스 **Newket**의 관리자(어드민) 웹 애플리케이션입니다.
콘서트·페스티벌·뮤지컬 티켓 정보와 아티스트, 공연장 데이터를 한 곳에서 조회·등록·수정할 수 있습니다.
예매처 링크를 넣으면 공연 정보가 자동으로 채워지고, 확실하지 않은 항목만 사람이 확인합니다.

<br>

## 사용설명서
https://newket-admin2-teamnewketonly.vercel.app/guide

## 주요 기능

### 티켓 관리 (Ticket DB)

- **장르별 조회** — 사이드바에서 `콘서트/팬미팅`, `페스티벌`, `뮤지컬` 장르 전환
- **판매 상태별 조회** — `오픈 예정`, `예매 중`, `예매 완료` 티켓 목록 필터링
- **검색** — 공연명으로 목록 실시간 검색
- **티켓 등록 / 수정 / 삭제**
  - 기본 정보: 장르, 공연명, 티켓 이미지
  - 공연 장소: 키워드로 등록된 공연장 검색 후 선택
  - 출연 아티스트: 이름 검색(디바운스) 후 사진과 직업을 보고 선택, 뮤지컬은 배역(역할)까지 입력
  - 공연 일시(날짜·시간), 좌석 유형별 가격
  - 예매처(NOL티켓, yes24티켓, 멜론티켓, 티켓링크, 쿠팡플레이, 네이버 예약)별 URL 및 선예매·일반예매 일정

### 티켓 자동 완성

- **예매처 링크와 추가 정보로 폼 채우기** — NOL티켓, yes24티켓, 멜론티켓, 티켓링크 페이지를 백엔드가 크롤링. 링크에 없는 라인업이나 선예매 일정은 추가 정보 칸에 형식 없이 붙여넣으면 함께 반영
- **저장 전 확인** — 직접 채우거나 골라야 할 항목을 화면 위쪽에 모아 보여주고, 누르면 해당 위치로 이동
- **비어 있는 공연 시간 채우기** — 공지에 시간이 없으면 빈칸으로 두고, 날짜가 많으면 요일별로 한 번에 입력
- **등록되지 않은 장소·아티스트 추가** — 네이버 지도와 네이버 인물 정보에서 찾은 결과를 보고 그 자리에서 추가. 이름이 비슷한 등록 정보가 있으면 먼저 보여줘 중복 등록을 방지
- **이미 등록된 티켓 안내** — 공연명이 같거나 비슷한 티켓을 찾아 알려주고, 공지에서 새로 나온 예매 일정·예매처·공연 일시·아티스트만 기존 티켓에 추가

### 추가예매 · 라인업 알림

- **알림 보낼지 선택** — 예매 중인 티켓에 예매 일정이나 아티스트를 추가하면, 저장하기 전에 알림을 보낼지 선택
- **예약된 알림 취소** — 아직 발송되지 않은 알림을 모아 보고 골라서 취소. 티켓에 추가한 내용은 그대로 유지

### 아티스트 관리 (Artist DB)

- 아티스트 목록 조회 및 그리드에서 직접 편집
- 검색어로 아티스트 정보를 **크롤링해서 자동으로 새 행으로 추가**, 동명이인은 사진과 직업을 보고 선택
- 그룹 이름을 크롤링하면 **그룹과 멤버를 한 번에 등록하고 연결**
- 그룹-멤버 매핑 관리 (그룹 ID ↔ 멤버 ID)

### 공연장 관리 (Place DB)

- 공연장 이름·URL 목록 조회 및 그리드 편집, 일괄 저장

### 사용설명서

- 화면 캡처와 함께 사용 순서, 예외 상황, 오류 해결 방법을 정리한 페이지
- 화면 곳곳의 물음표에 마우스를 올리면 짧은 설명이 나오고, 누르면 설명서의 해당 항목이 새 탭으로 열림

### 관리자 인증

- 아이디/비밀번호 로그인, 로그아웃
- 로그인은 백엔드 쿠키(`credentials: include`)로 30일 동안 유지하고, 관리자 이름은 `localStorage`에 저장해 표시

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
newket-admin
├── components/              # UI 컴포넌트
│   ├── artist/              # 아티스트 목록 · 그룹 매핑 테이블, 그룹 크롤링 패널
│   ├── common/              # 공용 그리드(편집/읽기 전용), 팝업, 패널, 툴팁, 썸네일, Kbd 뱃지
│   ├── guide/               # 사용설명서 본문과 구성 요소
│   ├── layout/              # 상단 내비게이션 바, 장르 사이드바
│   ├── place/               # 공연장 테이블
│   └── ticket/              # 티켓 목록 테이블, 툴바(상태 필터·검색), 자동 완성 확인 카드, 알림 팝업
├── pages/                   # 라우트 단위 페이지
│   ├── Home.tsx             # 티켓 목록 (/)
│   ├── TicketForm.tsx       # 티켓 등록·수정 (/ticket/new, /ticket/:id/edit)
│   ├── Artist.tsx           # 아티스트 관리 (/artist)
│   ├── Place.tsx            # 공연장 관리 (/place)
│   ├── Guide.tsx            # 사용설명서 (/guide)
│   └── Login.tsx            # 로그인 (/login)
├── public/guide-images/     # 사용설명서 화면 캡처
├── src/
│   ├── api/                 # API 클라이언트 및 도메인별 API 함수
│   │   ├── client.ts        # fetch 래퍼 (GET/POST/PUT/DELETE, 에러 처리)
│   │   ├── ticketApi.ts
│   │   ├── artistApi.ts
│   │   ├── groupApi.ts
│   │   ├── placeApi.ts
│   │   ├── notificationApi.ts
│   │   ├── authApi.ts
│   │   └── types.ts         # DTO 타입 및 라벨 상수
│   ├── auth/AuthContext.tsx # 로그인 상태 Context
│   ├── utils/               # 포맷터, 티켓 변경 비교 유틸
│   ├── App.tsx              # 라우터 설정 (lazy loading)
│   └── main.tsx             # 엔트리 포인트
├── CLAUDE.md                # 개발 · 디자인 규칙 (한국어 번역: CLAUDE.ko.md)
├── eslint.config.js         # ESLint 규칙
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
| `/guide` | 사용설명서 |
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
| `npm run lint` | ESLint 검사 (버튼 색, 팝업 등 디자인 규칙 일부 포함) |
| `npm run format` | Prettier로 전체 포맷팅 |
| `npm run format:check` | 포맷팅 검사 |

<br>

## 배포

`main` 브랜치 기준으로 **Vercel**에 배포됩니다.
빌드 명령은 `npm run build`, 출력 디렉터리는 `dist`이며, API 프록시와 SPA 라우팅은 `vercel.ts`에서 관리합니다.
