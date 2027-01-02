# Human-voice playbook (EN + 中文)

Why our published posts read as machine-written, and the concrete habits that prevent
it. This is about sounding *human*, not about imitating one specific persona — the
voiceprint (`research/voice.md`) handles the author's identity; this file handles the
baseline texture any human writer has and current drafts lack.

Consumers: the **drafter** runs the human pass (§4) as a revision step on every draft,
in both languages; the **ship gate** spot-checks against the tells in §1 and flags hits
as advisory questions, same as other voice flags. The author edits this file freely.

The one-line version: **don't let a sentence through unless it's the way you'd say it
to a smart friend.** Everything below is that rule, made checkable.

## 1. Diagnosis — the tells in our own published posts

These are quoted from posts live on the site as of July 2026. None of them is "wrong."
The problem is the density: each device appears in every section of every post, which
produces the even, airless rhythm readers clock as machine writing.

**The corrective pivot, stacked.** "It is not X. It is Y." and its cousins:

> "This was not a large jump in intelligence. It was a reduction in wasted movement."
> "That is not a clean victory or a clean warning. It is a bottleneck migration."
> "That is not glamorous. It is also where a lot of leverage will sit."

One per post is emphasis. One per section is a metronome. This construction is now a
documented signature of LLM prose — models reach for it no matter the prompt.

**Every paragraph lands an aphorism.** "Some speed is fake." "Cheap code is not useful
when it creates expensive cleanup." "Agents do not remove the work of reviewing and
combining changes. They send more work there." Each is fine alone. When every second
paragraph closes with a mic-drop line, none of them drops. Humans save the punch for
the one place it matters and let the rest of the prose just carry information.

**No contractions, ever.** The English posts say "do not," "cannot," "it is," "that
is" throughout. No human essayist writes this way; even formal writers contract in
running prose. This alone accounts for much of the stiffness.

**Template slots.** The closer "Here is the prediction: by the end of 2027..." appears
nearly verbatim across posts. The prediction is good editorial policy; the fixed frame
around it is a template a reader notices by the second post.

**Rhetorical-question volleys.** "How often did a task wait for a refactor? How often
did two competing designs go to a human? How many PRs were stopped early?" Humans ask
one question and answer it. A run of unanswered questions is a model filling space.

**Uniform burstiness.** Paragraphs run 1–3 sentences each, sections all follow the same
claim → evidence → aphorism shape, sentence lengths cluster tightly. Human prose is
lumpy: an aside, a long winding sentence, a two-word paragraph. Predictable rhythm at
every scale is the single most machine-detectable property of a text.

**Nobody home.** Across the recent posts the author appears exactly once ("I expect").
No scene, no firsthand detail, no "I watched a team do exactly this," no earned doubt.
The posts read as very good literature reviews — because that's what they are. This is
the root cause, not a style bug: **`research/voice.md` is still empty scaffolding**
(every stance and signature move is commented out), so the drafter has no human
material to carry and fills the space with competent synthesis. Style rules below help,
but nothing substitutes for the author's stances, phrases, and firsthand details
actually existing in the voiceprint and interview answers.

**Manufactured burstiness.** The inverse failure of uniform rhythm: a deliberately planted
two-word paragraph, a scheduled dry joke, an aside inserted to satisfy a rhythm count rather
than because it occurred naturally. Once a rule like "vary the paragraph lengths" or "one or
two casual touches" is read as a quota to fill, the model writes *to* the quota — which
produces its own tell, just as detectable as the uniform prose it was meant to fix. §3 rules
3 and 6 exist as diagnostics for exactly this reason: they describe what to notice, not what
to insert (`docs/material-form.md` §5).

**The dash swapped for a colon.** The em-dash cap worked, and the staged reveal it
targeted moved to the colon. Mid-sentence colons run at about one per 137 words across
the English posts, more often than the cap allows dashes. The three densest posts are all
from August 2026, at one per 68 to 93 words, and the PR #149 draft runs one per 88. That
PR's body records how it happens. It cleared a dash warning by converting dash pairs "to
colons/periods", and converted all six Chinese dashes the same way, though
`research/voice.md` asks for a comma there. "The flattening does real work: for a pitch
deck, for a headline" is the old dash reveal with different punctuation.

**Fabricated intellectual autobiography.** A different failure the tells above don't catch,
because the prose is clean and the scene isn't invented — the *mental history* is. A real
draft (PR #62) wrote: "I used to buy that story. What actually forces a gate like this, I've
come to think..." The interview behind it had strong material — a line about verification
theater, a client codebase that turned into "a disastrously messy entangled myth," an
explicit "I don't know hardware" boundary — but no author-supplied "I used to believe X, then
changed my mind" story. The sentence reads as a human voice; it is synthetic authorship. See
`docs/pipeline.md` §10 for the ownership model this feeds.

**中文版的对应问题。** 中文版语法干净，但骨架仍是英文：句序、段落节奏、每段结尾的
金句位置都与英文版一一对应，读起来像高质量译文而不是中文写作。中文的"AI 味"
本质上就是翻译腔，病根在句子结构，不在用词：万能动词（进行 / 作出）、
"在……的情况下"式的介词架子、前置长定语、多余的"被"、逻辑每一步都靠"然而"
"因此"标出来（中文靠语序就够了），再加上和英文版完全同步的警句节奏与英文式的
分号冒号。一个已经踩过的坑：往欧化句子上撒"说白了""其实"之类的口语词治不了
翻译腔，只会更刻意——"公平地说"这种词本身就是 to be fair 的直译。

## 2. What the best tech blogs do differently

Practices worth borrowing, from writers whose blogs people actually read for pleasure.

- **Paul Graham / YC: write like you talk.** His stated method: write a normal draft,
  then interrogate every sentence — "Is this the way I'd say this if I were talking to
  a friend?" If not, replace it with what you'd say. He reads essays aloud before
  publishing and fixes anything that doesn't sound like conversation. Informal language
  is "the athletic clothing of ideas." Short words, contractions, direct address.
- **Ben Horowitz / a16z: personal experience as evidence.** Posts open with a story or
  a rap lyric and argue from "when I was CEO of Opsware, this happened." The authority
  comes from having been there, not from citation density. Data supports the scar
  tissue; it never replaces it.
- **Ben Thompson / Stratechery: first-person reasoning, shown.** Authoritative "I
  think" voice, strong opinions weakly held, and — crucially — he shows the reasoning
  path, including where he changed his mind or got it wrong before. Recurring named
  frameworks (Aggregation Theory) reward regular readers; that's our glossary-keyword
  move, validated.
- **Patrick McKenzie / Bits about Money: dry asides and ruthless specificity.** Humor
  lives in parenthetical asides and footnotes, never in the thesis. Claims come with
  named companies, real numbers, and "I did this myself" detail.
- **Julia Evans: honest confusion.** "I was confused about X for years; here's what
  finally made it click." Admitting confusion and delight is the most human register
  available to a technical writer, and it costs nothing in authority.
- **阮一峰（科技爱好者周刊）：短句、白话、第一人称。** 中文技术写作的常青样本：
  句子短，用词平，直接说"我觉得""我最近看到"，不排比，不升华，结尾常常就停在
  事实或一个具体链接上。可读性来自克制，不来自修辞。

The common thread: these writers are *present* in their prose (experience, doubt,
humor), and their rhythm is irregular because it follows thought, not template.

## 3. Borrowed practices, as rules

### Both languages

1. **The talk test is the master rule.** Every sentence must survive "would I say it
   this way to a smart friend?" Run the draft aloud (or subvocalize) once, end to end.
2. **Ration the signature moves.** Corrective pivot ("not X, but Y"): at most one per
   post. Aphorism/mic-drop closers: at most one per section, and at least two sections
   should end on plain information instead. Unanswered rhetorical questions: at most
   one per post.
3. **Rhythm is a diagnostic, not a quota.** Watch for paragraph lengths clustering,
   sentence lengths that don't vary, or every section sharing the same internal shape —
   that's uniform, machine-like rhythm, and the fix is to restructure the offending
   section. It is not a checklist to satisfy by inserting a planted one-sentence
   paragraph or a manufactured long one; a rhythm break that exists only to pass the
   diagnostic is itself a tell (§1, "Manufactured burstiness").
4. **No template slots.** A prediction is recorded only when the argument naturally
   produces a falsifiable one (`docs/material-form.md` §4) — never manufactured to fill an
   Essay slot. When one belongs, the framing sentence must differ from the last three
   posts. Same for openings.
5. **Person on the page — never faked.** Each piece should carry at least one
   first-person moment: a firsthand detail, an earned doubt ("我不确定这个判断完全对，
   但……"), a reaction to the evidence ("what surprised me in this paper was...").
   These must trace to author input, like every opinion. If the interview answers
   contain no such moment, that's an interview gap to flag in the PR body — **never
   invent a scene or anecdote**. A traceable "this is the part I find hard to believe"
   beats a fabricated client story every time. This extends to mental history: "I used
   to think...", "I've come to think...", "I changed my mind...", "what convinced me
   was...", "the correction came when..." are factual claims about the author's past
   beliefs, not sentence-level style — write them only when the source material
   actually contains that change-of-mind story (`docs/pipeline.md` §10).
6. **Casualness is noticed, not scheduled.** A light touch — an aside, a dry joke, a
   parenthetical — reads well where it occurs naturally; a piece with none can read
   stiff. But do not insert one to hit a count. A planted joke is worse than a missing
   one — it's the same manufactured-burstiness tell as a scheduled short paragraph (§1).

### English

7. **Contract by default.** "Doesn't," "it's," "that's," "won't." Expand only for
   deliberate emphasis (at most once or twice a piece).
8. **Plain connectives.** "But" and "so" over "however" and "therefore," including at
   sentence start.
9. **Kill the LLM lexicon.** Never: delve, underscore, intricate, crucial, pivotal,
   robust, landscape, leverage (verb), "it's important to note," "in today's
   fast-paced world." (Extends the voiceprint never-list.)

### 中文

10. **从想法重写，不从英文句子翻译。** 转写中文版时，先合上英文版，凭论点和事实
    清单重写；写完再对照检查 claim parity。句子结构与英文版对得越齐，翻译腔越重。
11. **拆链成饼。** 思果的比喻：英文长句是链条，环环相扣；中文是糕饼，一块一块。
    多用句号，分句短，靠语序衔接（中文重意合）。少用分号，冒号后面别挂一长串。
    句序能表达的逻辑，连接词直接删——不必每一步都写"然而""因此""此外"。
12. **过一遍欧化清单（余光中）。** 万能动词还原：进行研究→研究，作出反应→反应
    热烈；名词化还原为动词："有很多问题存在"→"问题很多"，"造成 98 人死亡"→
    "死了 98 人"；删介词架子："在……的情况下""当……的时候""基于""关于"；
    "被"字能省就省，受事可以直接做主语（"饭吃完了"）；慎用"之一""们""性"；
    前置长定语拆开或缩短（"只有在团队里待了很久的人才懂的部分"→"老成员才摸得清
    的角落"）。
13. **口语词不能撒。** "说白了""其实""换句话说"治不了翻译腔：欧化句子加口语词
    只会更刻意。先把句子改成中文骨架，语气自然就对了。语气词同理——结构对了才会
    偶尔自然出现，不当调味料加。也不排比、不升华：三句一组的排比和把技术观察拔高
    成人生道理的结尾，都是中文 AI 味的标志。结尾停在具体的预测、事实或问题上。

### Pattern sweep (adapted from unslop)

These rules come from the `unslop` skill in Lauren Tan's pstack, the prose pass behind
her poteto-mode workflow (MIT; notice in `.claude/skills/unslop/LICENSE.pstack`). Its
pattern list draws on the same Wikipedia catalogue as §1 and names tells §3 didn't. Where
a rule here overlaps one above, the rule above governs. Run the sweep once the content is
settled, on each language separately. It changes wording, never claims: every number,
source, hedge and Claim Ledger ID survives it.

14. **A colon introduces a list, a definition or an example.** Used as a mid-sentence
    reveal ("it does real work: for a pitch deck") it's the dash under another name.
    When you remove a dash, end the sentence or use a comma, as `research/voice.md`
    Rhythm notes already asks. Don't swap in a colon. 中文同理：去掉破折号时用逗号或
    句号，不要换成冒号。
15. **Say what happened, not how much it matters.** Cut "pivotal moment", "marks a
    shift", "setting the stage for", and trailing clauses like ", highlighting…",
    ", underscoring…", ", reflecting…" that attach importance without adding a fact.
16. **Name the source or cut the claim.** "Experts believe", "industry reports
    suggest", "studies show", 业内普遍认为, 有分析指出 get a named, linked source or go.
    This is the prose side of the research standard in `AGENTS.md`.
17. **Use "is" and "has".** "Serves as", "stands as", "acts as a", "boasts" and
    "features" avoid the plain verb. 中文的对应是"作为……而存在""扮演着……的角色"。
18. **Use the natural number.** Don't force three examples, three adjectives or three
    clauses because three sounds finished. §13's 不排比 is the same tell in Chinese.
19. **One name per thing.** Don't rotate synonyms (model, system, tool, agent) for one
    referent to avoid repeating a word. Repeating the noun is clearer.
20. **Say the concrete thing.** If a sentence says how something feels ("the data stays
    close at hand"), rewrite it as the mechanism, a number or an instruction. If it
    can't be restated that way, cut it. The same goes for abstract metaphor nouns
    (substrate, locus, nexus, wedge, vector, paradigm, bedrock) and the LLM words
    unslop lists beyond §3.9 (enhance, foster, garner, showcase, interplay, enduring,
    vibrant, utilize, facilitate, numerous). Glossary terms are the exception.
21. **Name the actor.** "The reviewer rejected the PR", not "the PR was rejected".
    Passive is fine when the actor is unknown or doesn't matter. §12's 被字能省就省 is
    the Chinese version.
22. **Replace the adverb with the fact.** "Significantly improves" becomes the measured
    change. "Runs quickly" becomes the number. An adverb the author actually said, like
    "honestly", stays.
23. **Cut filler and stacked hedges.** "In order to" becomes "to", "due to the fact
    that" becomes "because", and "it's worth noting that" goes. "Could potentially"
    becomes "could". One hedge per uncertainty. A hedge that carries the author's real
    doubt stays, and so does its strength (`docs/pipeline.md` §10).
24. **No formatting tells.** Use sentence-case headings and no decorative emoji. Bold
    only what a scanning reader needs, and don't write "**Label:** the label restated".
25. **No generic closer.** "Only time will tell", "the future looks bright", 未来可期
    and 让我们拭目以待 say nothing. End on the fact, detail or question the piece has
    (§3.4, `docs/material-form.md`).

**Not adopted from unslop, and why.**

- *"Adding soul."* Unslop tells the editor to have opinions, use "I" when it fits, vary
  rhythm and let some mess in. That's good advice for a writer editing their own text.
  Here a model edits the author's text, so the same moves produce invented positions,
  fabricated first person and manufactured burstiness (§1; §3.3, §3.5 and §3.6;
  `docs/pipeline.md` §10). Opinions and first person come only from author material, and
  rhythm stays a diagnostic. "Be specific" and "acknowledge complexity" survive only
  where the material supplies the specifics or the doubt.
- *No em dashes or parentheses at all.* The dash rule in `research/voice.md` Rhythm notes
  is the author's confirmed preference (about one per 150 words, appositive lists only),
  and §2 borrows the parenthetical aside on purpose. The author can tighten either one
  there. This file doesn't override it.
- *Straight quotes.* Chinese needs full-width “” and 「」, and Capture marks quotations
  with curly quotes. Leave quote style alone.

### Plain structure and sentences

The pattern sweep catches words and shapes a model favours. These rules work one level
up. They cover where the point sits in a piece, a paragraph and a sentence, and which
sentences shouldn't be there at all. They come from people who teach plain prose:
Joseph Williams's *Style: Lessons in Clarity and Grace*, Gopen and Swan's "The Science
of Scientific Writing", Orwell's "Politics and the English Language", Paul Graham's
"Write Simply", Steven Pinker's *The Sense of Style*, the GOV.UK style guide,
plainlanguage.gov, and for Chinese 胡适's 八事 and 汪曾祺 on language (Sources). The
"before" sentences are from our own posts. The "after" versions show the move and keep
the claim. They aren't edits to the published files.

Run these before the pattern sweep. A sentence you cut doesn't need its words fixed.

26. **Lead with the point.** The first sentence of a piece, a section and a paragraph
    says the thing that unit shows. It doesn't announce that something is coming. Test
    it by reading only the first sentence of every paragraph. If those sentences don't
    carry the argument, the points are buried in the middle. A sentence like "There are
    three reasons this matters" fails the test. The first reason passes it.
    plainlanguage.gov asks for the most important information first, and Williams puts a
    paragraph's point at the end of a short opening, then spends the rest backing it up.
    A personal piece can open on a scene instead (`AGENTS.md`). Then the scene is the
    point, and the same test applies to the paragraphs after it.
27. **Known things first, new things last.** Start a sentence with something the reader
    already has, such as the subject of the last sentence or a term already defined. End
    it on what's new, because readers put the weight at the end. Gopen and Swan: "Place
    in the stress position the 'new information' you want the reader to emphasize." Across
    a paragraph, keep the subjects on the same few things. Williams calls that the topic
    string. When every sentence starts on a different subject, the reader can't tell
    what the paragraph is about.
28. **Who does what.** Find the actor and the action. Make the actor the subject and the
    action the verb. Nouns built from verbs (Pinker borrows Helen Sword's name for them,
    "zombie nouns": implementation, consideration, adoption) hide both. §3.12 is the
    Chinese version.
    - Before (`consulting-barbell`): "What survives, and gets repriced upward, is
      judgment in genuinely novel situations, qualitative discernment, and the
      willingness to bear concentrated risk."
    - After, if the author confirms that clients are the ones paying: "Clients will pay
      more for judgment in genuinely novel situations, for qualitative discernment, and
      for the willingness to bear concentrated risk."

    Naming the actor often shows a gap in the claim. If the source doesn't say who
    reprices the work, the editor doesn't guess. It's a question for the author, not a
    wording fix.
29. **Get to the subject and verb early, and keep them together.** Gopen and Swan:
    "Follow a grammatical subject as soon as possible with its verb." A long opening
    clause makes the reader hold everything in their head until the main verb shows up.
    - Before (`consulting-outcomes`, 16 words before the subject): "When AI compresses the
      time required to produce most consulting artefacts by five to ten times, the day
      rate either has to come down, which destroys margins, or the unit of pricing has
      to change."
    - After: "AI cuts the time it takes to produce most consulting artefacts by five to
      ten times. So the day rate has to come down, which destroys margins, or the unit
      of pricing has to change."

    One long sentence is fine, and §3.3 wants the lengths to vary. 汪曾祺: "语言的奥秘，
    说穿了不过是长句与短句的搭配。" The trouble is a steady run of long ones. The gate
    warns when more than 15% of a post's sentences pass 30 words. `consulting-outcomes`
    is at 22% and `consulting-barbell` at 18%, then there's a gap to 14%, and most
    posts sit under 8%. Split where a sentence makes two moves. Don't split a sentence
    that walks through one mechanism.
30. **Name the "this".** "That means…" or "This matters because…" sends the reader back
    to guess which of the last few ideas "this" is. Put the noun after it, or use the
    noun.
    - Before (`agent-coordination-debt`, after a paragraph listing files, tickets and
      workflows that agents change): "That means the scarce skill moves up the stack."
    - After: "Because agents change things, the scarce skill moves up the stack."

    中文同理。"这说明""这意味着"后面看得出"这"指什么才行，看不出就把名词写出来。
31. **Say what is.** Orwell's cure for the "not un-" formation, in a footnote, is to
    memorise "A not unblack dog was chasing a not unsmall rabbit across a not ungreen
    field." "Not uncommon" means "common", and the count is better still. The published
    posts have none of these. The rule is here so drafts stay that way. The corrective pivot (§3.2)
    is the rationed exception.
32. **No staged reveals.** Some sentences hold the answer back so it lands as a reveal:
    "here's the question nobody's answering", "the honest version is", "the real import
    isn't code any more", "what survives is", 真正的问题是, 老实的答案是：. The setup
    says nothing the answer doesn't. Delete it and start with the answer.
    - Before (`consulting-barbell`): "The honest version is that firms are running an
      experiment on their own future senior bench, and the results won't be visible
      for five to seven years."
    - After: "Firms are running an experiment on their own future senior bench, and the
      results won't be visible for five to seven years."

    "The honest version/answer/counterpoint" appears in 6 of our 14 English posts,
    which makes it the most reused frame we have. The Chinese posts carry the
    same frame as 诚实的版本, 诚实的反方 and 老实的答案. Q confirmed in the follow-up to
    #165 that these lead-ins sound stiff. Start with the judgment or objection in either
    language. For example, “诚实的反方：也许我把这个词撑过头了。” becomes
    “也许我把这个词撑过头了。” Keep the uncertainty in “也许”.
    The gate warns from the first use. An editor can keep the wording once if it comes
    from Q's own words and matters in context. A personal admission such as the
    “And if I'm honest…” closer Q chose in #149 can stand on its own.
33. **Don't narrate the piece.** Sentences about the article are sentences not about the
    subject. Pinker calls this metadiscourse. Cut "In this post", "As we'll see", "Let's
    look at", "In other words", "To sum up", and openings like "This is the third in a
    series, and worth a moment of synthesis" (`consulting-coordination`). If a series
    needs a link back, one clause with the link does it. 中文的"本文将""下面我们来看"
    "换句话说""总而言之"同理。
34. **Put the example next to the claim.** An abstract claim followed two paragraphs
    later by its case makes the reader carry the claim unsupported. Give the case in
    the same sentence or the next one. Scott Alexander's writing advice is to use
    concrete examples, and lots of them. Ours adds one limit. Examples come from the
    sources or the author. An evidence-bearing example stays aligned across languages
    (`AGENTS.md`, bilingual contract).
35. **Cut the sentence that carries nothing.** Orwell's third rule: "If it is possible
    to cut a word out, always cut it out." The same goes for sentences. Read each one
    and ask whether a reader would miss it. Throat-clearing ("It's worth stepping back
    for a moment"), a restatement of the last sentence, and a transition that only says
    a new section has started all go. Paul Graham, in "Write Simply": "writing simply
    keeps you honest. If you say nothing simply, it will be obvious to everyone,
    including you." A cut that removes a hedge, a source or a claim isn't a cut. It's a
    change of claim, and the Claim Ledger governs it.
36. **Plain verbs, no props.** The GOV.UK style guide keeps a list of words to avoid
    because they sound like action and say little: deliver, drive, empower, facilitate,
    foster, impact (as a verb), key, transform, collaborate, commit, focus. Say what
    happens. "Key to" becomes "needed for" or the reason. Intensifiers prop up a claim
    without adding to it: genuinely, actually, really, meaningfully, fundamentally,
    真正, 确实. The three consulting posts use genuinely, actually, really or truly 8–11
    times each. We measured density per word and it doesn't separate the posts the
    audit flagged from the rest. Two of the shortest posts score higher than the
    consulting essays. So this one is a reading rule, not a lint. Cut the prop. If the
    claim needs it, the claim needs evidence instead.
37. **中文：言之有物，务去滥调套语。** 胡适《文学改良刍议》八事里有四条正好对着中文 AI
    味："须言之有物""不作无病之呻吟""务去滥调套语""不讲对仗"。落到我们的稿子上：
    - 删套话："值得注意的是""不难看出""毋庸置疑""归根结底""本质上""某种程度上"
      "换句话说""综上所述"。删了意思不变就删；删了意思缺一块，就把缺的那块写成具体的
      事。
    - 不用黑话："赋能""抓手""底层逻辑""颗粒度""心智""拉通""飞轮"。写它在这句话里
      具体指什么。术语表里的词例外。已发表的中文稿里，套话和黑话加起来 6 处（本质上
      ×3、某种程度上、心智、赋能）。
    - 不铺垫再揭晓（§3.32）："真正的问题是……""老实的答案是：……"直接写答案。
    - 的字链不超过两个"的"。"团队的评审的标准的变化"拆成两句，或者改成动词句。
    - 长短句搭配（汪曾祺，见 §3.29），但不排比、不对仗（§3.13）。

    检查器会提示套话和揭晓句式，只提示，不拦。

## 4. The human pass (pre-publish checklist)

The drafter runs this as a named revision step after the draft is complete, per
language. The ship gate spot-checks the same list; hits are advisory questions, never
blockers — except that an unambiguous fix (a contraction, a deleted 空转词) is just
made directly, like other mechanical fixes.

- [ ] Read the piece aloud once; rewrite anything you wouldn't say to a friend.
- [ ] Corrective pivots ≤ 1; unanswered rhetorical questions ≤ 1; at least two
      sections end on plain information, not an aphorism.
- [ ] Rhythm reads as lumpy, not uniform — no two adjacent sections share the same
      internal shape, and no variation was manufactured just to check this box.
- [ ] Opening and closing don't reuse the framing of the last three posts.
- [ ] EN: contractions used by default; no LLM-lexicon words.
- [ ] 中文：不是英文句子的对齐翻译；句子是中文骨架——无"在……的情况下"式介词架、
      无万能动词和名词化、无前置长定语、"被"字省得掉就省；多用句号，少用分号，
      连接词能删则删；无排比、无升华句；口语词只在整句本来就口语时出现，不是撒
      上去的。
- [ ] At least one traceable first-person moment (or the gap is flagged in the PR
      body); nothing firsthand is invented.
- [ ] Every "I used to think" / "I've come to think" / change-of-mind sentence traces to
      an author-supplied history, not to narrative glue connecting a model-built claim.
- [ ] Light touches, if any, occur naturally; none inserted to hit a count.
- [ ] Structure pass (§3.26–3.37) done on each version, top down: piece, then
      paragraph, then sentence. Read only the first sentence of each paragraph and
      check that together they carry the argument. Cut sentences a reader wouldn't
      miss, staged reveals and sentences about the piece. Then fix what's left: who
      does what, subject and verb early, every "this" named. 中文另过 §3.37。
- [ ] Pattern sweep (§3.14–3.25) done on each version. No colon stands in for a removed
      dash, and no claim, number, source or hedge changed during the sweep.
- [ ] Last pass, per language: "What here would make a reader think a model wrote it?"
      Fix what you find by cutting or plainer wording, never by adding an opinion,
      scene or first-person line the author didn't supply.

## 5. What the linter checks, and what it can't

`scripts/content-gate.mjs` now enforces the countable half of §3 so the rules don't
depend on the same model that wrote the draft noticing it broke them. Run
`node scripts/content-gate.mjs <file>` before opening a PR. Everything below is a
**warning**, never a merge blocker — the thresholds are calibrated against our own
published posts so a hit means something real rather than background noise.

| Rule | Threshold | Corpus before the July 2026 voice pass |
|---|---|---|
| Contractions by default (§3.7) | contractions ≥ half of contractible spots | 6 of 9 posts failed (0.00–0.11) |
| Corrective pivots (§3.2) | ≤ 1 per post, counted per paragraph | 4 posts at 2–3 |
| Rhetorical-question volley (§3.2) | no run of 3; ≤ 3 questions total | 3 posts failed |
| Lumpy rhythm (§3.3) | sentence-length variation ≥ 0.45 | all passed (0.53–0.74) |
| Paragraph shape (§3.3) | spread ≥ 3 sentences, one paragraph ≤ 2 | 1 post failed |
| Never-list and marketing words (§3.9) | zero | all passed |
| "leverage" as a verb (§3.9) | zero | 1 post ("leveraging armies of MBAs") |
| Nominalisations, stiff connectives | zero | all passed |
| One name for one thing | a coined term is reused, not just defined | all passed |
| 长句 / 万能动词 / 翻译腔模板 (§11–13) | see the zh thresholds in the script | 9 hits across 5 zh posts |
| Mental-history claim ("I used to think...", 我以前认为…) | flag every hit, capped at 3 | 1 post (`taste-is-a-bet`, a real author correction) |
| **Nobody home (§1)** | ≥ 3 author markers / 1,000 words, on a cited or long piece | 9 of 14 posts fail (0.0–2.3; quotes, links and slugs excluded) |
| **Punchline metronome (§1, §3.2)** | ≤ 20% of paragraphs are a single sentence | 3 posts fail (22–29%) |
| **Template closer (§3.4)** | ≤ 2 other *active* posts share the closer's frame | 5 posts fail, all on "by the end of 2027, X will Y" |
| Unslop sweep (§3.15–3.23): copula avoidance, significance "-ing" tails, vague attribution, filler, stacked hedges, extra LLM vocabulary, abstract metaphor nouns | zero; at most 3 reported per post | all passed (added 2026-12-06 as a guard for drafts) |
| **Mid-sentence colons (§3.14)** | ≤ 1 per 100 words, once there are 3 or more | 3 posts fail (1/68–1/93), all from August 2026 |
| **Long-sentence share (§3.29)** | ≤ 15% of sentences over 30 words, on posts with 20+ sentences | 2 posts fail (18%, 22%); the next is 14% |
| **Staged reveal, narrating the piece (§3.32–3.33)** | zero; at most 3 reported per post | 11 hits across 8 of 14 posts |
| **中文套话、黑话、揭晓句式 (§3.37, §3.32)** | zero; at most 3 of each reported per post | 套话/黑话 6 hits across 5 posts; 揭晓句式 9 across 6 |

Every rule above the first bold row is now clear. That pass is the "after" column: 26 style warnings
across the eighteen published files, down to zero, with every number and source link
byte-identical.

The three bold rows from "Nobody home" to "Template closer" were added on 2026-09-18
and are not clear — they are the
`docs/reviews/2026-09-18-active-corpus-audit.md` findings made mechanical, and 9 of the 14
active English posts trip at least one. They are deliberately calibrated differently from
everything above them. The older thresholds were tuned against the published corpus so a
warning would mean "unusual for us," which is the right instinct for a texture rule and the
wrong one for a structural one: if the corpus itself is the failure, calibrating to it
defines the failure as normal. That is exactly what happened — the lint certified as clean
a set of posts that read as machine-written, because it was measuring the sentences and the
problem was in the sourcing. The new rows are instead calibrated against the *split* in the
corpus, between posts whose argument is built on author material and posts assembled from
research with the author's contribution as a garnish. (Not "had a spark" versus "didn't" —
three of the nine trace to the same 2026-06-19 inbox spark and still read as machine-written,
because it set the topic rather than carrying the argument. The audit's §1 works that
through.) On that axis there are no borderline cases, so none of the three needed a judgment
call about where to put the line.

The two unslop rows were added on 2026-12-06. The pattern sweep is a regression guard
in the style of the never-list: the published corpus already scores zero on it, and its
job is to catch a draft before the human pass does. The colon row is a texture rule
tuned like the older ones, at the point where a post is unusual for us, and it isn't
clear: `ai-native-game-is-a-test`, `decisiveness-is-not-a-skill` and
`verification-gate-needs-a-name` trip it. The counted colons in those posts are mostly
the setup-then-reveal shape ("here's the question nobody's answering: what…"), which is
what §3.14 asks the drafter to stop producing. Some honest colons introduce an example,
which is why it's a density warning and not a per-colon one.

The three plain-structure rows were added the same day and are tuned the same way. They
aren't clear either. The long-sentence share puts two consulting essays apart from the
rest, with a gap from 18% down to 14%. The reveal rows catch a house habit more than a
slip. "The honest version" and its relatives turn up in 6 of 14 posts in each
language, and the Chinese posts carry the same frame as the English ones (诚实的版本,
老实的答案). None of these rows can tell whether a paragraph leads with its point
(§3.26), whether an example sits next to its claim (§3.34) or whether a sentence
carries anything (§3.35). Those stay with the human pass. Intensifier density was
measured and left out, for the reason in §3.36.

The template-closer row is deliberately stricter than §3.4 as worded, and its warning
says which rule it is applying rather than claiming to be that one. A three-post window
lets a frame come back every fourth piece forever, which is the tic §3.4 exists to stop,
and a reader meets the archive as a shelf rather than a sliding window — five of fourteen
is what they actually see. The comparison therefore runs over the whole shelf, but only
the part still on it: a post that has been archived or superseded stops counting, so
retiring a piece releases its framing instead of locking it away forever.

The "nobody home" row is the one to be careful with, and its warning text says so: the
remedy is never a first-person sentence. §3.5 governs. A hit means go back and look at what
the Author Kernel actually held, and if it held nothing, that is an interview gap for the PR
body — the one thing that must not happen is the drafter reading this row as a quota and
salting "I think" through a piece it has no standing to write in the first person.

**Why these thresholds are trusted.** Commit `Apply the human pass to the two most
recent posts` (2026-07-17) ran §4 by hand over two posts and nothing else, which makes
a clean before/after on identical content. The lint reports six warnings on the
pre-pass versions and two on the post-pass versions: both contraction warnings and the
question volley cleared, and the two survivors are paragraph shape, which that pass
never addressed. Across the whole corpus the contraction check partitions the nine
posts exactly along "did a human pass touch this file" — 3 for 3 and 6 for 6 — with no
knowledge of the git history. The lint agrees with the human editor where the editor
looked, and catches what the editor skipped. That is the case for automating it.

What it can't check, and what the ship gate and the author still own: whether a
sentence survives the talk test, whether the first-person moment is real or invented,
whether an opening reuses a recent frame, and whether the 中文版 was rewritten from the
argument or aligned to the English sentence by sentence. The lint removes the form of
slop. It cannot tell you the piece is worth reading.

**On Simplified Technical English.** The lint borrows ASD-STE100's method — a
self-lint of numeric rules rather than an instruction to write well — and two of its
word rules (use the verb, not the nominalisation; ban marketing adjectives). We
deliberately reject the rest. STE bans contractions and caps sentences at 20–25 words
with a six-sentence paragraph maximum, which produces exactly the even, airless rhythm
§1 diagnoses as our core problem. STE is written so a mechanic can follow a maintenance
procedure under time pressure; uniformity is the goal there and the failure mode here.
Our burstiness check is that cap inverted: it fails prose that is *too* even. Use strict
STE for runbooks and error messages (`docs/ops-runbook.md`), never for a post.

## Sources

- Paul Graham, [Write Like You Talk](https://www.paulgraham.com/talk.html) and
  [Writing, Briefly](https://www.paulgraham.com/writing44.html)
- Wikipedia, [Signs of AI writing](https://en.wikipedia.org/wiki/Wikipedia:Signs_of_AI_writing)
  — the most complete catalog of LLM prose tells (lexicon, negative parallelism,
  rule-of-three, section-summary habits)
- iMEdD Lab, [How AI-generated prose diverges from human writing](https://lab.imedd.org/en/how-ai-generated-prose-diverges-from-human-writing-and-why-it-matters/)
  — uniform sentence length / low burstiness as the measurable machine signature
- 余光中，[《怎样改进英式中文？——论中文的常态与变态》](https://www.translators.com.cn/archives/2007/10/1071)
  — 欧化病症的原始清单：万能动词、名词成灾、"之一"、"被"字、的的不休、前置长定语
- 思果，《翻译研究》——"翻译要像中文"；英文长句是链条，中文是糕饼，拆链成饼
- [欧化中文（维基百科）](https://zh.wikipedia.org/zh-cn/%E6%AD%90%E5%8C%96%E4%B8%AD%E6%96%87)
  — 病症的系统整理；形合（英文靠连接词）与意合（中文靠语序）的差别是拆句的理论根据
- 中文写作社区对"AI 味 = 翻译腔"的分析，如
  [写作中的 AI 味是哪儿来的](https://yage.ai/share/ai-chinese-translationese-20260418.html)、
  [中文去 AI 味写作指南](https://www.jamecling.com/archives/1175)
- Lauren Tan, [`unslop` in pstack](https://github.com/cursor/plugins/tree/main/pstack/skills/unslop)
  (MIT, © 2026 Lauren Tan) — the pattern list adapted in §3.14–3.25; also published as
  [`poteto/noodle`'s unslop](https://github.com/poteto/noodle/tree/main/.agents/skills/unslop)
- Joseph M. Williams, *Style: Lessons in Clarity and Grace* — characters as subjects,
  actions as verbs, old before new, topic strings (§3.26–3.28)
- George D. Gopen and Judith A. Swan, [The Science of Scientific Writing](https://www.win.tue.nl/~wstomv/quotes/science-of-scientific-writing.html)
  (*American Scientist*, 1990) — stress position, topic position, subject next to its
  verb (§3.27, §3.29)
- George Orwell, [Politics and the English Language](https://www.orwellfoundation.com/the-orwell-foundation/orwell/essays-and-other-works/politics-and-the-english-language/)
  — the six rules and the "not un-" footnote (§3.31, §3.35)
- Paul Graham, [Write Simply](https://paulgraham.com/simply.html) (§3.35)
- Steven Pinker, [*The Sense of Style*](https://stevenpinker.com/publications/sense-style-thinking-persons-guide-writing-21st-century)
  — the curse of knowledge, metadiscourse, zombie nouns (§3.28, §3.33)
- GOV.UK, [Style guide A to Z](https://www.gov.uk/guidance/style-guide/a-to-z) ("Words
  to avoid") and [Writing for GOV.UK](https://www.gov.uk/guidance/content-design/writing-for-gov-uk) (§3.36);
  [plainlanguage.gov guidelines](https://www.plainlanguage.gov/guidelines/) and
  [digital.gov plain language guide](https://digital.gov/guides/plain-language) (§3.26)
- Scott Alexander, [Nonfiction Writing Advice](https://slatestarcodex.com/2016/02/20/writing-advice/) (§3.34)
- 胡适，[《文学改良刍议》](https://zh.wikisource.org/wiki/%E6%96%87%E5%AD%B8%E6%94%B9%E8%89%AF%E8%8A%BB%E8%AD%B0)
  ——八事中的"须言之有物""不作无病之呻吟""务去滥调套语""不讲对仗"（§3.37）
- 汪曾祺论语言，见[澎湃新闻的整理](https://m.thepaper.cn/newsDetail_forward_14888136)
  ——"语言的奥秘，说穿了不过是长句与短句的搭配。"（§3.29）
- Stratechery [About](https://stratechery.com/about/); Ben Horowitz, *The Hard Thing
  About Hard Things* (blog-first chapters); Bits about Money; jvns.ca; 阮一峰的网络日志
