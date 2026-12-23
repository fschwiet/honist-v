---
name: streamlined-setup-matt-pocock-skills
description: 'Configure this repo for the engineering skills using one fixed set of choices: local-markdown issue tracker, default triage labels, single- or multi-context domain docs to match the repo. Overwrites any earlier setup and renames a legacy CONTEXT.md glossary to GLOSSARY.md. Run once per repo, and again when these skills change.'
disable-model-invocation: true
---

# Streamlined Setup Matt Pocock Skills

Write the per-repo configuration the engineering skills assume. This skill produces the same artifacts as `/setup-matt-pocock-skills`, plus a `CODING_STANDARDS.md` if there is none, but every choice is fixed in advance, except that the domain docs layout follows the repo. It asks nothing and overwrites whatever an earlier setup left behind.

**Ask no questions. Inspect only what the steps below need. Apart from the glossary migration in step 2, write only the files named below, using the exact text given. Do not commit.**

## The fixed configuration

| Decision           | Value                                                          |
| ------------------ | -------------------------------------------------------------- |
| Issue tracker      | Local markdown files under `docs/matt-pocock/`                 |
| Triage labels      | The five canonical roles, each used verbatim as its own label  |
| Domain docs        | Multi-context if `GLOSSARY-MAP.md` exists, else single-context |
| Agent instructions | `AGENTS.md`, with `CLAUDE.md` importing it                     |
| Coding standards   | `CODING_STANDARDS.md` at the repo root                         |

Apart from the domain docs layout, never adapt these to the repo. A repo with a GitHub remote still gets the local-markdown tracker. A monorepo without a `GLOSSARY-MAP.md` is still single-context.

## 1. Gate on a clean working tree

The skill overwrites files without asking, so the user's ability to review the diff is the only safety net. Protect it.

Run `git rev-parse --is-inside-work-tree`. If it fails, stop:

> Not a git repository. This skill overwrites files and relies on `git diff` for review. Run it inside a repo.

Run `git status --porcelain`. If the output is non-empty, stop:

> Working tree is not clean. Commit or stash your changes, then re-run this skill so its edits land in a reviewable diff on their own.

Untracked files count as dirty. Do not offer to stash, and do not proceed on the user's say-so; they can stash and re-run.

## 2. Migrate a legacy glossary

The glossary used to live in `CONTEXT.md`, with `CONTEXT-MAP.md` listing several of them. The engineering skills now read only `GLOSSARY.md` and `GLOSSARY-MAP.md`, so a glossary left under its old name is invisible to them.

1. Find every tracked `CONTEXT.md` and `CONTEXT-MAP.md`, at any depth, outside `docs/matt-pocock/`. If there are none, go to step 3.
2. Read each one. Migrate it if it defines domain terms, or maps files that do. Leave anything else alone, such as an agent context file that `CLAUDE.md` imports or links to.
3. If the new name already exists beside any file you would migrate, stop before changing anything:

   > Both `<old path>` and `<new path>` exist. Merge them into `<new path>`, commit, then re-run this skill.

4. `git mv` each file to its new name in the same directory.
5. Update every reference to a migrated file across the tracked files: the map's links, ADRs, agent instructions, docs and code comments. Finished features under `docs/matt-pocock/` and changelogs are historical records, so they keep the old name.

Completion criterion: every remaining mention of `CONTEXT.md` or `CONTEXT-MAP.md` in the tracked files is in a historical record, refers to a file you deliberately left alone, or is in a file step 3 or 4 overwrites.

## 3. Write the config docs

Copy these three templates to `docs/agents/`, creating the directory if needed. Copy them **verbatim** — no per-repo tailoring, no rewrapping. Overwrite the destination if it already exists.

| Template                                           | Destination                    |
| -------------------------------------------------- | ------------------------------ |
| [issue-tracker-local.md](./issue-tracker-local.md) | `docs/agents/issue-tracker.md` |
| [domain.md](./domain.md)                           | `docs/agents/domain.md`        |
| [triage-labels.md](./triage-labels.md)             | `docs/agents/triage-labels.md` |

Write `triage-labels.md` unconditionally, whether or not the `triage` skill is installed.

Leave every other file in `docs/agents/` alone. Do not create `docs/matt-pocock/`, `GLOSSARY.md`, or `docs/adr/`; the skills that own those create them when they first have something to put there.

If there is no `CODING_STANDARDS.md` at the repo root, copy [CODING_STANDARDS.md](./CODING_STANDARDS.md) there verbatim. If there is one, leave it untouched: it holds the repo's own standards, not configuration.

## 4. Point AGENTS.md and CLAUDE.md at the config

This is the exact block. Write it character for character, replacing only `<domain docs layout>`.

```markdown
## Agent skills

### Issue tracker

Issues, specs, and wayfinder maps live as markdown files under `docs/matt-pocock/`. See `docs/agents/issue-tracker.md`.

Once a feature is built and all its tickets are resolved, its files under `docs/matt-pocock/` are historical records. Don't rely on them, reference them from code or docs, or update them. Rely on the code, `GLOSSARY.md` and `docs/adr/` instead.

### Triage labels

The five canonical triage roles, used verbatim as `Status:` values. See `docs/agents/triage-labels.md`.

### Domain docs

<domain docs layout> See `docs/agents/domain.md`.

### Coding standards

Record every coding standard in `CODING_STANDARDS.md`, not here. Code review enforces it.
```

Replace `<domain docs layout>` with one of these lines, depending on whether `GLOSSARY-MAP.md` exists at the repo root now that step 2 is done:

- It exists: ``Multi-context: `GLOSSARY-MAP.md` at the repo root points to each context's `GLOSSARY.md`. Repo-wide ADRs are in `docs/adr/`.``
- It doesn't: ``Single-context: `GLOSSARY.md` and `docs/adr/` at the repo root.``

**In `AGENTS.md`:** if an `## Agent skills` section already exists, replace it in place — same position in the file, surrounding sections untouched. Otherwise append the block at the end. If `AGENTS.md` doesn't exist, create it containing the block alone, with no `#` heading above it.

**In `CLAUDE.md`:**

- If `CLAUDE.md` is a symlink to `AGENTS.md`, leave it completely alone. It is already the alias; writing through the link would clobber `AGENTS.md`.
- Otherwise, if it contains an `## Agent skills` section, delete that section. An earlier setup put it there, and two live copies of this configuration can disagree. Leave the rest of the file untouched.
- Otherwise, if it does not already import `AGENTS.md`, add `@AGENTS.md` as the first line, followed by a blank line.
- If `CLAUDE.md` does not exist, create it containing exactly `@AGENTS.md`.

## 5. Report

List the files written, then stop:

> Wrote `docs/agents/issue-tracker.md`, `docs/agents/domain.md`, `docs/agents/triage-labels.md`, `AGENTS.md`, `CLAUDE.md`. Renamed `CONTEXT.md` to `GLOSSARY.md` and updated its references in `<files>`. Review with `git status` and `git diff HEAD`, and commit when you're happy.

If you created `CODING_STANDARDS.md`, add it to the list, and add:

> `CODING_STANDARDS.md` has no standards in it yet. Code review reads only that file, so move any standards documented elsewhere into it, or link to them from it.

Name only the files you actually touched, and drop the rename sentence if step 2 migrated nothing. Don't commit, and don't summarise the configuration back — the diff shows it.
