# MVP 기술 검증 보고서

검증일: 2026-11-30

## 통과

- lockfile 기반 `npm ci`, npm audit 취약점 0개
- Astro check 오류 0개
- 콘텐츠 파이프라인 단위 테스트 4개
- Astro 정적 빌드, Sitemap, Pagefind 한국어·영어 인덱스
- 초안 sentinel 누출 및 내부 링크 검사
- Playwright Chromium 10개 시나리오
- 320, 375, 768, 1024, 1440px 가로 오버플로 검사
- background 개발 서버 start/status/stop 및 프로덕션 preview

검증은 `tests/fixtures/content`를 외부 콘텐츠 소스로 주입해 수행했다. fixture는 생성 캐시 외에는 배포 입력에 포함되지 않는다.

## 외부 설정 대기

- 실제 private 콘텐츠 저장소 및 Pages CMS 인증
- Actions private 저장소 접근 토큰
- Giscus 앱, Discussions, repository/category ID
- 실제 콘텐츠와 이미지

브랜드 이미지, SVG, 로고, CRT 효과, 인트로 애니메이션의 시각 검수는 범위에서 제외했다.
