---
name: updating-the-backlog
description: Use when adding, suggesting, sorting or reviewing ideas for Paperworld, when the user says "add this to the backlog" or "idea for later", or when docs/backlog.md may list work that is already done.
---

# Updating the Backlog

`docs/backlog.md` holds ideas that still need work. Every update does two things: add the new ideas, and clear out the finished ones.

## Steps

1. Read `docs/backlog.md`. If it is missing or empty, create it from the format below.
2. Check **every** existing idea against the current code, not just the ones related to the new ideas. Sort each one using the table below.
3. Check each new idea the same way, and look for an existing entry that already covers it. Merge overlapping ideas into one entry.
4. Write the file: add the new ideas and remove the finished ones. Leave uncertain ideas in place.
5. Ask about all the uncertain ideas together. For each, say what exists, what seems to be missing, and offer: remove it, keep it, or rewrite it to cover only what's left. Apply the answers.
6. Report what was added (and to which section), what was removed with the evidence for each, and what changed after the user's answers.

If the user gave no ideas, do the check on its own. Suggest new ideas only when asked, and add only the ones the user picks.

## Is it done?

Find the code that does it and read it. A commit message, a matching name or a TODO is a lead, not proof.

| What the code shows | Action |
|---|---|
| Everything the idea describes works and is reachable in the game | Remove it |
| Only part of it exists, or the code exists but nothing uses it | Ask |
| The idea is too vague to tell, or was solved a different way | Ask |
| No sign of it | Keep it |

## Sections

| Section | What belongs there |
|---|---|
| Quick Wins | Small, clear changes that fit in one sitting, such as a tweak, a fix or a bit of polish |
| Enhancements | Meaningful additions or improvements to what the game already has, needing some design or several files |
| Roadmap | Long-term ideas: new systems, new chapters, or anything that needs its own plan first |

Choose the section yourself from the size of the change in this codebase. If the user names a section, use that one.

## Format

```markdown
# Paperworld Backlog

## Quick Wins

- **Short name**: What changes for the player, in one or two sentences.

## Enhancements

## Roadmap
```

Keep all three headings, even when a section is empty. Keep the user's intent and any specifics they gave. Finished ideas are deleted, with no "Done" section or checkboxes, because git keeps the history.
