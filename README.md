# MAKAHITI

Astro 기반 기술 블로그 및 포트폴리오입니다. 사이트 코드는 공개 저장소에, 실제 콘텐츠와 원본 이미지는 별도 private `blog-content` 저장소에 둡니다.

## 로컬 검증

```powershell
npm.cmd ci
$env:CONTENT_SOURCE='tests/fixtures/content'
npm.cmd run check
npm.cmd test
npm.cmd run build
npm.cmd run test:security
node tools/check-links.mjs
npm.cmd run dev
```

`npm run dev`는 Astro background 모드로 실행됩니다. `npm run astro -- dev status`와 `npm run astro -- dev stop`으로 관리합니다.

운영 및 콘텐츠 구조는 [개발 문서](docs/DEVELOPMENT.md), [콘텐츠 관리](docs/CONTENT_MANAGEMENT.md), [배포](docs/DEPLOYMENT.md), [테스트 보고서](docs/TEST_REPORT.md)를 참고하십시오.
