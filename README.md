# 우리 반 게임방

교실 큰 화면과 학생 폰으로 함께 하는 게임 모음이에요.

- 첫 화면(`index.html`): 게임 고르기 메뉴. 새 게임은 `GAMES` 목록에 한 줄 추가해요.
- 동물 썰매 대회(`sled/`): 폰을 기울여 조종하는 3D 썰매 레이스. 최대 24명.
  - `sled/index.html`은 `src/sled/` 파일을 `src/sled/build.py`로 한 파일에 합친 결과예요.
- 둥글게 의자 놀이(`chair/`): 3D 동물 친구들이 붕짝붕짝 노래(느렸다 빨랐다)에 맞춰 춤추며 돌다가, 선생님이 멈추면(스페이스바) 앉기 버튼! 표정도 바뀌어요. 최대 40명.
  - `chair/index.html`은 `src/chair/index.html`을 `src/chair/build.py`로 합친 결과예요 (라이브러리는 `src/sled/lib/` 것을 같이 써요).
  - 같은 컴퓨터 탭끼리 시험하려면 주소 끝에 `?local`을 붙여요.
