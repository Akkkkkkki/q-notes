# Voiceprint

> Current workflow (#147): confirmed preferences and explicit author adoption remain in
> force. Automated mining/retelling, target entry counts, timed deletion, and conversion
> of a single correction into a permanent rule are deferred. Preserve existing records.
> Legacy Desk endpoints may still append raw choices; this prompt change does not alter
> those endpoints. They are records, not automatically adopted rules. Private examples
> must follow #142 rather than being stored in public Git. The current pipeline and
> routines 03/04/05 take precedence over historical maintenance instructions below.

How the author actually sounds and what they actually believe — the file that keeps
"easy to publish" from drifting into "generic to read." Defined in
[`docs/companion-vision.md`](../docs/companion-vision.md) §4.1.

Consumers: the **drafter** reads this before writing (verbatim spine, never-list); the
**ship gate** enforces the never-list and questions untraceable opinions; the
**interviewer** mines Stances for mirror questions; the **gardener** proposes additions
monthly under `## Proposed`. This file is about how Q sounds; `research/positions.md`
tracks what Q has adopted (`docs/pipeline.md` §10) — a hypothesis the author adopts on a
draft PR goes there, not here.

Rules: the author may edit anything, anytime — this file commits directly to `main`.
Automations only ever *propose* (bottom section) and never promote their own proposals.
Keep every entry to one line. If an entry stops being true, delete it; a stale
voiceprint is worse than none.

Source annotation: every proposed entry carries a date and a source tag —
`chat observation`, `voice sample`, `interview`, `retell`, `A/B choice`,
`read-aloud mark`, or `published piece`. Entries from spoken sources (chat, voice memos,
retells) add `spoken register`: they capture word choice and stance, but their syntax
gets adapted before use in prose — chat is raw material, not copy. `published piece` is
for a structural/phrasing pattern the gardener finds by rereading the archive itself
(`automations/05-gardener.md` §3) with no chat/interview/inbox/A-B/read-aloud record
behind it — cite the post(s) it was found in. Promoted entries may keep the tag or drop
it; proposals must have one.

`A/B choice` and `read-aloud mark` records land here automatically when the author taps
on the Desk (Publish tab) — they are records of author decisions, not automation
proposals. They start raw ("chose B — …" / "不会这么说：…"); the ship gate and gardener
refine them into rules, and promotion stays the author's move like everything else.

## Stances

Positions taken in public, one line each, with the post that took them. A good stance is
falsifiable and a little uncomfortable — something a smart reader could disagree with.
Format: `- <claim in one line>. (post: <slug or "unpublished">)`. Uncomment a line below and
make it yours, or delete it; these are scaffolding drawn from your own feedback, not adopted
positions. Aim for ~8–10 live entries.

<!-- - 企业 AI 的难点不在 demo，而在组织如何吸收新能力。(post: unpublished) -->
<!-- - 咨询业真正稀缺的不是产出物，而是判断、背书和推动组织改变的能力。(post: consulting-barbell) -->
<!-- - Agent 让个人行动变便宜，但也会放大组织里没人负责的灰区。(post: agent-coordination-debt) -->
<!-- 2026-06-11 — Example: Most BI requests are liability transfers, not information needs. (cite the post once published) -->

## Signature moves

Phrasings, structures, and openings that are characteristically the author's. One line each;
name the move so the drafter can reuse it on purpose. Uncomment and adapt, or delete.

<!-- - Enter an abstract point from a concrete work scene ("一个团队突然多了五个内部工具，但没人知道哪个该留下") -->
<!-- - Translate an industry buzzword into its less flattering mechanism ("这其实是在把责任转移给流程") -->
<!-- - Keep a trace of earned doubt: state the judgment, then "我不确定这个判断完全对，但我越来越觉得……" -->
<!-- Example: naming the unflattering mechanism behind a polite request ("免责, not dashboards") -->
<!-- Example: ending on a falsifiable prediction with a date attached -->

## Never

Words, framings, and hedges the author would not use. The ship gate flags these.

- Fancy Latinate words where a plain one carries the same meaning — write "absorb," not "metabolise"; "two-tier," not "bifurcated."
- Insider jargon used unironically and undefined — "the read-across," "harness-engineered," "rebated to billable hours" — say it plainly or define it once.
- Clever one-off metaphors that sound smart but add nothing a plain word wouldn't (e.g. "internal weather" for office politics). Reused keyword metaphors are the exception — coin them on purpose, then reuse.
- Vocabulary doing the work that insight should — if a sentence's only payload is its phrasing, cut or replace it.
- Uncontracted English in running prose — "do not"/"it is" everywhere reads robotic; write "doesn't"/"it's" and expand only for deliberate emphasis.
- Give the judgment or objection directly. Q finds “the honest version / answer / counterpoint”, “坦诚的答案” and “诚实的反方” stiff as paragraph openers (#165). In #149 she chose “And if I'm honest…” when admitting her own jealousy. Keep that distinction when editing a personal admission.
- Template slots reused across posts — the fixed "Here is the prediction: by the end of 20XX..." closer frame, or any opening/closing framing repeated from the last three posts.
- Rhetorical-question volleys — a run of questions nobody answers; ask at most one unanswered question per post.
- LLM lexicon: delve, underscore (verb), intricate, crucial, pivotal, robust, landscape, leverage (verb), "it's important to note". 中文对应：值得注意的是、综上所述、进行/作为/基于 等空转词、三句排比、升华句。
- Fabricated intellectual autobiography — "I used to think...", "I've come to think...", "I changed my mind...", "what convinced me was..." — unless the author's material actually contains that change-of-mind story (`docs/pipeline.md` §10).

<!-- Example: "delve", "in today's fast-paced world", "it's important to note" -->
<!-- Example: hedging both sides so thoroughly the piece takes no position -->

## Rhythm notes

Sentence-level texture, per language and for the 中英 mix.

- Plain words carry the weight; reserve a coined term for an idea the piece reuses, and define it on first use.
- Short sentences by default; break any sentence that stacks multiple clauses, parentheticals, or numbers. Length is earned only when walking through one mechanism.
- Em-dash discipline: cap at roughly one per 150 words (about half the density of early drafts). An em-dash is not the default way to close a sentence with a "reveal" — use a period, or a comma with "and"/"but". Use a colon, not a dash, to introduce a definition or explanation. Reserve — / —— for genuine mid-sentence appositive lists (e.g. "the consulting business model — utilization targets, leverage ratios, the pyramid itself — flowed downstream"). In Chinese, don't mirror English dash placement mechanically; 。/，/而/但/因为/也就是说 usually read more naturally than ——.
- "It is not X. It is Y." and "What X actually means/looks like is..." are signature moves, not defaults — stacking them every paragraph turns emphasis into noise. Mix in plain direct statements.
- Italics for emphasis (*word*) should be earned: reserve for direct quotes, a coined/glossary term on first use, and titles. Don't italicize a word purely for dramatic stress.
- Ration the mic-drops: "It is not X. It is Y." at most once per post; aphorism closers at most one per section, and let at least two sections end on plain information.
- Lumpy rhythm on purpose: vary paragraph length (one very short, one genuinely long), don't give every section the same claim → evidence → punchline shape. Uniform rhythm is the most machine-detectable property of a text.
- 中文版从论点重写，不从英文句子翻译；先拆欧化骨架（万能动词、"在……的情况下"、前置长定语、多余的"被"），多用句号少用分号；口语词不往欧化句上撒，结构对了语气自然。
- Full playbook with the talk test and pre-publish human pass: `research/human-voice.md`.

<!-- Example: short declaratives for claims; longer sentences only when walking through a mechanism -->

## Proposed (gardener)

Monthly candidates mined from interview answers, published pieces, the voice-samples
corpus (`research/voice-samples/`), retell comparisons, and the month's A/B choices and
read-aloud marks. Promote a line up into its section or delete it; entries untouched
for two months get deleted by the gardener.

- 2026-07-17 (chat observation — spoken register, confirm before promoting) Stance: 博客声音的目标是"像人写的"先于"像我写的"；可以偶尔口语和幽默，但不轻浮。
- 2026-07-17 (chat observation) Rhythm: 中英自然混排——中文句里嵌英文词组（放下 ego / take a step back / best practice），写作中可保留但节制。
- 2026-07-17 (chat observation) Rhythm: 商量式口吻与叠词（"要不我们换个思路""多互动互动"），不是指令式。
- 2026-07-17 (chat observation) Move: 反馈先给结论、短句收尾、不解释过度（"目前的还是有些生硬。请继续调查。"）。
- 2026-08-05 (A/B choice, PR #58) Never（中文）: 破折号能用逗号就用逗号。作者选了 zh 结尾的 B 之后专门提出来："can you please make sure to avoid using dash here it could simply be replaced by a comma"。破折号做戏剧性停顿是中文里最重的机器味之一，整篇适用，不只是被引的那一句。
- 2026-08-05 (A/B choice, PR #58) Move: 开头要落在一个具体的对象上，别用"X 这个词被到处乱用"这类泛化设定——三个选项里作者挑了唯一点名提问的那个（"here's the question nobody's answering: what actually makes a game 'AI-native'?"），并且评价是"A and B are too generic. C is only slightly better"：连被选中的那个都还不够具体。
- 2026-08-05 (A/B choice, PR #58) Move: 结尾不要把整篇收窄到一个技术取舍上。作者对被选中的 en 结尾的评语："that already seems very narrow because AI native games can actually mean so many different things far more than game assets generation." 机制层面的收束要给，但要让读者看见这个话题比被讨论的那一维大。
- 2026-08-05 (interview 2026-07-20-taste-beyond-creatives; taken in public in post: taste-is-a-bet) Stance: Judgment applies a standard that already exists; taste is a call with no wrong answer at the time, settled only once people gradually converge on one — the two get collapsed into one word but they aren't the same skill.
- 2026-08-05 (inbox spark 2026-07-17, spoken register — realized verbatim in post: taste-is-a-bet, zh) Move: Repeat an overused buzzword three times in a row, unpunctuated, to perform its own emptiness before defining a sharper replacement ("taste taste taste" / "品味品味品味地念"). Distinct from the "translate a buzzword into its mechanism" example already scaffolded in Signature moves above — this one enacts the cliché rather than decoding it.
- 2026-09-01 (interview 2026-08-05-chip-design-agents-buy-trust-with-physics-not-permission Q1; taken in public in post: verification-gate-needs-a-name) Stance: A verification gate is theater until someone can actually get fired for skipping it — the checklist, the sign-off, the "please review this" are decoration around that one fact.
- 2026-09-01 (interview 2026-08-05-chip-design-agents-buy-trust-with-physics-not-permission Q2, spoken register — realized verbatim in post: verification-gate-needs-a-name, zh: 一团乱麻) Move: "a disastrously messy, entangled myth" — a vivid firsthand collapse-description, transcreated rather than translated literally.
- 2026-09-01 (published piece: ai-native-game-is-a-test, both languages — no chat/interview/inbox/A-B/read-aloud record behind it) Move: Isolate a single-sentence verdict as its own bare paragraph, no supporting clause or transition, to crystallize the argument right before the counterpoint paragraph. "Averaging is the opposite of taste." / 取平均，恰恰是品味的反面。 Distinct from the "It is not X. It is Y." reveal already scaffolded above — this is one flat verdict, not a two-part construction.
- 2026-10-03 (A/B choice, PR #149) en opening: chose A — “"I keep running into products wearing "具身智能," or embodied intelligence, like a sticker, and it's starting to bug me."”
- 2026-10-03 (A/B choice, PR #149) en closer: chose A — “"And if I'm honest, there's a small sense of jealousy in there too: I don't want to make the claims that inflate a bubble. They obviously w…”
