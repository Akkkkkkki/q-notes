---
name: unslop
description: Remove AI writing tells from q-notes prose (posts, drafts, excerpts, PR text) without changing what it claims. Use when asked to "unslop", "humanize", "de-AI", or tighten a post or passage in this repo.
---

# Unslop (q-notes)

This is q-notes' version of the `unslop` skill from Lauren Tan's pstack (MIT, see
`LICENSE.pstack`). The rules live in `research/human-voice.md`, which the drafter and
ship gate already load. This skill runs them on demand. Keep the rules there, not here.

## Process

1. Read `research/human-voice.md` §3 and §4, and `research/voice.md` (Never and Rhythm
   notes).
2. For a post with an open PR, read its Claim ledger and Author Kernel. Every claim,
   number, date, source, hedge and Claim Ledger ID must survive the edit unchanged.
3. Work each language on its own, from the top down.
   - Structure (§3.26, §3.33–3.35): read only the first sentence of each paragraph.
     Cut what a reader wouldn't miss and sentences about the piece. Move each example
     next to its claim.
   - Sentences (§3.27–3.32): who does what, subject and verb early, every "this"
     named, no staged reveals.
   - Words (§3.14–3.25, §3.36, §3.37): the pattern sweep.
4. For a post, run `node scripts/content-gate.mjs <file>` and clear what it reports.
5. Ask once: "What here would make a reader think a model wrote it?" Fix what's left.
6. Report what changed in a few lines.

## Never

- Add an opinion, scene, first-person line or change-of-mind story the author didn't
  supply. Unslop's "add soul" step is replaced by `research/human-voice.md` §3.5.
- Insert a short paragraph, joke or aside to vary the rhythm (§1, "Manufactured
  burstiness").
- Fix one language by translating the other's wording. Check parity by claim, not by
  sentence.
- Weaken or strengthen a hedge while cutting filler. A hedge that carries the author's
  doubt stays at its strength.
- Replace a dash with a colon (§3.14).
- Name an actor the source doesn't name (§3.28). If the sentence can't say who, ask.

A wording-only edit to a reviewed draft is claim-preserving and doesn't need a fresh
critic pass (`AGENTS.md`). If an edit changes a claim, say so, because then it does.
