# AI Apparel Design Studio — Project Brain

## 1. Identity & Isolation
- This is a standalone commercial fashion-tech creative platform (`AI Apparel Design Studio`).
- Completely isolated from any other projects or repositories.
- Core Principle: Users describe apparel ideas in natural Indonesian or English; the AI Creative Copilot translates intent into structured design operations without requiring prompt-engineering knowledge.

## 2. Tech Stack & Architecture
- Frontend: Next.js (App Router), React, TypeScript (Strict), Tailwind CSS.
- Editor Engine: Object-based layered canvas (Fabric.js + canonical Design Master Document JSON schema).
- Backend & DB: Next.js Server Routes / Modular Monolith, PostgreSQL + Prisma ORM, S3-compatible storage, Redis + BullMQ, Sharp.
- AI Layer: Provider Adapter pattern. Primary orchestrator: Anthropic Claude API. Image generation: Pluggable adapter. Never expose API keys to frontend.

## 3. Strict Development Rules
- Execute strictly one phase at a time. Never build ahead.
- Before coding any phase: inspect existing files, present a concise architecture & implementation plan, and identify missing decisions or technical risks.
- Never fake AI generation or production validation without real integrations.
- Keep components modular, clean, and strictly typed.

## 4. Active Skills
Always apply the skills inside `.claude/skills/`:
- `editorial-dark-ui`: Dark editorial fashion studio aesthetic, color tokens, typography, anti-SaaS rules.
- `apparel-domain-logic`: Garments, placements, printing methods (DTF, DTG, Screen Printing, Embroidery), mockup & production rules.
- `creative-copilot-ux`: Bilingual ID/EN workflow, targeted non-destructive edits, approval state machine.

## 5. Implementation Roadmap
- PHASE 1 (CURRENT): Foundation — Design system, Responsive App Shell, Navigation, Premium Editorial Dashboard, Initial Project Data Structure.
- PHASE 2: Brand Manager & Project Persistence.
- PHASE 3: Interactive 9-Step Create Design Wizard.
- PHASE 4: AI Provider Management & AI Creative Copilot.
- PHASE 5: Layered Design Editor & Canonical Master Document.
- PHASE 6: Mockup Studio.
- PHASE 7: Production Center.
- PHASE 8: QA, Security, Performance, Deployment.
