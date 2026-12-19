# 두더지 마구 잡기 Implementation Plan

**Goal:** 한 판에 몇 마리든 잡고, 꼴찌는 방해꾼이 되는 두더지 게임으로 바꾼다.
**Architecture:** 판 규칙은 순수 함수 `mole/rules.js`, TV `mole/index.html`, 폰 `mole/phone.html`, 연결 `mole/net.js`, 그림 `mole/mole.js`. 폰에도 두더지를 그린다.
**Spec:** docs/superpowers/specs/2026-12-19-mole-frenzy-design.md

## Review Focus
- 빨리 두드리는 30명: 소식은 1초에 8번까지만 보낸다.
- 아무도 못 잡은 판, 모두 0마리: 그래도 정해진 수가 남고 우승자가 나온다.
- 늦게 도착한 누름: 막 들어간 폭탄·가짜로 벌을 주지 않는다.
- 방해꾼 20명이 한꺼번에 누름: 차례를 세워 모두 한 번씩 올린다.
- 그만 → 바로 다시 시작: 예전 판의 시계가 새 판을 건드리지 않는다.

## Tasks
- [x] 1. `rules.js`: `targets(n)`, `kindOf(i,total)`, `newRound(sids,kind,speed,now,rand)`, `tap(r,sid,hole,now)`, `fake(r,sid,hole,now)`, `step(r,now,rand)`, `rank(r,connected)`, `isOver(r,now)` — 시험 먼저 (`node mole/test/rules.test.js`)
- [x] 2. `lib/` 넣기, `net.js` 연결 오류 알림
- [x] 3. `mole.js`: 황금·폭탄·콧수염·어둠 속 눈
- [x] 4. `index.html`(TV), `phone.html`(폰)
- [x] 5. 화면 시험 두 개 고쳐 돌리기, README·게임방 카드, 올리기
