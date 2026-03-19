# Redmine Dashboard

회사 Redmine(https://issue.oz4cs.com/)과 연동하여 프로젝트/이슈/시간기록을 조회하는 웹 대시보드입니다.

## 기술스택

- Node.js
- Vanilla HTML / CSS / JS
- Vercel Serverless Functions

## 주요 기능

- **프로젝트 목록** - 카드 형태로 프로젝트 표시, 클릭 시 해당 프로젝트 이슈로 이동
- **이슈 조회** - 프로젝트/상태 필터, 페이지네이션, Redmine 원본 링크 제공
- **시간 기록** - 프로젝트/날짜 범위 필터, 총 시간 합계 표시

## 프로젝트 구조

```
├── api/                    # Vercel 서버리스 함수 (Redmine API 프록시)
│   ├── projects.js         # GET /api/projects
│   ├── issues.js           # GET /api/issues
│   └── time-entries.js     # GET /api/time-entries
├── public/                 # 프론트엔드 정적 파일
│   ├── index.html
│   ├── css/style.css
│   └── js/app.js
├── server.js               # 로컬 개발용 Express 서버
├── vercel.json             # Vercel 배포 설정
└── .env                    # 환경변수 (git 제외)
```

## 환경변수

`.env` 파일에 아래 값을 설정하세요:

```
REDMINE_URL=https://issue.oz4cs.com
REDMINE_API_KEY=your_api_key_here
```

## 로컬 개발

```bash
npm install
npm run dev        # http://localhost:3000
```

## 배포 (Vercel)

```bash
vercel
```

Vercel 대시보드에서 환경변수 `REDMINE_URL`, `REDMINE_API_KEY`를 설정해야 합니다.

## 아키텍처

- **API 키 보안**: 프론트엔드에서 직접 Redmine API를 호출하지 않음. `/api/*` 서버리스 함수가 프록시 역할을 하며, API 키는 서버 사이드에서만 사용.
- **SPA 구조**: 단일 HTML 페이지에서 네비게이션 버튼으로 프로젝트/이슈/시간기록 뷰를 전환.
