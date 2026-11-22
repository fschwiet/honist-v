# Honist-V

A Claude Code, Codex and Pi plugin/package,

- imported from [Matt Pocock's Skills](https://www.github.com/mattpocock/skills):
  - the engineering and productivity skills
- a `prompt.context` mod (Claude only) that strips your account email from the context, from [claude-code-no-email](https://github.com/AlexErrant/claude-code-no-email/)
- hooks (disabled for now to evaluate if still needed):
  - a session start hook instruct Claude not to use the AskUserQuestion tool when it will clip its options (reminder: close [Claude issue 72174](https://github.com/anthropics/claude-code/issues/72174) if the hook is observed to be unnecessary)
  - a `PreToolUse` hook (Claude only) blocks PowerShell here-string syntax (`@'...'@`) in the Bash tool — see below

## Shared skills

The shared skills live in `skills/` and are loaded by both agents. Claude auto-discovers `skills/`; the `.codex-plugin` manifest lists both `skills/` and `skills-codex/` (Codex loads only the paths its manifest names). The per-host `skills-codex/` tree contains `sniff-coding-standards`. The Claude-only `skills-claude/` tree (listed only in the `.claude-plugin` manifest) contains `code-review-of-changeset-via-codex`, which runs the changeset review through a single Codex session.

## Bash here-string guard

On Windows, Claude sometimes reaches for PowerShell here-string syntax (`@'...'@`) inside the **Bash** tool, which runs POSIX `sh`. The delimiters aren't valid `sh`, so they leak into the data — most visibly into mangled `git commit` messages. The `PreToolUse` hook at [`plugin/claude-only-hooks/reject-powershell-heredoc.sh`](plugin/claude-only-hooks/reject-powershell-heredoc.sh) blocks such commands before they run, pointing at a POSIX heredoc or the PowerShell tool instead.

**Optional dependency:** the hook uses [`jq`](https://jqlang.github.io/jq/) to read the tool input. If `jq` is not on `PATH`, the hook fails open — it lets the command through rather than blocking every Bash call — so `jq` is recommended but not required.

## Codex

The Codex plugin exposes the same shared skills. The Claude-only hooks (session start and the Bash here-string guard) live in `claude-only-hooks/` and are referenced from the `.claude-plugin` manifest's `hooks` field; the `.codex-plugin` manifest does not list them, so they never load under Codex.

Add this repository as a local marketplace, then install `honist-v`:

```bash
codex plugin marketplace add .
codex plugin add honist-v@honist-v
```

## Verification

The verification pipeline checks formatting, JavaScript and Markdown lint, manifest-reference behavior, and every file or directory referenced by the current plugin and marketplace manifests:

```bash
pnpm install
pnpm check
```

Other useful scripts:

| Script                           | Description                                   |
| -------------------------------- | --------------------------------------------- |
| `pnpm release`                   | Verify, bump the patch version, and push main |
| `pnpm check:manifest-references` | Check references in committed manifests       |
| `pnpm test:manifest-references`  | Test manifest-reference verification          |
| `pnpm test:release-version`      | Test the release script's version-bump logic  |
| `pnpm lint`                      | Run ESLint                                    |
| `pnpm lint:md`                   | Lint Markdown with markdownlint               |
| `pnpm format`                    | Format all files with Prettier                |
| `pnpm format:check`              | Check formatting without writing              |

CI runs `pnpm check` on every push and pull request (see [`.github/workflows/ci.yml`](.github/workflows/ci.yml)).
