# V4.3 고정 전시 무대

복구 기준은 V4.2 커밋 `cea0ec194fb4e83d0cf605d2e764d6e94771dc2c` 및 Sites 공개 버전 10이다. V2의 실행본을 비교해 전역 챕터와 내부 선택을 분리했다. 화면 전체가 방향을 가진 420ms 슬라이드로 전환된다. PC 바깥 무대의 수직 휠 제스처만 챕터 이동에 쓰이며 경계에서의 패널 스크롤과 영상 조작은 분리된다.

세로형, 짧은 화면, 작은 CSS 뷰포트 및 동작 줄이기 환경은 자연 스크롤을 사용한다. 첫 진입은 월드맵이며 직접 작품 링크와 뒤로 가기를 지원한다. 작품과 주제 안의 소항목은 별도 페이지 진입 없이 같은 열람 영역에서 전환한다. 기존 상세 HTML 주소는 보존하고 메인 무대에서는 내용을 같은 패널에서 열람한다.

## 로컬 실행

- Python 3에 lxml을 설치한 뒤 `python3 tools/build_v4.py`로 재생성한다.
- `python3 -m http.server 8000 --directory dist`를 실행하고 `http://localhost:8000/`을 연다.
- 사이트를 생성하는 파일은 `tools/build_v4.py`, `tools/stage_layout.py`, `tools/cats_exhibit.py`다. `dist/v43.js`와 `dist/v43.css`가 무대와 열람 영역을 관리하며 기존 콘텐츠별 선택 코드는 `dist/v4.js`에 있다.
