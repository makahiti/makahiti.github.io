# 구현 계획

1. Foundation: Astro 초기 상태 확인, 라우팅, 콘텐츠 스키마, 테마/i18n 기반. 빌드 및 타입 검사 통과.
2. Design System: STEP 06에서 확정한 로고, 토큰, 공통 컴포넌트 및 홈 구현. 모바일/키보드/모션 감소 검증.
3. Blog: 목록, 카테고리/태그, 상세, 목차, 코드, 이미지, 페이지네이션, 이전/다음 구현.
4. Portfolio: 싱글 페이지, 프로젝트 상세, 구조화된 프로필 데이터 및 링크.
5. Integration: Pages CMS, 별도 비공개 저장소, 승인 콘텐츠 전달, Pagefind 검색, Giscus 댓글, Shiki 코드 하이라이팅, Mermaid 다이어그램. CMS의 Markdown/MDX 왕복 편집 및 초안 누출 테스트.
6. Deployment: SEO/OG, RSS/Sitemap, Actions/Pages, 접근성 및 성능 점검. 공개 산출물 검사 후 배포.
7. Content: 검증된 프로젝트 자료 및 글 작성, 운영 절차 문서화.

각 단계에서 변경 파일, 테스트 결과, 미해결 이슈를 보고한다. 사용자 승인 없이 기능 범위 또는 확정 디자인을 변경하지 않는다. 현재 로컬 Astro 초기화 및 개발 서버 실행은 이전 대화에서 확인되었으나 빌드/푸시 상태는 재확인 필요.

## 2026-11-30 구현 상태

- Foundation, Blog, Portfolio, Integration, Deployment의 코드 기반 및 자동 검증을 완료했다.
- private 콘텐츠 저장소, Pages CMS 인증, Actions credential, Giscus 외부 설정은 사용자 작업 대기 상태다.
- 실제 콘텐츠 작성과 브랜드 디자인·SVG·애니메이션은 범위에서 제외했다.
- 상세 결과는 `docs/TEST_REPORT.md`, 운영 절차는 `docs/CONTENT_MANAGEMENT.md`와 `docs/DEPLOYMENT.md`를 따른다.

## 2026-12-01 연동 검증

- 비공개 `makahiti/blog-content`에 Pages CMS가 연결됐다. 블로그 커버와 프로필 편집을 지원한다.
- 승인된 Markdown·MDX의 본문 이미지를 공개 허용 목록에 포함했다. [본문 이미지 수정 배포](https://github.com/makahiti/makahiti.github.io/actions/runs/46597697968)
- 프로젝트 상세에 핵심 수치, 시스템 흐름, 기여 범위, 작업 기록, 본문 갤러리 스타일을 적용했다. 실제 프로젝트 3개를 모바일·데스크톱에서 확인했고 비공개 콘텐츠 checkout, 공개 산출물 검사, Pages 배포를 통과했다. [포트폴리오 배포](https://github.com/makahiti/makahiti.github.io/actions/runs/46601815946)
- 공개 저장소에 Giscus 앱을 설치했다. 첫 글에서 댓글 목록과 GitHub 로그인 버튼이 표시되는 것을 확인했다. 실제 댓글 등록은 검증하지 않았다.
- 첫 글은 전체 목록과 FREE 카테고리 양쪽에서 확인했다.
- 한·영 프로필과 한국어 프로젝트 PHONE BOOTH, MELLY, DDUBI가 공개돼 있다.
- 블로그에 최초 아날로그 방송 콘셉트를 적용하고 포트폴리오의 서비스 도식과 MELLY 시연 영상을 배포했다. [블로그·포트폴리오 배포](https://github.com/makahiti/makahiti.github.io/actions/runs/46607115174)
