# 이 저장소의 Claude 스킬

이 폴더의 스킬은 이 저장소에서 Claude Code 세션을 열면 자동으로 불러와진다.

## Superpowers (obra/superpowers)
- 출처: https://github.com/obra/superpowers (커밋 22f0b46)
- 라이선스: MIT, `SUPERPOWERS-LICENSE` 참고
- 포함한 스킬: brainstorming, writing-plans, executing-plans, systematic-debugging,
  test-driven-development, verification-before-completion, subagent-driven-development,
  dispatching-parallel-agents, requesting-code-review, receiving-code-review,
  using-git-worktrees, finishing-a-development-branch, writing-skills,
  using-superpowers, diagnosing-superpowers
- 참고: 원본 플러그인의 SessionStart 훅은 넣지 않았다. 스킬은 필요할 때 이름(`/brainstorming` 등)으로 부르거나 Claude가 상황에 맞게 골라 쓴다.

## Caveman (직접 만든 한국어 버전)
- `/caveman` 또는 "케이브맨 모드"라고 하면 켜지고, "케이브맨 꺼"라고 하면 꺼진다.
- 생각은 그대로 하고 답만 짧게 한다.

## Ponytail (DietrichGebert/ponytail)
- 출처: https://github.com/DietrichGebert/ponytail (커밋 4b36f09)
- 라이선스: MIT, `PONYTAIL-LICENSE` 참고
- 하는 일: "게으른 선배 개발자"처럼 꼭 필요한 만큼만 코드를 짜게 한다. 검증·보안·오류 처리는 줄이지 않는다.
- 포함한 스킬: ponytail(`/ponytail lite|full|ultra`), ponytail-review(바뀐 코드 검사),
  ponytail-audit(저장소 전체 검사), ponytail-debt(`shortcut:` 메모 모으기), ponytail-gain(효과 표), ponytail-help(도움말),
  ponytail-task-to-pr(이름으로 부를 때만 동작. PR을 열고 GitHub GraphQL을 써서 클라우드 창에서는 막힐 수 있다)
- 항상 켜기: 원본은 훅으로 매 세션 켜지지만, 여기서는 CLAUDE.md의 한 줄로 대신한다. 상단 표시줄(band)은 넣지 않았다.
- 끄기: "stop ponytail" 또는 "normal mode".
