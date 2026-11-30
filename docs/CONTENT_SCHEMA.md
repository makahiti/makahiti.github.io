# 콘텐츠 스키마 (제안)

비공개 저장소에 `.pages.yml`, `content/blog/{ko,en}/`, `content/projects/{ko,en}/`, `data/`, `media/`를 둔다. 공개 빌드용 경로와 매핑은 구현 단계에서 확정한다.

현재 구현은 private 저장소의 `content/blog`, `content/projects`, `data/profile.json`, `media`를 입력으로 사용한다. 검증된 공개 항목만 `src/generated-content`와 `public/content-media` 생성 캐시로 복사하며 두 경로는 Git에서 제외한다.

## 블로그
| 필드 | 타입 | 규칙 |
|---|---|---|
| title | string | 필수 |
| slug | string | 필수, 언어별 고유 |
| description | string | 필수 |
| category | enum | infra, ai, dev, cs, free |
| tags | string[] | 기본 빈 배열 |
| pubDate | date | 필수 |
| updatedDate | date | 선택 |
| lang | enum | ko, en |
| translationKey | string | 선택, 번역 연결 |
| cover | image reference | 선택 |
| series | string | 선택, UI는 후속 검토 |
| draft | boolean | 기본 true, 명시적 false만 공개 |
| approved | boolean | 기본 false, 명시적 true만 공개 |
| trusted | boolean | MDX 공개 시 true 필수 |
| heroAlt | string | 대표 이미지 대체 텍스트 |
| featured | boolean | 기본 false |
| body | Markdown/MDX | 필수 |

## 프로젝트
필수: title, slug, description, role, techStack[], type(personal/team), status, startDate, lang, draft, body.
선택: endDate, github, demo, cover, featured, translationKey, relatedPosts[].
상태 후보: in-progress, completed, maintained, archived. 실제 성과는 검증된 자료만 게시.

## 프로필 데이터
profile, skills, education, certifications를 구조화된 YAML 또는 JSON으로 관리하는 방안 제안. 공개 필드만 허용하며 개인 연락처는 공개 여부 확인 후 포함.

## 분류 및 번역
- 원리: CS / 구현: DEV / 구축·운영: INFRA. AI 주제는 AI, 개인 글은 FREE.
- 언어 및 자격증은 태그로 분류. 글당 카테고리 1개.
- 한국어가 기본 언어이며 URL 접두사를 사용하지 않는다. 영어 콘텐츠는 `/en/` 접두사를 사용한다. 세부 번역 fallback 정책은 추가 결정 사항이며, 번역이 없으면 존재하지 않는 페이지로 연결하지 않는다.
- 날짜, slug, 이미지 참조, 중복 ID, 공개 여부 검증. 누락 또는 잘못된 공개 상태는 배포 차단.
