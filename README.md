# 우리 반 게임방

교실 큰 화면과 학생 폰으로 함께 하는 게임 모음이에요.

- 첫 화면(`index.html`): 게임 고르기 메뉴. 새 게임은 `GAMES` 목록에 한 줄 추가해요.
- 동물 썰매 대회(`sled/`): 폰을 기울여 조종하는 3D 썰매 레이스. 최대 24명.
  - `sled/index.html`은 `src/sled/` 파일을 `src/sled/build.py`로 한 파일에 합친 결과예요.
- 의자 찾아 달려라(`chair/`): 2D 교실 마당에 흩어진 의자! 노래가 나오면 폰 화살표(또는 기울이기)로 돌아다니며 춤추고, 선생님이 멈추면(버튼·스페이스바) 빈 의자로 달려가 앉아요. 선생님이 고른 MP3 노래도 느렸다 빨랐다 바뀌어요. 최대 40명. 한 컴퓨터 탭끼리 시험: 주소 끝에 `?local`.
- 동물 얼음땡(`tag/`): 술래를 피해 달리다 폰 가운데 "얼음!" 버튼, 친구가 닿으면 "땡!". 술래가 닿으면 술래가 바뀌고, 시간이 끝나면 마지막 술래가 벌칙 춤(룰렛). 꾸미기 7가지 종류, 춤 8가지. `src/tag/index.html` → `src/tag/build.py`로 `tag/index.html`을 만들어요.
  - `chair/index.html`은 `src/chair/index.html`을 `src/chair/build.py`로 합친 결과예요 (라이브러리는 `src/sled/lib/` 것을 같이 써요).
  - 같은 컴퓨터 탭끼리 시험하려면 주소 끝에 `?local`을 붙여요.
- 교실 올림픽(`olympic/`): TV(`index.html`)에 3D 경기장, 모둠 태블릿(`tablet.html`)은 TV의 모둠별 QR로 들어와요. 최대 6모둠, 8경기(놀이 경기 → 퀴즈 경기). 문제는 `olympic/questions.js`만 고치면 돼요. 연결은 `net.js`(PeerJS, `?local`이면 같은 컴퓨터 탭끼리).
