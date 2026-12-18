# Intent

This file helps rebuild Honist-V, a plugin for Claude and Codex where I collect skills, hooks and other agent components.

For imported material it records where it came from, the last import, and what I changed and why, so it can be re-imported and my changes reapplied. For my own skills it records what they depend on, so they can be updated after an import.

## How to re-import

Make these commits in order, so the original code, the formatting and my changes stay separate:

1. **Import.** Copy the upstream files without any modifications. Put the upstream commit hash in the commit message.
2. **Format.** Run this project's automatic formatting on the imported content and commit that alone. The Matt Pocock and oh-my-openagent folders are deliberately excluded from formatting and linting, because linting imported content is noisy. Keep them excluded; they get no formatting commit.
3. **Reapply.** Add commits that reapply the changes listed below, then update dependent skills.

As part of the import, update this file: the import date, the upstream hash and the commits made. It only needs to track commits since the most recent import.

## Keeping this file up to date

When changing an imported or own skill, update the matching entry here in a follow-up commit. Add the hash of the commit that made the change to the entry's commit list, keeping the earlier hashes. Do not replace them. The hashes let someone find every commit that shaped a behavior. For imported material, keep only commits made since the most recent import, because an import overwrites the earlier ones; drop older hashes when re-importing. Hashes for my own skills are kept. Create a new entry if the change is not covered by an existing one.

## Imported: Matt Pocock's skills

- **Repository:** <https://github.com/mattpocock/skills>
- **Last imported:** 2026-09-19
- **Commit:** `c55ee46073ed923f86ce59a5eb3b6d895095d1b7`
- **Import commit here:** `b3e0f53`
- **Copied:** `skills/engineering/` and `skills/productivity/` into `plugin/skills/mattpocock-skills/`

### Changes to reapply: Matt Pocock's skills

- **Rename `code-review` to `code-review-of-changeset`** (`563d2ea`, `04261a2`). It should only trigger on source code changes, not on specs or other documentation. It stops on a documentation-only diff, looks for specs under `docs/` only, and skips the Spec sub-agent when there is no spec. `tdd` refers to the new name.
- **Replace `setup-matt-pocock-skills` with my streamlined setup** (`642e298`). Delete the upstream skill and point `to-spec`, `to-tickets`, `triage`, `wayfinder` and the engineering README at `streamlined-setup-matt-pocock-skills`.
- **Keep tickets in `docs/matt-pocock/`, not `.scratch/`** (`642e298`, `d58d33c`). Applies to `to-tickets` and `ask-matt`.
- **`to-tickets` does not quiz me** (`642e298`). It publishes the breakdown directly.
- **`wayfinder` commits its work** (`642e298`). Research agents commit their findings on the current branch, not a `research/` branch. Charting and each resolved ticket end with a commit. Drop the warning about other sessions editing the tracker.
- **`grill-with-docs` stops after grilling** (`9ebfe88`). It must not write a spec or other plan until I ask, for example with `/to-spec`.
- **Update `ask-matt`** (`d58d33c`) to name `code-review-of-changeset` and the streamlined setup.
- **Catalog metadata** (`abf0ed7`, `3094050`). Adjust the `grill-with-docs` display name and description, and list `sync-skills-openai-yaml` in the productivity README, linked as `../../sync-skills-openai-yaml/SKILL.md`.
- **`implement`** is kept as my own version. See [My own skills](#my-own-skills).

## Imported: oh-my-openagent

- **Repository:** <https://github.com/code-yeongyu/oh-my-openagent>
- **Last imported:** 2026-12-17
- **Commit:** `94b8fa985e92d7a5854e67b853adec26a2ead820`
- **Import commit here:** `a57d326`
- **Copied:** `packages/shared-skills/skills/coding-agent-sessions/` into `plugin/skills/oh-my-openagent/`

### Changes to reapply: oh-my-openagent

- **`coding-agent-sessions` is user-invoked only** (`026e426`), with a much shorter description. Set this in both `SKILL.md` and `agents/openai.yaml`.

## Imported: claude-code-no-email

- **Repository:** <https://github.com/AlexErrant/claude-code-no-email>
- **Last imported:** 2026-10-28
- **Commit:** `930d0b2cfabdc41feffb9f15ef0e981259d1e856`
- **Import commit here:** `1e8c5d7`
- **Copied:** `.claude/skills/no-email/hooks/register.ts` to `plugin/claude-only-hooks/no-email.ts`

### Changes to reapply: claude-code-no-email

- **Attribution** (`1e8c5d7`). Add the source and MIT copyright header, apply this repository's formatting, and list the module in `plugin/claude-only-hooks/hooks.json`. It strips my account email from Claude's context.

## My own skills

| Skill | What it does | Depends on imported skills |
| --- | --- | --- |
| `implement` | Has sub-agents implement tickets one at a time, then verifies, reviews and resolves them. | Matt Pocock: uses the tickets and specs made by `to-tickets` and `to-spec`, plus `tdd` and `code-review-of-changeset`. |
| `code-review-of-changeset-via-codex` (Claude only) | Runs the changeset review in one Codex session. | Matt Pocock: follows the numbered steps of `code-review-of-changeset`. |
| `streamlined-setup-matt-pocock-skills` | Configures a repository with my fixed choices, without asking questions. | Matt Pocock: stands in for `setup-matt-pocock-skills` and carries edited copies of its templates. |
| `consolidate-adrs` | Reconciles the ADRs with the current design. | Matt Pocock: `domain-modeling`, `grilling`. |
| `retire-provisional-documents` | Removes provisional documents, keeping durable terms and decisions. | Matt Pocock: `domain-modeling`, `grilling`, and the `docs/matt-pocock/` location. |
| `sync-skills-openai-yaml` | Syncs each skill's `agents/openai.yaml` with its `SKILL.md`. | Matt Pocock: uses `ask-matt/agents/openai.yaml` as its reference. |
| `sniff-coding-standards` (Codex only) | Reports where files describe or reference coding standards. | None. |
| `publish-branch` (this repository only) | Verifies, bumps the version and pushes `main`. | None. |

### `implement`

It started as Matt Pocock's `implement` (`plugin/skills/mattpocock-skills/engineering/implement/`), and an import will overwrite it. Keep my version, even if upstream offers a replacement. What it must do:

- Orchestrate: one sub-agent per unblocked ticket, one at a time (`05d1c91`, `14bbe62`).
- Each sub-agent uses `/tdd` where possible, runs the relevant checks, marks its ticket `ready-for-review` and commits (`05d1c91`).
- Run the full verification pipeline, then review from the starting commit, then verify again (`05d1c91`).
- Only then mark tickets `resolved`, and the spec too once all its tickets are (`05d1c91`, `8e4ac1f`).
- Address all real and reasonable concerns from the review, including review smells, rather than passing on them (`cb403ed`, `7f79e35`).
- Claude reviews with `code-review-of-changeset-via-codex`; other agents use `code-review-of-changeset` (`b9a4e39`).
- Work without stopping to ask me questions; report them instead (`45e702f`).

### `streamlined-setup-matt-pocock-skills`

After an import, compare its templates with the upstream setup templates. My choices:

- Local markdown tracker in `docs/matt-pocock/`, default triage labels, single-context domain docs.
- Instructions go in `AGENTS.md`, which `CLAUDE.md` imports.
- Commit tracker changes, including every wayfinder operation (`81e150f`).
- Add a `ready-for-review` label, which `implement` uses (`3865481`).
