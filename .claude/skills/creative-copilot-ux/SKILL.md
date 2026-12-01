---
name: creative-copilot-ux
description: Governs AI Creative Copilot behavior, Indonesian/English bilingual support, targeted non-destructive revisions, and workflow state machine approvals.
---

# AI Creative Copilot & Workflow Skill

## Bilingual & Natural Language Standard
- Default UI language: Indonesian with an instant ID / EN toggle.
- Copilot must parse casual Indonesian creative briefs into structured specs (garment, fit, placement, mood, density, palette).
- Distinguish clearly between User Selected, AI Recommended, and Still Undecided fields. Ask concise clarifying questions when critical specs are ambiguous.

## Targeted Non-Destructive Revisions
- When a user requests a localized change (e.g., "tulisan terlalu besar", "ganti warna merah jadi abu-abu"), emit a targeted patch operation on the specific DesignLayer / DesignObject.
- NEVER regenerate the entire illustration or reset unrelated layers for a localized edit.

## Workflow State Machine
Explicit states: Draft -> Analyzing -> Awaiting Clarification -> Awaiting Approval -> Generating -> Processing -> Completed | Failed | Cancelled.
- Support configurable human-in-the-loop approval gates (Require Approval vs Auto-Continue).
