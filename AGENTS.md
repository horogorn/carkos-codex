# Repository Instructions

Before making any project change, read [PROJECT_MANUAL.md](./PROJECT_MANUAL.md) and [HANDOFF.md](./HANDOFF.md). [HANDOFF.md](./HANDOFF.md) is the live status, the backlog, and the exchange protocol between Google AI Studio sessions and the engineering team.

For every edit to code, HTML, CSS, assets, dependencies, commands, or documentation:

1. Inspect direct callers and imports.
2. Preserve public APIs and frozen file contracts unless the user explicitly requests otherwise.
3. Use explicit relative ES module paths with `.js`.
4. Avoid circular imports.
5. Run focused syntax and browser verification.
6. Update [PROJECT_MANUAL.md](./PROJECT_MANUAL.md), including its date and change log, in the same edit.
7. Pixel changes need the owner's approval for that pull request. The default is still to preserve coordinates, colors, and formulas. An approved art pass may change pixels and must keep the dithered glyph-pixel raster unless the owner asks for literal ASCII.
8. Human-authorship firewall: the owner writes all shipped lore, captions, and art direction. If a string is required and the copy is missing, use clearly flagged `[PLACEHOLDER]` text.
9. Never merge to `main`, force-push, or delete branches without the owner's explicit approval.
