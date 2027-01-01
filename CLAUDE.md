# animal-sled: 교실용 게임 모음

## 폴더와 빌드
- 게임마다 원본은 `src/<게임>/index.html`이고, 같은 폴더의 `build.py`가 `src/sled/lib/`의 라이브러리(three.min.js r128, peerjs.min.js, qrcode.min.js)를 합쳐 `<게임>/index.html` 한 파일로 만든다. `src`에 build.py가 있는 게임: chair, claw, ding, dinorun, dragon, escape, foodchain, hide, mars(목소리는 `voice.py`, 끝까지 시험은 `node play.test.js`), mole(TV `index.html`과 폰 `phone.html` 둘), monster, mugunghwa, plane, ring, rocket, shark, sled, snow, sub, tag.
- 고칠 때는 `src/<게임>/index.html`만 고치고, `src/<게임>`에서 `python build.py`를 돌려 결과 파일을 만든다. **원본과 결과 파일을 함께 커밋한다.**
- 게임은 인터넷 없이 파일 하나로 돌아가야 한다. 실행 중에 외부 파일을 불러오지 않는다.
- 종이비행기 졸업 비행(`plane`): 주소에 `?art`를 붙여야만 캐릭터 그림을 쓰고, 기본은 3D 화면이다. 그림 연동은 쓰지 않고 3D 화면을 유지한다. 테스트는 `?tv&local`로 열고 "연습 봇 5명" → "날리기!"로 한다(코스를 "짧게"로 하면 빨리 끝난다).

## 3D 그래픽 규칙
- **새 3D 물건**은 Kenney 무료 3D 모형(https://kenney.nl, CC0)에서 먼저 찾는다. Mini Characters(사람), Cube Pets(동물), Nature Kit(자연), Watercraft Kit(배). Kenney에 없는 것(돌고래, 범고래, 오리 등)만 코드로 만든다.
- **이미 코드로 만든 물건은 바꾸지 않는다.** 사용자가 요청할 때만 바꾼다.
- 모형을 내려받기 전에 묶음 이름과 크기를 알리고 허락을 받는다. 모형은 빌드할 때 HTML 안에 넣고, 실제로 쓰는 것만 넣는다.

## 올리기
- main 브랜치에 바로 커밋하고 push한다.
- GitHub 로그인이 필요할 수 있으니 push는 백그라운드 셸이 아니라 사용자가 볼 수 있는 터미널에서 한다.

## 포니테일
- 코드를 짤 때는 항상 포니테일(`ponytail` 스킬) full 모드로 한다. 사용자가 "stop ponytail" 또는 "normal mode"라고 하면 끈다.
