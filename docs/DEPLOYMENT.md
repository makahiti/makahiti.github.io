# 배포

GitHub Actions는 공개 코드와 private `makahiti/blog-content`를 별도로 checkout하고 다음 순서로 실패 안전하게 처리한다.

1. `npm ci`
2. 콘텐츠 및 타입 검사
3. 단위 테스트
4. 승인 콘텐츠 빌드와 Pagefind 생성
5. 공개 산출물 및 내부 링크 검사
6. GitHub Pages 아티팩트 업로드와 배포

## 필요한 GitHub 설정

1. private `makahiti/blog-content` 저장소 생성 또는 기존 저장소 확인
2. 해당 저장소에만 `Contents: Read` 권한을 가진 fine-grained PAT 또는 GitHub App 설치 토큰 준비
3. 공개 저장소 Actions secret `CONTENT_REPO_TOKEN` 등록
4. 콘텐츠 저장소가 `repository_dispatch`의 `content-updated` 이벤트를 보내도록 구성
5. Giscus 앱과 Discussions 활성화 후 Actions variables `PUBLIC_GISCUS_REPO_ID`, `PUBLIC_GISCUS_CATEGORY_ID` 등록

초기 단일 운영자는 만료 기간과 저장소 범위를 제한한 fine-grained PAT가 단순하다. 여러 저장소·운영자가 생기거나 토큰 자동 회전이 필요하면 GitHub App이 더 적합하다. 비신뢰 PR에는 credential을 노출하지 않는다.

Actions checkout은 공식 major tag를 사용한다. 공급망 SHA 고정은 실제 사용할 릴리스 커밋을 검증한 뒤 수행해야 하며 확인하지 않은 SHA를 임의로 기록하지 않는다.
