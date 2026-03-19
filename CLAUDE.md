# Redmine Dashboard

Redmine과 연동하는 웹 대시보드 프로젝트.

## 프로젝트 개요

- **목적**: 회사 Redmine(https://issue.oz4cs.com/)과 연동하여 프로젝트/이슈/시간기록을 조회하는 웹 대시보드
- **배포**: Vercel
- **기술스택**: Node.js, Vanilla HTML/CSS/JS, Vercel Serverless Functions

## 프로젝트 구조

```
├── api/                    # Vercel 서버리스 함수 (Redmine API 프록시)
│   ├── projects.js         # GET /api/projects - 프로젝트 목록
│   ├── issues.js           # GET /api/issues - 이슈 조회 (필터/페이지네이션)
│   └── time-entries.js     # GET /api/time-entries - 시간 기록 조회
├── public/                 # 프론트엔드 정적 파일
│   ├── index.html          # 메인 SPA 페이지
│   ├── css/style.css       # 스타일시트
│   └── js/app.js           # 프론트엔드 로직
├── server.js               # 로컬 개발용 Express 서버
├── vercel.json             # Vercel 배포 설정
├── .env                    # 환경변수 (git 제외)
└── package.json
```

## 환경변수

`.env` 파일에 아래 값 설정 필요 (Vercel 배포 시 환경변수로도 등록):

- `REDMINE_URL` - Redmine 서버 주소 (https://issue.oz4cs.com)
- `REDMINE_API_KEY` - Redmine API 키

## 개발 방법

```bash
npm install
npm run dev        # http://localhost:3000 에서 실행 (Express)
```

## 배포 방법

```bash
vercel             # Vercel에 배포
```

Vercel 대시보드에서 환경변수 `REDMINE_URL`, `REDMINE_API_KEY` 설정 필요.

## 아키텍처 요점

- **API 키 보안**: 프론트엔드에서 직접 Redmine API를 호출하지 않음. `/api/*` 서버리스 함수가 프록시 역할을 하며, API 키는 서버 사이드에서만 사용.
- **SPA 구조**: 단일 HTML 페이지에서 네비게이션 버튼으로 프로젝트/이슈/시간기록 뷰를 전환.
- **Redmine 연동 프로젝트 3개 확인됨**: eformsign, OZ 질문답변 게시판, OZ 기능 검토/건의 게시판.

## 주요 기능

1. **프로젝트 목록**: 카드 형태로 프로젝트 표시, 클릭 시 해당 프로젝트 이슈로 이동
2. **이슈 조회**: 프로젝트/상태 필터, 페이지네이션, Redmine 원본 링크 제공
3. **시간 기록**: 프로젝트/날짜 범위 필터, 총 시간 합계 표시
