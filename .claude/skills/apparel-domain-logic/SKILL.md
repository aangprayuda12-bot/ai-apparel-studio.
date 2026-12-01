---
name: apparel-domain-logic
description: Domain rules for garments, print placements, printing methods (DTF, DTG, Screen Printing, Embroidery), and non-destructive mockup/production workflows.
---

# Apparel & Print Production Domain Skill

## Garment & Placement Rules
- Garments: T-Shirt, Hoodie, Sweatshirt, Jersey, Long Sleeve, Tank Top, Custom.
- Fits: Oversized, Regular, Boxy, Slim, Custom.
- Placements: Left Chest, Center Chest, Full Front, Full Back, Sleeve, Front + Back, Neck Print, Bottom Hem, Shoulder, Custom.
- Multiple placements must be stored as independent placement zones within a single DesignDocument.

## Printing Method Conditional Specs
Only render settings relevant to the selected method:
1. DTF: Print dimensions, transparent background check, transfer film profile.
2. DTG: Fabric composition/garment type, platen print area, pretreatment/ink profile.
3. Screen Printing: Color count limit, spot color mapping, color separation preview, halftone LPI/angle, trapping tolerance.
4. Embroidery: Stitch preparation, thread color count, max hoop area, digitizing requirement.

## Integrity Rules
- Mockup Studio: Must composite the actual active layers from DesignDocument. Never regenerate artwork when switching views or garment colors.
- Production Center: Use honest statuses (Draft, Technically Prepared, Needs Review, Production Validated). Never mark as Production Validated without vendor/machine verification.
