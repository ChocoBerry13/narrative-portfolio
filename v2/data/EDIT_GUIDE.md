# V2.4 이미지 및 대사 교체

- `content.json`을 수정한 뒤 브라우저를 새로 고칩니다. 파일을 직접 여는 대신 정적 서버에서 실행합니다.
- `dawn.characters`의 `image`, `alternate`, `lines`는 각 인물의 외형과 대사를 담습니다. 세 퀘스트의 `unlock`, `action`, `relationship`, `greeting`, `reward`를 독립적으로 편집할 수 있습니다.
- `tarot.cards`는 카드 이미지와 해석, `questions`는 일곱 질문입니다.
- `bot.scenes[].messages[]`에는 안정 ID, 화자, 종류, 정확한 대사와 출처를 유지합니다. 시스템에는 인장이 없고 모든 연구원에게 `bot.avatars.researcher`를 적용합니다. 제인 킴도 같은 값을 사용합니다.
- `creative.characters`의 삽화·분류·기여 설명과 `cases`의 두 대표 사건을 수정할 수 있습니다.
- 이미지 파일은 `assets/` 하위에 두고 상대 경로를 지정합니다. 새로운 파생 자산의 출처와 확인 상태는 `asset-provenance.json`, `asset_slots.json`에 기록합니다. 선택 연구실 배경 경로는 `asset_slots.json`의 `lab_background.path`입니다.
- `Replacement_Input.csv`는 수정 전달 양식입니다. 운영 렌더링에는 JSON을 사용합니다.
- `media-availability.json`의 `includeReviewAssets`는 검토용 파생 및 추출 이미지의 포함 여부를 지정합니다. 공개 GitHub 백업에는 사용 범위 확인 전인 두 폴더의 이미지가 빠져 있습니다. 전체 검토 ZIP에는 해당 자산과 활성 설정이 함께 들어 있습니다.
