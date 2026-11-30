# 개발 환경

- Node.js 22.23.4 이상
- npm lockfile 기반 `npm ci`

| 명령 | 용도 |
|---|---|
| `npm run prepare:content` | 승인 콘텐츠 생성 캐시 준비 |
| `npm run sync` | 콘텐츠 준비 후 Astro 타입 생성 |
| `npm run check` | Astro 및 TypeScript 검사 |
| `npm test` | 콘텐츠 파이프라인 단위 테스트 |
| `npm run build` | Astro, Sitemap, Pagefind 프로덕션 빌드 |
| `npm run test:security` | 빌드 산출물 금지 문자열 및 Pagefind 검사 |
| `node tools/check-links.mjs` | 내부 링크 검사 |
| `npm run test:browser` | Playwright 브라우저 검사 |

로컬 실제 콘텐츠는 `CONTENT_SOURCE`로 private checkout 경로를 지정한다. 생략하면 빈 콘텐츠로 안전하게 빌드한다. 배포에서는 `REQUIRE_CONTENT_SOURCE=1`로 누락 시 실패한다.

`src/generated-content`, `public/content-media`, `dist`, Playwright 결과는 생성물이며 Git에서 제외된다.
