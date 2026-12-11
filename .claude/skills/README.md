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
