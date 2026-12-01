# 콘텐츠 관리

## private 저장소 구조

```text
blog-content/
  .pages.yml
  content/blog/
  content/projects/
  data/profile.json
  media/
```

`docs/examples/pages.yml`을 private 저장소의 `.pages.yml` 시작점으로 복사한다. Pages CMS 연결과 private 저장소 권한 승인은 사용자가 수행한다.

## 공개 조건

- `draft: false`와 `approved: true`를 모두 명시해야 공개된다.
- `draft` 또는 `approved` 누락은 비공개다.
- 언어는 `ko`, `en`, 카테고리는 `infra`, `ai`, `dev`, `cs`, `free`만 허용한다.
- slug는 언어와 컬렉션 안에서 고유해야 한다.
- 공개 MDX는 신뢰된 작성자가 검토한 경우에만 `trusted: true`를 명시한다.
- 이미지 경로는 `media/` 아래 상대 경로만 허용한다. 경로 탈출, 절대 경로, URL은 거부한다.

파이프라인은 승인 항목과 그 항목이 참조한 이미지만 생성 캐시에 복사한다. 오류가 있으면 기존 캐시를 교체하기 전에 실패한다.

Pages CMS rich-text 편집기가 임의 Astro 컴포넌트를 포함한 MDX를 무손실 왕복 편집한다고 가정하지 않는다. MDX는 코드 검토 방식으로 운영한다.

## 커버와 프로필 편집

- **Blog posts**의 `cover`는 블로그 목록 썸네일에 사용한다. `heroImage`는 글 상세 상단 이미지이며 `heroAlt`에 대체 텍스트를 입력한다.
- **Projects**의 `cover`는 포트폴리오의 프로젝트 카드와 프로젝트 상세 상단에 사용한다.
- **Projects**의 대표 노출 순서는 `featuredOrder`(작은 값 우선)로 지정한다. `metrics`, `architectureSteps`, `ownership`, `caseStudies`는 프로젝트 상세의 핵심 수치, 시스템 흐름, 기여 범위, 작업 기록에 각각 표시된다.
- **Projects**의 `gallery`에는 여러 이미지를 선택할 수 있다. `service`에서 서비스 목적, 사용자 흐름, 기술 도식을 편집한다. `service.screen`은 선택 항목이며, 추가할 경우 이미지, 대체 텍스트, 캡션을 입력한다.
- 본문 이미지는 `/content-media/` 아래 공개 URL을 사용한다. 예를 들어 `/content-media/project/screen.png`의 원본은 비공개 저장소의 `media/project/screen.png`에 저장한다. 승인된 콘텐츠의 본문과 이미지 필드가 참조한 파일만 복사하며, 참조한 이미지가 없으면 배포가 실패한다.
- **Profile**은 `data/profile.json`을 편집한다. `ko`와 `en`에서 각각 소개, 이미지, 이미지 대체 텍스트 등을 관리한다. 프로필 파일이 있으면 `approved: true`여야 배포가 진행된다. 저장 전에 공개할 개인정보와 연락처인지 확인한다.
- 공개 글이나 프로필을 저장한 뒤 GitHub Actions에서 배포 성공을 확인하고, 실제 페이지에서 변경 사항을 확인한다.

과거 공개 Git 커밋에 포함됐던 샘플 초안과 이미지는 현재 트리에서 삭제했지만 Git 이력에는 남는다. 이력 재작성이나 강제 푸시는 수행하지 않았다.
