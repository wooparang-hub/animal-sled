---
name: canva-geurim
description: 캔바로 게임 그림(배경, 캐릭터, 표지, 물건)을 그릴 때 사용. 묻지 않고 끝까지 그려서 게임에 넣는다. "그림 그려", "캔바로", "표지 만들어", 새 게임에 그림이 필요할 때.
allowed-tools: mcp__Canva__generate-image, mcp__Canva__get-generate-image-job, mcp__Canva__create-design, mcp__Canva__get-create-design-async-job, mcp__Canva__edit-design-v2, mcp__Canva__read-design, mcp__Canva__remove-background, mcp__Canva__upscale-image, mcp__Canva__get-upscale-image-job, mcp__Canva__export-design, mcp__Canva__get-export-formats, mcp__Canva__get-assets, mcp__Canva__search-designs, mcp__Canva__help
---

# 캔바 그림 그리기

사용자가 정한 것(2027-01-01): **캔바로 그림 그릴 때는 묻지 않는다.** "그릴까요?", "이걸로 할까요?" 없이 그리고, 고르고, 게임에 넣은 뒤 결과만 짧게 알린다.

## 순서
1. `generate-image`로 그린다. 여러 장이면 한꺼번에 부탁하고 `get-generate-image-job`으로 기다린다.
2. 그림을 직접 보고 고른다. 이상한 손, 글자처럼 생긴 무늬, 잘린 곳이 있으면 다시 그린다.
3. 캐릭터와 물건은 `remove-background`로 배경을 지운다.
4. 새 디자인 한 개에 한 쪽씩 놓고 `export-design`으로 내려받는다.
5. webp로 줄여 `src/<게임>/img/`에 넣는다. 배경은 1600x900, 캐릭터는 560x560쯤.

## 그림 취향
- 게임방 표지(`<게임>/thumb.jpg`, 960x540)는 파스텔 수채화. 그림 속에 글자는 넣지 않는다.
- 어두운 바탕에 네온, 반짝이 범벅 같은 "AI 티"는 피한다.
- 같은 캐릭터는 모든 장면에서 생김새를 똑같이 적어 부탁한다.

## 이것만은 먼저 물어본다
사용자가 전에 만든 디자인을 고치거나 지우기, 남에게 공유하거나 공개하기, 돈이 더 드는 일, 실제 아이들 사진 쓰기.
