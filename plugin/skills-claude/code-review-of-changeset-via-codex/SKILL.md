---
name: code-review-of-changeset-via-codex
description: Use instead of code-review-of-changeset whenever the user, or another skill such as implement, wants a changeset reviewed. Runs the same two-axis review through a single Codex session.
---

Run the `code-review-of-changeset` review through Codex. Do not invoke `code-review-of-changeset` itself.

## Process

### 1. Pin the fixed point and find the spec

Read [the upstream skill](../../skills/mattpocock-skills/engineering/code-review-of-changeset/SKILL.md) and follow **only its steps 1 and 2** (including asking the user whenever it says to ask). The result is a validated fixed point, both diff commands (the diff and the untracked files), the commit list, and either the spec (path or fetched contents) or "no spec available".

### 2. Launch one Codex session

Write the prompt below to a temporary file, filling in the results of step 1, then run from the repository root, in the background:

```bash
codex exec -s read-only --output-last-message <output-file> - < <prompt-file>
```

Use a single session only. Never `resume` it or launch a second one.

Prompt:

```text
Invoke the `code-review-of-changeset` skill. If that skill is not available, or the Sol model is not available for sub-agents, fail the request and state the reason; do not review without them.

Steps 1 and 2 of the skill are already done. Skip them and start at step 3, using these results:

- Fixed point: <fixed point>
- Diff commands: <diff command>; <untracked files command>
- Commits: <commit list>
- Spec: <spec path or contents, or "no spec available: skip the Spec sub-agent and say so in the report">

Dispatch both sub-agents from this session using the Sol model, and coordinate them yourself. Make no changes to the repository. Reply with the aggregated report that step 5 of the skill describes.
```

### 3. Relay the result

When Codex finishes, read the output file and give its contents verbatim as your response, keeping `## Standards` and `## Spec` separate. Add no commentary, reranking, or verification of your own.

If Codex fails or returns nothing, say so plainly with the reason Codex gave. Do not fall back to a review by Claude.
