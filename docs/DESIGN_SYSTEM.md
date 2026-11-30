# MAKAHITI — 디자인 시스템 v1.0

## 상태와 우선순위
STEP 06 설계 확정. 실제 Astro 구현 및 검증 전이다. 사용자 확정 사항은 필수이며 아래 수치와 세부 구현은 초기 기준값으로, 테스트 후 조정 가능하다. 기존 문서와 디자인 충돌 시 본 문서 우선. 기능 범위는 REQUIREMENTS.md 유지.

## 1. 브랜드
- MAKAHITI (대문자), 1984 Analog Broadcast Identity / Retro Modernism / Minimalism.
- `references/brand-concept.png`가 최종 시각 기준이다. 이전 M 모노그램 및 두꺼운 다중 외곽선은 폐기한다.
- 캐릭터의 면은 검게 비워 두고 얇고 자연스러운 컬러 윤곽선으로 치아, 눈, 발톱, 봉합선, 지퍼, 등 돌기, 꼬리를 식별 가능하게 표현한다. 눈의 발광은 유지한다.
- 워드마크 아래 5색 사선 스트라이프, BLOG / PORTFOLIO 독립 링크. 불필요한 문구나 장식 추가 금지.
- 참조 PNG는 완성 SVG가 아니다. 공개 사용 전 원 캐릭터 권리 및 Eurostile 라이선스를 확인한다. 확인 전 공개 배포 금지; 개발용 임시 에셋은 로컬에 한정한다. 폰트 파일은 포함하지 않는다.

## 2. 컬러 토큰
| 토큰 | Dark | Light |
|---|---|---|
| background | #080808 | #FAFAFA |
| foreground | #F5F5F5 | #171717 |
| muted | #A3A3A3 | #666666 |
| border | #303030 | #DEDEDE |
| surface | #141414 | #EFEFEF |
| accent | #00DCEB | #007D89 |
| infra | #FF3434 | #C92525 |
| ai | #FF9620 | #A64C00 |
| dev | #FFE13B | #806500 |
| cs | #00DCEB | #007D89 |
| free | #FF489B | #BA2469 |

홈 배경 #000000 고정. 브랜드 스트라이프는 다크 팔레트 원색 유지. 카테고리 색은 라벨/선/선택 상태에 제한하고 문자도 함께 표시한다. ALL은 필터이며 카테고리가 아니다. 본문에는 발광 금지. 실제 텍스트 대비 WCAG AA(일반 4.5:1, 큰 글자 3:1) 검사 후 필요 시 토큰 보정.

## 3. 타이포그래피
| 역할 | 서체 | 굵기 |
|---|---|---|
| 워드마크 | Eurostile Extended | Bold |
| 영문 제목/메뉴 | Space Grotesk | 500–700 |
| 한글 제목/본문 | Pretendard | 400–700 |
| 코드 | JetBrains Mono | 400–500 |

PC/모바일 px: 워드마크 64/32(반응형 clamp), 페이지 제목 40/30, 글 제목 32/26, H2 26/22, H3 22/19, 본문 17/16, 메뉴 14/13, 코드 14/13, 메타 12/12. 본문 행간 1.8. 영문 워드마크 자간은 시안에 맞춰 조정. WOFF2/서브셋/font-display swap 검토. Eurostile 사용권 확보 전 Space Grotesk 임시 대체(최종 변경은 사용자 승인). 나머지 서체의 배포 라이선스 및 고지 확인.

## 4. 모션 및 CRT
홈 첫 진입에만 실행, 반복 없음. 아래 시간은 초기값.
| 구간 | 동작 |
|---|---|
| 0–0.4s | 미세한 신호 등장 |
| 0.4–1.2s | 실제 캐릭터 외곽 및 내부 경로 순차 형성 |
| 1.2–1.6s | 색상 변화 후 최종 네온 색상 정착 |
| 1.6–2.0s | 워드마크와 스트라이프 마스크 등장 |
| 2.0–2.3s | 링크 시각적 등장, 정지 상태 유지 |

SVG 경로별 그룹(외곽, 입/눈, 몸/지퍼, 손발, 봉합/등/꼬리), stroke-dasharray/offset 또는 마스크, CSS keyframes, 약한 glow/scanline/RGB bleed. 내부 디테일을 임의 단순화하지 않는다. 원본 영상의 그래픽 조립과 색상 변화가 기준이며 글리치/곡률 왜곡/사운드/강한 깜빡임 금지. PNG 확대나 반복 영상으로 최종 SVG를 대체하지 않는다. 링크는 처음부터 접근 및 조작 가능하게 하고 포커스 시 즉시 표시한다. reduced-motion에서는 즉시 최종 상태, JS 실패 시에도 정적 로고와 링크 제공. 내부 페이지 직접 진입 시 인트로 없음.

## 5. 테마
홈은 항상 검정. 내부 페이지 최초 방문은 prefers-color-scheme, 명시적 변경은 localStorage 저장 및 블로그/포트폴리오 공유. 홈 진입 시 저장값 변경 금지. 초기 렌더 전에 테마 적용해 깜빡임 방지. 코드 하이라이팅/댓글도 연동. 저장소 접근 실패 시 시스템 설정으로 fallback.

## 6. 레이아웃
전체 최대 1120px, 목록 960px, 본문 760px, 좌우 여백 PC 32px/모바일 20px. 본문과 목차 합계가 전체 너비를 넘지 않도록 구성. 초기 breakpoint 768px/1024px은 제안값. 모바일 가로 넘침 금지(코드/표/카테고리 자체 스크롤 예외).

| 화면 | 구조 |
|---|---|
| / | 중앙 캐릭터, 워드마크, 스트라이프, BLOG / PORTFOLIO 링크. 헤더/푸터 없음 |
| /blog/ | 공통 헤더, BLOG, ALL/INFRA/AI/DEV/CS/FREE, 최신순 단일 열, 날짜/제목/요약/태그, 페이지당 10개, 페이지네이션 |
| /blog/[slug]/ | 제목/메타/태그, 본문, 우측 sticky 목차(모바일 상단 접이식), 코드 복사, 이미지/다이어그램, 이전/다음, 댓글 |
| /portfolio/ | 간결한 프로필 및 연락 링크, ABOUT/PROJECTS/SKILLS/EDUCATION 앵커, 대표 프로젝트 3열(모바일 1열), 기타 프로젝트, 스택, 교육/자격 |
| /portfolio/projects/[slug]/ | 개요, 역할, 기술 스택, GitHub/시연 링크(있는 경우), 아키텍처, 문제 해결, 검증 성과, 회고, 관련 기술 글 |
| 검색 | 공통 헤더에서 열리는 overlay, Ctrl/Cmd+K, 게시글/프로젝트 결과 유형 구분, Esc 닫기, 포커스 복귀 |

공통 헤더: 브랜드 홈 링크, 현재 영역, 검색, 테마, KO/EN. 얇은 컬러 스트라이프. 푸터는 내부 페이지에만. 카테고리 모바일 가로 스크롤. 기술 숙련도 퍼센트, 과도한 카드/그라데이션/그림자 금지. 프로젝트 카드와 검색 영역은 필요한 경우만 경계선 사용. 프로토타입의 프로젝트 문구/수치/날짜는 실제 콘텐츠가 아니며 검증 후 게시한다.

## 7. 구현 계약 및 검수
- Astro + TypeScript + CSS custom properties, SVG/CSS/최소 JS. 별도 UI 프레임워크는 기본 도입하지 않는다.
- 공개 사이트 URL은 `https://makahiti.github.io`. 한국어는 접두사 없이, 영어는 `/en/` 접두사로 제공한다.
- 통합 검색은 Pagefind, 댓글은 Giscus, 코드 하이라이팅은 Shiki, 다이어그램은 Mermaid를 사용한다. 도입 시점과 세부 설정은 해당 구현 단계에서 검증한다.
- 권장 컴포넌트: BrandIdent, BrandWordmark, SignalStripe, SiteHeader, ThemeToggle, CategoryNav, PostListItem, ArticleTOC, CodeBlock, ProjectCard, SearchOverlay, SiteFooter.
- 권장 CSS 파일: tokens.css, base.css, typography.css, motion.css. 경로는 기존 구조 검사 후 결정.
- 검수: 320/375/768/1024/1440px, 두 테마, 키보드 탐색, focus-visible, 검색 Esc/포커스 복귀, reduced-motion, JS 비활성 홈 링크, 테마 초기 깜빡임, 색 대비, 빌드/타입 검사. 실제 에셋과 시안의 시각 비교.
- 미완료: SVG 경로 제작, 폰트/캐릭터 권리 확인, 실제 Astro 구현, 접근성/성능 검사, CMS/배포 연동. 별도 private 콘텐츠 저장소 정책 유지.
