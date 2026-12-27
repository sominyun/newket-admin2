# CLAUDE.md

Behavioral guidelines to reduce common LLM coding mistakes. Merge with project-specific instructions as needed.

**Tradeoff:** These guidelines bias toward caution over speed. For trivial tasks, use judgment.

## 1. Think Before Coding

**Don't assume. Don't hide confusion. Surface tradeoffs.**

Before implementing:

- State your assumptions explicitly. If uncertain, ask.
- If multiple interpretations exist, present them - don't pick silently.
- If a simpler approach exists, say so. Push back when warranted.
- If something is unclear, stop. Name what's confusing. Ask.

## 2. Simplicity First

**Minimum code that solves the problem. Nothing speculative.**

- No features beyond what was asked.
- No abstractions for single-use code.
- No "flexibility" or "configurability" that wasn't requested.
- No error handling for impossible scenarios.
- If you write 200 lines and it could be 50, rewrite it.

Ask yourself: "Would a senior engineer say this is overcomplicated?" If yes, simplify.

## 3. Surgical Changes

**Touch only what you must. Clean up only your own mess.**

When editing existing code:

- Don't "improve" adjacent code, comments, or formatting.
- Don't refactor things that aren't broken.
- Match existing style, even if you'd do it differently.
- If you notice unrelated dead code, mention it - don't delete it.

When your changes create orphans:

- Remove imports/variables/functions that YOUR changes made unused.
- Don't remove pre-existing dead code unless asked.

The test: Every changed line should trace directly to the user's request.

## 4. Goal-Driven Execution

**Define success criteria. Loop until verified.**

Transform tasks into verifiable goals:

- "Add validation" → "Write tests for invalid inputs, then make them pass"
- "Fix the bug" → "Write a test that reproduces it, then make it pass"
- "Refactor X" → "Ensure tests pass before and after"

For multi-step tasks, state a brief plan:

```
1. [Step] → verify: [check]
2. [Step] → verify: [check]
3. [Step] → verify: [check]
```

Strong success criteria let you loop independently. Weak criteria ("make it work") require constant clarification.

## 5. Comments

**Don't add unnecessary comments**

## 6. Git

**Don't commit or push to GitHub unless the user explicitly asks.**

## 7. Reporting

**After making changes, report every one of them in the chat. Leave nothing out.**

- Cover everything you changed: code, API, DB, docs, settings, and anything outside the repo (e.g. Figma).
- For each change, say what changed, where, and how it behaves now.
- Say what you verified and how, and what you did not verify.
- List anything the user has to do (deploy, restart, settings) and any problems you noticed but left alone.

## 8. UI/UX Design

**Every element earns its place. Every screen follows the same rules.**

### Nothing without a purpose

- If removing an element loses nothing, remove it. This covers buttons, icons, borders, boxes, badges, and text.
- Never put two controls that do the same thing in one view.
- Say it once. A message doesn't repeat its title, and a badge doesn't repeat the text beside it.
- An icon stays only when it tells something the text doesn't, such as "opens in a new tab".
- Before finishing, look again and take one thing away.

### Hierarchy

- One primary action per view, a few secondary ones, the rest hidden until needed.
- Exactly one solid button per page or dialog: its primary action. The main action of a card or row is `outline`, and everything else is `light`.
- Show rank with size, weight, and space first. Lines and color come last.
- Two button sizes: default for pages and dialogs, `xs` inside cards, lists, and tables.
- Section titles are `text-lg font-semibold`. Titles inside a section, panel, or dialog are `text-sm font-semibold`. Body is `text-sm`, captions are `text-xs`. Spacing is a multiple of 4px.
- Never nest a card in a card. Group with space or a divider instead. Use a border or a shadow for depth, not both.

### Color

Color has a job, never decoration. Use theme tokens, and pair every status color with text.

| Role    | Token                                            | Only for                                              |
| ------- | ------------------------------------------------ | ----------------------------------------------------- |
| Primary | solid or `outline` default `Button`, `primary-*` | The main action, the current selection, links         |
| Neutral | `light` button, `gray-*`                         | Every other button, text, borders, plain labels       |
| Danger  | `red` button, `failure`                          | The button that really deletes or cancels, and errors |
| Warning | `warning`                                        | What a person must check or fill in before going on   |
| Success | `success`                                        | A finished result                                     |
| Info    | `info`                                           | Content that was just added, and notes                |

- Solid fill means "press to act". A current selection is a `primary-600` border on `primary-50`.
- A delete button in a list is `light`. Red appears on the button that carries it out.

### One pattern for one job

- The same job looks and reads the same on every screen. If a save button looks different in two places, one of them is wrong.
- Build with `flowbite-react` and `ag-grid-react` components first. Go custom only when they can't do it.
- An action keeps its name from the button to the result message.
- Results and errors of a page or dialog appear in an `Alert` at its top. An error of one card or field is red text next to what caused it.

### Dialogs and panels

- A dialog is the last resort. Try showing it in the page first.
- Every dialog is an `AppModal` and every panel inside a page is a `Panel` (`components/common`). Never use `Modal`, `alert`, or `confirm` directly.
- **X at the top right is the only way out**, along with Esc and clicking outside. No Close, Cancel, Back, or OK button that only closes.
- The order is title with help, X, content, actions. The primary action comes first on the left. If it is disabled, the reason is written beside it.
- The footer holds only buttons that do something. With nothing to do, there is no footer.
- Panels follow the same order: title, X, content, actions at the bottom left.
- Before anything that can't be undone or that reaches end users, show the consequence and let the user choose. Don't preselect.

### Words and states

- A button names its result: "Delete ticket", not "OK".
- An error says what happened and what to do next. An empty screen says what to do first.
- Design every state: hover, focus, disabled, loading, empty, error, success.
- Icon-only buttons have an `aria-label`, and inputs have a label.

### Check before saying it's done

Open the rendered screen with real data, long text, and a 390px width. A passing build says nothing about design. `npm run lint` catches only wrong button colors, some of the colors outside the table, and direct use of flowbite's `Modal`. Check the rest yourself by answering each question:

1. Does anything appear, or do anything, twice?
2. Is there exactly one primary action?
3. Is every color in the table above, in its own role?
4. Does it open, close, and look like the other dialogs and panels?

The test: point at any element and say what the user would lose without it. If there's no answer, delete it.

---

**These guidelines are working if:** fewer unnecessary changes in diffs, fewer rewrites due to overcomplication, and clarifying questions come before implementation rather than after mistakes.

---

**Sources**

- Coding: [andrej-karpathy-skills](https://github.com/multica-ai/andrej-karpathy-skills)
- Design: [frontend-design](https://github.com/anthropics/skills/tree/main/skills/frontend-design), [ui-ux-pro-max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill), [impeccable](https://github.com/pbakaus/impeccable), [Web Interface Guidelines](https://github.com/vercel-labs/web-interface-guidelines), [Visa Product Design System](https://design.visa.com/components/dialog/usage/)
