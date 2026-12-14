# Prose scroll wrapper element

Status: approved 2026-12-14, no code change.

> **This is a decision record.** Read it for why the wrapper stayed a `div`, never for what the
> kit does. `docs/architecture.md` is authoritative for that.

## Goal

The prose scroll wrapper stays `<div class="zl-prose__scroll" role="group" tabindex="0"
aria-label="Table|Code block">` and does not become a `<section>`. Consumers of the contract,
such as the binding's lint-disable comment, can cite a settled reason.

This supplements [`2026-11-02-prose-design.md`](2026-11-02-prose-design.md), which gives the
html-validate reasons for `group` over `<div role="region">`. It does not revise that record. It
covers `<section>`, which that record does not.

## Why not a `<section>`

- A `<section>` with an `aria-label` has the implicit role `region`, a landmark. A named `group`
  is not a landmark.
- `contract/prose.html` holds two `Table` wrappers and two `Code block` wrappers. html-validate's
  `unique-landmark` fails two landmarks in one file that share an `aria-label`.
- Numbering the labels would satisfy the rule, but it changes the text every binding must render.
- Each table and code block would join the landmark list, which crowds a screen reader's list
  of landmarks.

## Cost

In a binding, `jsx-a11y/no-noninteractive-tabindex` and `jsx-a11y/prefer-tag-over-role` fire on
the wrapper. A binding carries one disable comment for those two rules on that element.

## Consequence for consumers

Keep the one disable comment on the wrapper, and cite this record as the reason.
