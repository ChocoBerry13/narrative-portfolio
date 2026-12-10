# V4.1 디자인 및 탐색

- 기준 소스는 develop/v4의 1911eb4b679bc27f99e4065fde32890ce062d250이다. 기존 공개 사이트의 Sites 버전 9와 원래 주소를 보존한다.
- tools/build_v4.py에서 기존 장·작품 데이터를 유지하며 얇은 프레임·리본·승인 스티커·나침반 복귀·장별 탐색을 통합했다. HTML은 생성 결과이며 python3 tools/build_v4.py로 다시 생성한다.
- dist/v41.css와 dist/v41.js는 대주제별 정보의 크기와 355ms 슬라이드를 적용한다. 제목, 스티커, 본문은 0/35/55ms 차로 시작한다. 링크는 기본 해시 이동을 유지하고, 스크롤은 문서에서 일어난다.
- SELF_INTRO_ORIGINAL.html은 입력 ZIP에서 0바이트였다. preview/index.html의 네 편을 기존 dist/source.html과 문단별 대조한 결과 모두 일치해, 동일한 28문단을 dist/data/v41-essays.json에 옮겼다. 기획 관점의 답변과 기존 PDF는 함께 보존한다.
- 지도 13개 링크, 외부 문서 링크, 작품 6개 HTML 블록은 기준본과 같고, 특히 야옹이는 못말려! 내용·조작을 유지했다.
- 대표작 3종에 같은 소개 규격을 적용하면서 각 작품의 장면 비중은 다르게 유지했다. 자료실은 대표 자료 3종의 표지와 승인 스티커를 우선 배치했다.
- 로컬 확인은 python3 -m http.server 8000 --directory dist 실행 후 http://localhost:8000/에서 한다. 공개 배포는 승인 이후 별도로 진행한다.
