# 도파밍

심심할 때 켜는 도파민 추천앱 웹 MVP입니다. 데스크탑은 좌측 사이드바와 그리드, 모바일은 앱처럼 보이는 하단 고정 네비게이션을 사용합니다.

## Stack

- Next.js App Router
- TypeScript
- React
- Tailwind CSS
- Prisma + PostgreSQL
- Vercel 배포 기준

DB 구성은 `/Users/gimdongmin/imphone_mvp/backend`의 방식에 맞춰 `DATABASE_URL`/`DIRECT_URL`, Prisma schema, migration, seed 스크립트 구조를 사용합니다.

## Local

```bash
npm install
cp .env.example .env
npm run prisma:generate
npm run dev
```

로컬 앱은 기본적으로 `http://localhost:3000`에서 실행됩니다. `DATABASE_URL`이 없으면 화면 확인용 demo feed가 렌더링됩니다.

## Environment Variables

```bash
DATABASE_URL=
DIRECT_URL=
NEXT_PUBLIC_APP_URL=
SESSION_SECRET=
```

- `DATABASE_URL`: Supabase pooler 등 런타임용 Postgres URL
- `DIRECT_URL`: Prisma migration용 direct Postgres URL
- `NEXT_PUBLIC_APP_URL`: 로컬/배포 앱 URL
- `SESSION_SECRET`: 32자 이상 랜덤 문자열

실제 비밀키는 코드에 넣지 말고 Vercel Environment Variables 또는 로컬 `.env`에만 저장합니다.

## Database

```bash
npm run prisma:migrate
npm run db:seed
```

Vercel 배포 환경에서는 다음을 사용합니다.

```bash
npm run prisma:migrate:deploy
```

주요 테이블은 `users`, `user_preferences`, `recommendations`, `recommendation_tags`, `reactions`, `comments`, `saves`, `reports`, `moderation_actions`, `refresh_tokens`입니다.

## Login

웹 로그인은 아이디와 비밀번호만 사용합니다. 처음 입력한 아이디면 `/api/auth/password`에서 사용자와 기본 취향 정보를 생성하고, 이후 같은 아이디는 같은 비밀번호로 로그인합니다.

## API

- `POST /api/auth/password`
- `POST /api/auth/logout`
- `GET /api/me`
- `PATCH /api/me/preferences`
- `GET /api/me/stats`
- `GET /api/recommendations`
- `POST /api/recommendations`
- `GET /api/recommendations/:id`
- `POST /api/recommendations/:id/reactions`
- `POST /api/recommendations/:id/save`
- `DELETE /api/recommendations/:id/save`
- `GET /api/saves`
- `POST /api/recommendations/:id/comments`
- `POST /api/reports`

## Vercel

1. Vercel Project를 생성합니다.
2. Environment Variables에 `.env.example`의 값을 등록합니다.
3. 배포 전 DB migration을 적용합니다.

```bash
npm run prisma:migrate:deploy
```

4. Vercel은 `vercel.json`의 build command로 Prisma Client 생성 후 Next.js를 빌드합니다.

## TODO

- 신고 누적에 따른 자동 제재 정책
- 개인화 추천 알고리즘
- 관리자 대시보드
- 이미지 썸네일/메타데이터 수집
