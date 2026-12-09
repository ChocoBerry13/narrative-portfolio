# 조소연 내러티브 기획 포트폴리오 · V4 연속 탐사

V2 보존 브랜치 502d7ec를 기준으로, V2의 공개 내용과 V3의 확인된 시각 자산을 조합했다. 새 V4 입구는 dist/index.html이다. 이전 V2 입구는 dist/v2-reference.html로 남겼다.

## 실행

```bash
python3 -m http.server 8000 --directory dist
```

브라우저에서 http://localhost:8000/ 을 연다. 정적 HTML, CSS, JavaScript로 실행되며 설치 과정이 없다.

## 편집

- tools/build_v4.py는 기존 dist/data/content.json의 작품·영화적 장면·작업 정보를 읽고 현재 dist/index.html을 생성한다.
- 공개 문서 CTA는 dist/data/v4-links.json에 둔다. 원본 PDF나 첨부된 핸드오프 전체는 웹 루트에 넣지 않는다.
- dist/v4.css는 지도 위치, 전시 레이아웃과 반응형 흐름을 정의한다.
- dist/v4.js는 동일 영역 미리보기와 고정, 키보드 동작, 현재 주제 표시와 짧은 등장 효과를 처리한다. 지도 링크와 정보 원문은 HTML에도 있다.

문구나 구조를 바꾼 뒤 `python3 tools/build_v4.py`를 실행한다. 이 저장소의 기존 GitHub Pages 루트와 별도로 V4 실행 루트는 dist다.
