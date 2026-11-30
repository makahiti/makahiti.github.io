# 설계 결정 기록

| ID | 결정 | 상태 |
|---|---|---|
| D01 | Astro + GitHub Pages | 확정 |
| D02 | 블로그와 포트폴리오를 하나의 사이트에 분리된 영역으로 제공 | 확정 |
| D03 | 80s Broadcast + CRT + Minimal + Retro Modernism | 확정 |
| D04 | 홈: 중앙 반응형 로고와 두 링크 | 확정 |
| D05 | 블로그: B. 상단 메뉴형 | 확정 |
| D06 | INFRA / AI / DEV / CS / FREE, 언어·자격증은 태그 | 확정 |
| D07 | 포트폴리오: A. 싱글 페이지형, 프로젝트 상세 별도 | 확정 |
| D08 | Pages CMS + 별도 비공개 콘텐츠 저장소 | 확정 |
| D09 | 초기 기능 23개 | 확정 |
| D10 | 한국어 기본(접두사 없음), 영어 `/en/`, 블로그 `/blog/`, 포트폴리오 `/portfolio/`, 프로젝트 상세 `/portfolio/projects/[slug]/` | 확정 |
| D11 | Pagefind 검색, Giscus 댓글, Shiki 코드 하이라이팅, Mermaid 다이어그램 | 확정 (세부 연동 검증 필요) |
| D12 | 비공개 저장소 이름, 인증 방식 및 배포 트리거 | 미확정 |
| D13 | MAKAHITI, 얇은 컬러 캐릭터 윤곽선, Neon Signal | 확정 |
| D14 | Eurostile Extended / Space Grotesk / Pretendard / JetBrains Mono | 확정 (라이선스 확인 필요) |
| D15 | 1984 Analog Broadcast 모션, 홈 검정 고정, 내부 테마 전환 | 확정 |
| D16 | 6종 UI 구성 | 확정 |
| D17 | 세부 토큰, 타이밍, 여백, breakpoint | 초기 구현 기준 / 검증 필요 |
| D18 | 공개 사이트 URL `https://makahiti.github.io` | 확정 |
| D19 | 공개 조건은 `draft: false`와 `approved: true`를 모두 명시 | 구현 |
| D20 | private 콘텐츠는 빌드 작업공간의 Git 제외 생성 캐시로만 전달 | 구현 |
| D21 | 공개 MDX는 검토된 `trusted: true` 항목만 허용 | 구현 |

비공개 초안은 공개 저장소의 draft 속성만으로 보호할 수 없으므로 별도 private 저장소를 선택했다. 확정 사항과 제안 사항이 충돌할 경우 확정 사항을 우선하고 변경은 사용자와 협의한다.
