---
name: implement
description: "Implement a piece of work based on a spec or set of tickets."
disable-model-invocation: true
---

Remember the starting commit so it can be passed as the starting point of a later review.

Orchestrate the implementation of the tickets given by the user. Have a subagent implement the next unblocked ticket one at a time until all tickets are implemented. Start every subagent with a fresh context, not a fork of this conversation. Delegate all hands-on work to them, including debugging and fixing the issues raised by verification and review. Work independently and assume the user is not available for asking questions. When questions arrise mention them in the output as you go without stopping and again in your final response. If the user is happens to be available they may interject.

The subagent should use /tdd where possible and check their work with stages of the verification pipeline relevant to their work (including at least formatting, linting and testing as outlined in the project's context). Before returning the agent should update the ticket with `Status: ready-for-review` and commit their work .

Once all tickets have been committed as ready-for-review run the full verification pipeline and address any issues it raises.

When the full verification pipeline passes use the review skill (if the current agent is Claude, `/code-review-of-changeset-via-codex`; otherwise `/code-review-of-changeset`) to review the work, indicating the starting commit and the tickets that were implemented. Address all real and reasonable concerns from the review, including review smells.

Repeat the full verification pipeline once issues indicated by the review are addressed.

When the review's issues are addressed and the full verification pipeline passes update the ticket's `**Status:**` field to `resolved`.

Then check every ticket in the feature's `issues/` directory (the directory containing the implemented tickets, or the one belonging to the spec if a spec was given). If all of them are `resolved` and a `spec.md` exists in the feature directory, update the spec's `Status:` field to `resolved` as well. If some tickets are not resolved, or there is no `spec.md`, make no spec changes.

Commit the changes to the current branch.
