#!/usr/bin/env node
// Content gate — mechanical half of the Friday ship gate (docs/pipeline.md §5–6),
// run as CI so nothing un-vetted can merge. It checks only the posts this PR
// adds, changes, or deletes (legacy posts predate the tier/bilingual contract),
// splitting findings into ERRORS (block the merge) and WARNINGS (advisory).
//
// Usage:
//   node scripts/content-gate.mjs [file ...]   # explicit files
//   BASE_SHA=<sha> node scripts/content-gate.mjs   # diff against a base (CI)
//   node scripts/content-gate.mjs               # falls back to all posts
//
// The build (npm run build) is the companion check that enforces the frontmatter
// schema for every post; this script adds the things the schema can't express.

import { fromMarkdown } from 'mdast-util-from-markdown';
import { mdxFromMarkdown } from 'mdast-util-mdx';
import { mdxjs } from 'micromark-extension-mdxjs';
import { execSync } from 'node:child_process';
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join, basename } from 'node:path';

const POSTS_DIR = 'src/content/posts';
const POST_RE = /\.(md|mdx)$/; // the collection globs **/*.{md,mdx}
const TIERS = ['note', 'essay', 'tracker'];
// Posts published before the tier/bilingual contract existed (docs/pipeline.md §5–6).
// The gate already meant to grandfather these — its scoping comment says so — but it
// did that by only checking *changed* posts, which silently revoked the exemption the
// moment anyone edited one. A copy-edit pass would have forced a retroactive re-tier
// and a source-link hunt on three 2,000-word essays, so the exemption is named here
// instead. It covers the structural checks only: these posts still get every style
// warning, and the list is closed — a post written under the contract can never join
// it. Retiring an entry means doing the editorial work, not deleting the line.
// Keyed by file stem *and* publication date, not by translationKey: the key is
// author-controlled frontmatter, so keying on it would let any new post inherit the
// exemption just by claiming the name. Both halves have to match, so replacing one of
// these files with new content also means backdating it — a deliberate act, not an
// accident. That is what makes the list closed in practice and not just by assertion.
const LEGACY_POSTS = new Map([
  ['consulting-barbell', '2026-04-18'],
  ['consulting-coordination', '2026-05-02'],
  ['consulting-outcomes', '2026-04-25'],
]);
// parseRaw keeps YAML scalars verbatim, so `editorialStatus: "active"` arrives with
// its quotes. Anything compared against a fixed string has to come through here.
const unquote = (v) =>
  (v ?? '')
    .replace(/\s+#.*$/, '') // inline YAML comment: `active # keep on shelf`
    .trim()
    .replace(/^["']|["']$/g, '');
const lifecycle = (fm) => unquote(fm?.editorialStatus) || 'active';
const isLegacy = (name, fm) =>
  LEGACY_POSTS.get(name.replace(/\.(en|zh)\.mdx?$/, '')) === fm.date;
// Ceilings only (docs/pipeline.md §11: length is an output, not a target — a piece
// under the typical band is never warned, since the material may honestly be smaller
// than the band suggests; a piece over it still gets flagged as likely padded or
// genuinely dense enough to need a justification in the PR body).
const WORD_CEILINGS = { note: 700, essay: 1500 }; // tracker: any
const EM_DASH_PER_WORDS = 150; // flag denser than ~1 em dash / 150 words
// A mid-sentence colon is often the em dash under another name: the dash cap above
// moved the staged "reveal" to the colon (human-voice.md §1, §3.14). Corpus: 1 per
// 137 words overall, and the three densest posts (all August 2026) run 1/68–1/93.
// The minimum count keeps a short note with two honest colons from tripping it.
const EN_COLON_PER_WORDS = 100;
const EN_COLON_MIN = 3;
const RUN_ON_WORDS = 60; // flag a single sentence longer than this
// One 60-word run-on is caught above. This catches the steadier problem: prose where a
// large share of sentences runs long, so the reader holds a clause open sentence after
// sentence (human-voice.md §3.29). Corpus, with this gate's splitter: consulting-outcomes
// 22%, consulting-barbell 18%, then a gap to 14% and below; most posts sit under 8%.
const EN_LONG_SENTENCE_WORDS = 30;
const EN_LONG_SHARE = 0.15;
const EN_LONG_SHARE_MIN_SENTENCES = 20;

// --- English advisory thresholds -------------------------------------------
// The English side of this gate used to check only length, em-dash density, and
// run-ons, while the Chinese side had six check families. Everything else in
// research/human-voice.md was prose guidance aimed at the same LLM that writes
// the drafts. These checks make the §3–§4 rules mechanical, in the spirit of
// ASD-STE100's self-lint: numeric thresholds a script can apply.
//
// What we deliberately do NOT borrow from STE: its sentence-uniformity rules
// (20/25-word caps, max six sentences per paragraph) and its contraction ban.
// STE optimises for a reader following a maintenance procedure; we optimise for
// an essay that does not read as machine-written, and uniform sentence length is
// the machine signature (human-voice.md §1, §3.3). EN_MIN_BURSTINESS below is
// the inverted version of the STE cap: it fails prose that is too even.
//
// Thresholds are calibrated against the nine published English posts so that a
// warning means a real hit rather than background noise. Corpus values are in
// the comment on each constant.
const EN_CONTRACTION_RATIO = 0.5; // contractions / (contractions + expandable). Corpus: 0.00–0.11 (old) vs 1.00 (recent)
const EN_CONTRACTION_MIN_EXPANDED = 6; // don't judge the ratio on a handful of spots
const EN_PIVOT_MAX = 1; // "It is not X. It is Y." — human-voice.md §3.2. Corpus: 0–5
const EN_QUESTION_MAX = 3; // total unanswered-looking questions. Corpus: 0–11
const EN_MIN_BURSTINESS = 0.45; // stddev/mean of sentence length. Corpus: 0.53–0.74
const EN_BURSTINESS_MIN_SENTENCES = 25; // below this, the statistic is noise
const EN_MIN_PARAGRAPH_SPREAD = 3; // longest paragraph minus shortest, in sentences
const EN_MAX_REPORTED = 3; // mirror ZH_MAX_REPORTED

// --- Structural checks (the half the texture checks were blind to) ---------
// The thresholds above were calibrated against the nine posts published before the
// July 2026 voice pass, which is the right move for a texture rule and the wrong one
// for a structural rule: if the corpus itself is the failure, calibrating to it
// defines the failure as normal. Every check below was instead calibrated against
// the *split* in the corpus — the posts whose argument is built on author material
// versus the posts assembled from research with the author's contribution as a garnish
// (docs/reviews/2026-09-18-active-corpus-audit.md §1, which works through why that is
// the right axis and "had an inbox spark" is not). Each one separates those two groups
// with no overlap; none of them fires on a borderline case, because there are no
// borderline cases on this axis.

// "Nobody home" (human-voice.md §1, §3.5). Author markers per 1,000 words, checked
// only on a piece with room for the author: either it is carried by research (at
// least EN_RESEARCH_MIN_LINKS external sources) or it simply runs long. That guard is
// deliberate — a short field note with no citations and no "I" is a legitimate form,
// while a cited or long-form argument with no author on the page is a literature
// review with a byline. The length arm exists because the three 2026 consulting posts
// cite constantly and link almost never, so a link-only proxy would miss the three
// emptiest pieces in the corpus. Corpus, with source material excluded: 0.0–2.3 across
// the nine, 5.9–21.3 across the five. Nothing lands between, and the threshold sits in
// the gap with room on both sides.
const EN_MIN_AUTHOR_PER_KWORDS = 3.0;
const EN_RESEARCH_MIN_LINKS = 2;
const EN_AUTHOR_LONG_WORDS = 800; // long enough that having no author is a choice
const EN_AUTHOR_MIN_WORDS = 250; // below this the rate is noise
// Capitalisation is spelled out rather than solved with /i: "I" and its contractions
// are capital-only in English, but the others open sentences constantly, and this
// corpus has three such markers ("My bet…", "My prediction…", "My claim is narrower…")
// that a case-sensitive pattern was silently dropping. Undercounting is the dangerous
// direction here — it manufactures the very warning the check exists to earn.
const EN_AUTHOR_MARKER = /\b(?:I|I'm|I've|I'd|I'll|[Mm]e|[Mm]y|[Mm]ine|[Mm]yself)\b/g;
// Somebody else's "I" is not the author's presence, and this corpus is full of it —
// Sternfels alone supplies two in one quoted sentence. Everything that belongs to a
// source comes out before the markers are counted, or a piece could clear a
// *provenance* check on the strength of its sourcing, which is the exact failure
// being measured. Links go whole, label and target together: a headline can carry a
// first person ("Why I built this for my team"), and so can a slug — this corpus
// already has one, a PCGamer URL containing `gives-me-a-headache`, where `-me-`
// matches `\bme\b` because a hyphen is a word boundary.
// Quoted speech is the one thing the AST cannot separate for us: it lives inside a
// text node, as punctuation rather than structure. Everything else — block quotes,
// links of every form, code, HTML — is gone before this runs.
// Bounded by the paragraph, not by a character count. A fixed cap meant a quotation
// longer than it was not stripped *at all* — the whole speaker's "I" and "my" landed in
// the author's column, and this corpus quotes people at length. The bound still has to
// exist, because an unpaired quote mark would otherwise pair with the next real opener
// and delete the author's own prose in between; a blank line is where that damage stops,
// and no inline quotation crosses one.
const stripQuotedSpeech = (text) =>
  text
    // `(?:[^…\n]|\n(?!\s*\n))*` is "anything up to a blank line".
    .replace(/[“"](?:[^“”"\n]|\n(?!\s*\n))*[”"]/g, ' ') // straight or curly
    // Curly single quotes only, and only a true open/close pair. A straight ' is an
    // apostrophe far more often than a quote mark, and U+2019 doubles as the curly
    // apostrophe in "don't" — anchoring on U+2018 is what keeps contractions intact.
    .replace(/‘(?:[^‘’\n]|\n(?!\s*\n))*’/g, ' ')
    .replace(/https?:\/\/\S+/g, ' '); // a bare URL the parser left as text

// The punchline metronome (human-voice.md §1 "Every paragraph lands an aphorism").
// Check 5 below asks that *some* paragraph run short; this asks that short paragraphs
// not be the beat the whole piece is written on. The two form a band, they don't
// conflict. Corpus: 0–18% across the posts that pass, 22–29% across the three that
// do not. (These are counted with SENTENCE_END below, which treats a terminator
// inside a quotation as ending a sentence; a naive counter reads several of these
// higher.)
const EN_MAX_SOLO_PARA_SHARE = 0.2;
// Sentence terminators, counting a closing quote or bracket as part of the terminator
// so quoted dialogue is not read as one long sentence. Shared by both paragraph checks
// so the band they form is measured the same way on both sides.
const SENTENCE_END = /[.!?]["'”’)\]]*(?:\s|$)/g;
const EN_SOLO_PARA_MIN_PARAS = 12; // below this the share swings on one paragraph

// Template closers (human-voice.md §3.4: "the framing sentence must differ from the
// last three posts"). The only rule in the playbook that cannot be checked inside one
// file, and so the only one nothing checked at all. Corpus: five English posts close
// on the same asserted forecast, all five on the same year.
//
// Deliberately stricter than §3.4's wording, and the warning says so rather than
// claiming to be that rule. A three-post window lets a frame return every fourth
// piece forever, which is the tic §3.4 exists to stop; a reader meets the archive as
// a shelf, not as a sliding window, and five of fourteen is what they see. So the
// comparison runs over the whole shelf — but only the part still on it. Non-active
// posts are excluded: once a post is archived or superseded it is off the current
// surfaces (#134), and a lint that kept counting it would contradict the lifecycle
// and make the frame unreusable forever on the strength of a withdrawn piece.
//
// The frame is a dated forecast: "by 20XX", then a forecast verb in the same sentence.
// The verb is what makes it a forecast — "if by 2028 I still can't find that link, the
// other piece was closer to right" names a year but asserts nothing about it, and does
// not match. A conditional does *not* exempt a sentence that does match: "by 2027, if
// adoption continues, teams will…" is the same closing move with a hedge attached, and
// §3.4 is about the move. An earlier version tried to exempt conditions that governed
// the forecast; it never fired on a real post and produced seven rounds of defects, so
// it was removed rather than patched an eighth time.
const EN_CLOSER_PARAGRAPHS = 3; // how much of the tail counts as "the closer"
const EN_CLOSER_FRAME_MAX = 2; // other posts allowed to share the frame before it is a template
const EN_CLOSER_FRAMES = [
  {
    re: /(?:^|[^a-z])by\s+(?:the\s+end\s+of\s+)?20\d\d\b[^.!?]*?\b(?:will|I\s+expect|I'd\s+expect|should)\b/i,
    label: 'an asserted forecast ("by the end of 20XX, X will Y")',
  },
];
// Split a body into the prose paragraphs a reader sees, dropping code, headings,
// lists, and block quotes. Used by the closer check on *other* posts in the corpus.
// What is not prose. Every marker here has to be distinguished from the ordinary
// character it shares, because each confusion drops a real paragraph out of the
// comparison corpus — and a dropped paragraph can only ever *lower* the shared-frame
// count, so the failure is silent:
//   `*` opens a list only before a space; `*Claim:*` and `**By 2027…**` are emphasis,
//       and the three consulting posts' prediction trackers are written that way
//   `-` likewise, except for a `---` thematic break, which is not prose either
//   a digit opens a list only before `.` or `)`; "2026 exposed the bottleneck" is prose
// Both fence forms CommonMark allows. Stripping only the backtick one let a tilde
// example count as prose — inflating a length denominator and donating its URLs to the
// citation guard. Shared so the three strip sites cannot drift apart again.
// --- Reading a post the way the renderer does ------------------------------
// Fifteen rounds of review on this file landed on one lesson: separating an author's
// own words from a source's is block-level Markdown parsing, and hand-rolled patterns
// lose to it. Every variant that got through — tilde and indented fences, fences with
// leading spaces, code nested in a list, lazy blockquote continuation lines, shortcut
// and reference links, HTML anchors and blockquotes — is a case the parser already
// handles, and the two findings that arrived together in round 14 could not both be
// satisfied by any single pattern. So the text these checks read now comes from the
// same Markdown AST the site renders from.
//
// Two different questions, two different extracts:
//   proseText    — everything a reader reads, quotes and citations included. The
//                  denominator for a *rate*, so a heavily-quoting piece does not get a
//                  flattering score by shrinking its own divisor.
//   authoredText — the author's own words: prose minus block quotes, link and image
//                  text. The numerator, because somebody else's "I" is not presence.
const SOURCE_TEXT_NODES = new Set(['blockquote', 'link', 'linkReference', 'image', 'imageReference']);
const NON_PROSE_NODES = new Set(['code', 'inlineCode', 'definition', 'yaml']);
// What a raw-HTML node renders as. Markup out, text kept: the reader sees the text.
// Comments go first because one may contain a `>` that would otherwise end a "tag",
// and script/style bodies are markup's own code — never prose.
const HTML_COMMENT = /<!--[\s\S]*?-->/g;
const HTML_CODE_ELEMENT = /<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi;
const HTML_TAG = /<[^>]*>/g;
const htmlTextOf = (value) =>
  value.replace(HTML_COMMENT, ' ').replace(HTML_CODE_ELEMENT, ' ').replace(HTML_TAG, ' ');
// Where one block ends and the next begins. Without these the extracts are one
// unbroken run of words, and the paragraph bound on quoted speech — the thing that
// stops an unpaired quote mark eating the author's prose — has nothing to bite on.
const BLOCK_NODES = new Set(['paragraph', 'heading', 'listItem', 'tableCell', 'blockquote']);
const collectText = (node, skip, out) => {
  if (skip.has(node.type)) return out;
  if (node.type === 'text') out.push(node.value);
  // Raw HTML is one opaque node, text and all: a `.md` post that wraps prose in a
  // container with no blank line inside — `<div class="lede">…</div>` — is a single
  // `html` node holding the whole passage. Skipping the node skipped the passage, so a
  // post written that way measured zero prose words and bypassed the provenance check
  // outright. Read its rendered text instead. Source elements (`<a>`, `<blockquote>`,
  // …) are already off the body before the authored parse, so nothing leaks back in.
  else if (node.type === 'html' && typeof node.value === 'string') out.push(htmlTextOf(node.value));
  for (const child of node.children ?? []) collectText(child, skip, out);
  if (BLOCK_NODES.has(node.type)) out.push('\n\n');
  return out;
};
// MDX is parsed with the renderer's extensions, because the collection accepts it
// (src/content.config.ts). Without them a block component wraps its children in one
// `html` node, so a post whose prose sits inside `<Callout>…</Callout>` would measure
// as zero prose words and skip the provenance check entirely — a silent pass, the
// failure direction that matters most for a gate.
// Only .mdx gets the MDX extensions, and that split is load-bearing rather than tidy:
// MDX deliberately drops support for indented code blocks, so parsing a .md file as MDX
// would read a four-space snippet as ordinary prose and hand its sample URLs to the
// citation guard. Each file is parsed as the dialect it is.
const parseBody = (body, isMdx) => {
  const options = isMdx ? { extensions: [mdxjs()], mdastExtensions: [mdxFromMarkdown()] } : undefined;
  try {
    return fromMarkdown(body, options);
  } catch {
    try {
      return fromMarkdown(body); // JSX the MDX parser rejects: plain Markdown still reads
    } catch {
      return null; // malformed input: fall back to the raw body rather than crashing CI
    }
  }
};
// Raw HTML is the one thing the AST does not model as structure: `<a href>Label</a>`
// arrives as html, text, html — three siblings — so the label is just a text node and
// an href is invisible as a link. Those elements are therefore removed from the body
// *before* it is parsed for authored text, which is where their contents would leak.
// The list is HTML's own vocabulary for attributed words, `<q>` included: it is the
// inline half of `<blockquote>`, and its contents are somebody else's sentence whether
// or not the surrounding markup ever reached the AST.
const HTML_SOURCE_ELEMENT = /<(a|blockquote|q|figcaption|cite)\b[^>]*>[\s\S]*?<\/\1>/gi;
const proseTextOf = (tree, body) =>
  tree ? collectText(tree, NON_PROSE_NODES, []).join(' ') : body;
const authoredTextOf = (body, isMdx) => {
  const withoutHtmlSources = body.replace(HTML_SOURCE_ELEMENT, ' ');
  const tree = parseBody(withoutHtmlSources, isMdx);
  return tree
    ? collectText(tree, new Set([...NON_PROSE_NODES, ...SOURCE_TEXT_NODES]), []).join(' ')
    : withoutHtmlSources;
};
// Every URL the post cites, however it is written. All of it comes off the AST, which
// is the only thing that knows what is code: link and image targets, bare URLs left in
// text, and hrefs inside `html` node values. Scanning the raw body for the last two
// would undo the AST's own exclusion of code — the visitor skips a snippet and the scan
// immediately puts its sample URLs back.
const URL_IN_TEXT = /https?:\/\/[^\s"'<>)\]]+/g;
// A citation is markup with linking semantics, not any component configured with a
// URL. JSX draws that line itself: a lowercase element name is an intrinsic HTML
// element, a capitalised one is a component, and the distinction is the language's,
// not a heuristic. These pairs are the HTML elements whose Markdown equivalents — a
// link, an image, a cited quotation — the AST already counts as sources, so the MDX
// path and the Markdown path agree. `<Demo endpoint="…">` and `<Image src="…">` are
// configuration: a resource the page uses, not a source it cites.
const LINK_ATTRIBUTES = new Map([
  ['a', 'href'],
  ['area', 'href'],
  ['img', 'src'],
  ['blockquote', 'cite'],
  ['q', 'cite'],
]);
const sourceUrlsOf = (tree, body) => {
  const urls = new Set();
  // Distinct *sources*, not distinct link targets: `report#method` and `report#results`
  // are one report, and counting them as two pushed a note citing a single document
  // over the research threshold. The fragment addresses a place inside a document the
  // post has already cited. (A hash-routed site would merge under this, which is the
  // quieter error of the two and not a shape this corpus links to.)
  const add = (u) => urls.add(u.replace(/[.,;:]+$/, '').replace(/#.*$/, ''));
  const visit = (node) => {
    if (node.type === 'code' || node.type === 'inlineCode') return; // a sample, not a source
    if (typeof node.url === 'string' && /^https?:/i.test(node.url)) add(node.url);
    if ((node.type === 'html' || node.type === 'text') && typeof node.value === 'string') {
      // Read the same way the prose side reads it: a drafting note is not a citation,
      // and neither is a URL inside `<script>` or `<style>`. Either one counted here
      // made an uncited note look research-carried and earned it a warning for having
      // no author in an argument it never made.
      const cited = node.value.replace(HTML_COMMENT, ' ').replace(HTML_CODE_ELEMENT, ' ');
      for (const u of cited.match(URL_IN_TEXT) ?? []) add(u);
    }
    // MDX keeps `<a href="…">` as a JSX element: the target is an attribute, so it is
    // in neither `node.url` nor any node value, and an .mdx post citing its sources
    // through JSX anchors counted zero links and skipped the provenance check. An
    // attribute's value is a string, or an expression node carrying its own source.
    // Element *and* attribute, per LINK_ATTRIBUTES: reading every attribute of every
    // component turned `<Demo endpoint="…" backup="…" />` into two citations and made a
    // short note look research-carried.
    const linking = LINK_ATTRIBUTES.get(node.name);
    for (const attr of linking ? node.attributes ?? [] : []) {
      if (String(attr?.name ?? '').toLowerCase() !== linking) continue;
      const value = typeof attr?.value === 'string' ? attr.value : attr?.value?.value;
      if (typeof value === 'string') for (const u of value.match(URL_IN_TEXT) ?? []) add(u);
    }
    for (const child of node.children ?? []) visit(child);
  };
  if (tree) visit(tree);
  else for (const u of stripCode(body).match(URL_IN_TEXT) ?? []) add(u); // unparseable body
  return urls;
};

// Still needed for the paragraph-shape checks, which read line structure rather than
// the AST. Fence delimiters may carry up to three leading spaces and still open a block.
const CODE_FENCE = /^ {0,3}(?:```|~~~)[\s\S]*?^ {0,3}(?:```|~~~)/gm;
const LIST_ITEM = /^ {0,3}(?:[-*+]|\d+[.)])\s/;
const INDENTED = /^(?: {4}|\t)/;
const stripIndentedCode = (text) => {
  let inList = false;
  return text
    .split('\n')
    .map((line) => {
      if (!line.trim()) return line; // a blank line does not end a list
      if (LIST_ITEM.test(line)) {
        inList = true;
        return line;
      }
      if (!INDENTED.test(line)) {
        inList = false;
        return line;
      }
      return inList ? line : ' '; // indented, and not continuing a list: code
    })
    .join('\n');
};
const stripCode = (text) => stripIndentedCode(text.replace(CODE_FENCE, ' '));
const THEMATIC_BREAK = /^(?:-{3,}|\*{3,}|_{3,})$/;
// A block of reference definitions renders as nothing. Left in, three of them at the
// end of a post occupy the whole closer window and push the real closing paragraph out
// of comparison — another silent pass.
const REFERENCE_DEFINITIONS = /^(?:\s*\[[^\]]+\]:\s*\S+.*(?:\n|$))+$/;
const NON_PROSE_BLOCK = /^(?:[>|#]|[-*+]\s|\d+[.)]\s)/;
const isProseBlock = (p) =>
  !!p && !THEMATIC_BREAK.test(p) && !REFERENCE_DEFINITIONS.test(p) && !NON_PROSE_BLOCK.test(p);
// Blocks a reader sees, comments removed first. An HTML comment renders as nothing, so
// a block that is only comments is not a paragraph — three drafting notes after an
// asserted forecast would otherwise fill the whole closer window and let the reused
// closer through — and a comment beside real prose must not lend it sentences either.
// One splitter for both callers, so the two cannot drift apart on what a paragraph is.
const proseBlocks = (text) =>
  text
    .split(/\n\s*\n/)
    .map((p) => p.replace(HTML_COMMENT, ' ').trim())
    .filter(isProseBlock);
const proseParagraphs = (body) => proseBlocks(stripCode(body).replace(/^#+ .*$/gm, ''));
// Does this closer use the frame? The pattern cannot cross a sentence terminator, so
// one test over the whole tail is a per-sentence test.
const usesCloserFrame = (closer, frame) => frame.re.test(closer);

// Words the voiceprint never-list and STE's marketing-adjective rule both ban.
// The corpus scores zero on all of these — the drafter already avoids them — so
// this is a regression guard, not a source of routine warnings.
const EN_LEXICON = [
  'delve', 'underscore', 'intricate', 'crucial', 'pivotal', 'myriad', 'tapestry',
  'landscape', 'seamless', 'seamlessly', 'robust', 'cutting-edge', 'world-class',
  'best-in-class', 'next-generation', 'revolutionary', 'effortless', 'unparalleled',
  'holistic', 'turnkey', 'it is important to note', "it's important to note",
  'in today\'s fast-paced', 'ever-evolving', 'testament to',
];
// The never-list bans "leverage" as a verb only. The noun is ordinary consulting
// vocabulary and appears four times in the corpus ("leverage ratios", "a real
// source of leverage"), so matching the bare word would be a false positive.
const EN_VERB_LEVERAGE = /\b(?:leverages|leveraging|leveraged|to leverage)\b/gi;
// The countable half of the unslop pattern sweep (human-voice.md §3.15–3.23, adapted
// from the unslop skill in pstack). Like EN_LEXICON these are regression guards: the
// published corpus scores zero on every one, so a hit is a draft slipping, not noise.
const EN_UNSLOP = [
  {
    re: /\b(?:serves?|served|serving|stands?|stood) as\b|\bboasts?\b/gi,
    why: 'copula avoidance; say "is" or "has" (§3.17)',
  },
  {
    re: /,\s+(?:highlighting|underscoring|emphasi[sz]ing|reflecting|showcasing|fostering|ensuring|signall?ing|cementing|solidifying|paving the way)\b/gi,
    why: 'a trailing clause that asserts significance; cut it or state the fact (§3.15)',
  },
  {
    re: /\b(?:experts|analysts|observers|critics|commentators) (?:say|believe|argue|suggest)\b|\b(?:studies|research) (?:shows?|suggests?)\b/gi,
    why: 'vague attribution; name and link the source, or cut the claim (§3.16)',
  },
  {
    re: /\b(?:in order to|due to the fact that|it(?:'s| is) worth noting|needless to say|at the end of the day)\b/gi,
    why: 'filler; use the short form or delete it (§3.23)',
  },
  {
    re: /\b(?:could|may|might|can) (?:potentially|possibly)\b/gi,
    why: 'stacked hedge; one hedge per uncertainty (§3.23)',
  },
  {
    re: /\b(?:enhanc(?:e|es|ed|ing)|garner(?:s|ed|ing)?|interplay|showcas(?:e|es|ed|ing)|vibrant|enduring|foster(?:s|ed|ing)?|utili[sz](?:e|es|ed|ing)|facilitat(?:e|es|ed|ing)|groundbreaking|renowned|indelible|numerous)\b/gi,
    why: 'LLM vocabulary; use the plain word (§3.20)',
  },
  {
    re: /\b(?:substrate|locus|nexus|paradigms?|bedrock|gold-plating)\b/gi,
    why: 'abstract metaphor noun; name the concrete thing (§3.20)',
  },
];
// Sentences about the piece instead of its subject, and the staged reveal that holds
// the answer back for effect (human-voice.md §3.32–3.33). Not a zero-corpus guard: 11
// hits across 8 of 14 published English posts. "The honest version/answer/counterpoint"
// alone appears in 6 of them, which makes it the corpus's most reused frame.
const EN_PLAIN = [
  {
    re: /\bhere'?s (?:the (?:thing|question|catch|problem|kicker|twist|point|part|rub|trick)|why|what)\b|\bthe honest (?:version|answer|counterpoint|counter-case|truth)\b|\bthe (?:real|actual|true) \w+(?:-\w+)? (?:is|isn't|was)\b|\bthe (?:truth|reality) is\b|\bwhat'?s (?:interesting|striking|notable|telling) (?:is|here)\b|\bit turns out\b|\bmake no mistake\b|\blet that sink in\b/gi,
    why: 'staged reveal; state the answer itself (§3.32)',
  },
  {
    re: /\bin this (?:post|piece|essay|note|article)\b|\bthis (?:post|piece|essay|note) (?:argues|explores|looks at|is about)\b|\bas we'?(?:ll| will) see\b|\blet'?s (?:look at|dive|explore|unpack)\b|\bin short,|\bin other words\b|\bto sum up\b|\bput simply\b|\bsimply put\b/gi,
    why: 'narrating the piece; say the thing (§3.33)',
  },
];
// Colon followed by running text, not a list: "it does real work: for a pitch deck".
// URLs ("https://") and times ("10:30") have no space after the colon, and a colon
// that introduces a bulleted list is followed by "-" once lines are flattened.
const EN_MID_COLON = /[A-Za-z0-9)%"'”’]: +(?=[A-Za-z"“‘'])/g;
// Fabricated intellectual autobiography (docs/pipeline.md §10, human-voice.md §1/§3.5):
// a factual claim about the author's own mental history, not a style choice. These
// match only the mental-history construction, never plain present-tense opinion
// ("I think X" is untouched) — a real hit still needs the claim ledger to say whether
// the source material actually contains the change-of-mind story.
const EN_MENTAL_HISTORY = [
  /\bI\s+used\s+to\s+(?:think|believe|buy)\b/i,
  /\bI(?:'ve|\s+have)\s+come\s+to\s+(?:think|believe)\b/i,
  /\bI\s+changed\s+my\s+mind\b/i,
  /\bwhat\s+(?:convinced|changed)\s+me\s+was\b/i,
  /\bthe\s+correction\s+came\b/i,
  /\bI\s+was\s+wrong\s+because\b/i,
];
// STE's "use a verb, not a nominalisation" rule. The article is required on
// purpose: without it the pattern fires on ordinary prose ("makes judgment
// cheap"), which is why the corpus scores zero here too.
const EN_NOMINALIZATION =
  /\b(perform|performs|conduct|conducts|undertake|undertakes|provide|provides|make|makes|carry out|carries out)\s+(an?|the)\s+(\w+(?:tion|sion|ment|ance|ence|ysis))\b/gi;
// human-voice.md §8: "but"/"so" over "however"/"therefore", including at sentence start.
const EN_STIFF_CONNECTIVE =
  /(?:^|[.!?]\s+|\n\n)(However|Therefore|Moreover|Furthermore|Additionally|Consequently|Nevertheless)\b/g;
// Contractions, listed explicitly so possessive "'s" never inflates the count.
const EN_CONTRACTION =
  /\b(?:\w+n't|it's|that's|there's|here's|what's|let's|I'm|you're|we're|they're|I've|you've|we've|they've|I'll|you'll|we'll|they'll|it'll|I'd|you'd|we'd|they'd|he's|she's|who's)\b/gi;
const EN_EXPANDABLE =
  /\b(?:do not|does not|did not|is not|are not|was not|were not|it is|that is|there is|cannot|can not|will not|would not|should not|could not|you are|we are|they are|have not|has not|had not|let us|I am)\b/gi;
// The corrective pivot in both its forms: the two-sentence cleft and "not just X
// but Y". The copulas cover contracted forms too — a draft that follows the
// contractions rule writes "This isn't X. It's Y.", and matching only the expanded
// forms would blind this check on exactly the posts that follow the rest of §3.
const DEMONSTRATIVE = '(?:it|this|that|these|those)';
const COPULA_NEG = "(?:\\s+(?:is|are|was|were)\\s+not|\\s*'(?:s|re)\\s+not|\\s+(?:isn't|aren't|wasn't|weren't))";
const COPULA_POS = "(?:\\s+(?:is|are|was|were)|\\s*'(?:s|re))";
const EN_PIVOT = [
  new RegExp(`\\b${DEMONSTRATIVE}${COPULA_NEG}\\s+[^.!?;]{1,70}[.;]\\s+${DEMONSTRATIVE}${COPULA_POS}\\b`, 'gi'),
  /\bnot\s+(?:just|only|merely|simply)\s+[^.!?;]{1,50}?,?\s+but\s+/gi,
];

// --- 中文 nominalisation (万能动词) -----------------------------------------
// The Chinese half of STE's "use a verb" rule, and 余光中's first 欧化 symptom
// (human-voice.md §12). Previously prose-only guidance.
// 来/去 are excluded: 做出来 is a directional complement ("managed to make"), not
// the 万能动词 pattern.
const ZH_EMPTY_VERB = /(进行|作出|做出|加以|予以|给予|开展)[了过]?(?!来|去)([一-鿿]{2,4})/g;
const ZH_EMPTY_VERB_MAX = 2; // a couple are idiomatic; a habit is not

// --- Chinese advisory thresholds (lenient: warn only, never block) ----------
// These mirror the English style warnings for zh posts, where the gate was
// previously silent. Tuned loose on purpose — they exist to make a reviewer
// look, not to dictate prose. See docs/pipeline.md §5–6.
const ZH_RUN_ON_CHARS = 90; // a single sentence longer than this (Han chars)
const ZH_ABSTRACT_PER_SENTENCE = 4; // distinct abstract nouns stacked in one sentence
const ZH_SCENE_PER_CHARS = 900; // expect at least one concrete-scene word per this many Han chars
const ZH_DASH_PER_CHARS = 200; // —— denser than one per this many Han chars
const ZH_MAX_REPORTED = 3; // cap repeat warnings of the same kind to keep the report readable
// Abstract nouns that, stacked, read as translation-ese rather than a concrete claim.
const ZH_ABSTRACT = ['机制', '能力', '系统', '组织', '价值', '模式', '边界', '结构', '流程', '框架', '逻辑'];
// Concrete work-scene words — their presence is the signal a stretch is grounded.
const ZH_SCENE = ['团队', '客户', '会议', 'PR', '代码', '报告', '老板', '董事会', '工单', '原型', '同事', 'Slack', '项目', '工具'];
// English left in running zh prose that usually has a natural Chinese rendering.
// Kept short on purpose; glossary terms and sanctioned non-translations are exempt.
const ZH_ENGLISH_RESIDUE = ['dashboard', 'PoC', 'roadmap', 'backlog', 'stakeholder', 'alignment'];
// Fabricated intellectual autobiography, zh half of the EN_MENTAL_HISTORY check above
// (docs/pipeline.md §10). Plain present-tense opinion ("我觉得 X") is untouched.
const ZH_MENTAL_HISTORY = [
  /我(?:以前|曾经|一开始)(?:以为|认为)/,
  /后来(?:我)?(?:才)?(?:发现|意识到)/,
  /改变了我的看法/,
  /(?:说服|让)我(?:改变看法|想通)的是/,
];
// Template sentences that signal the draft is "proving" rather than thinking.
const ZH_TEMPLATE = [
  { re: /这很重要，因为/, label: '"这很重要，因为…"' },
  { re: /这并不矛盾。\s*这正是/, label: '"这并不矛盾。这正是…"' },
  { re: /更好的[^，。、]{0,8}很简单/, label: '"更好的…很简单"' },
];
// 胡适《文学改良刍议》"务去滥调套语": the stock phrases and business buzzwords that make
// zh prose read as generated (human-voice.md §3.37). Corpus: 6 hits across 5 published
// zh posts (本质上 ×3, 某种程度上, 心智, 赋能). Each reads better cut or made concrete.
const ZH_STOCK =
  /值得注意的是|值得一提的是|不难发现|不难看出|不可否认|毋庸置疑|显而易见|归根结底|归根到底|本质上|换句话说|换言之|某种程度上|一定程度上|总而言之|综上所述|由此可见|众所周知|赋能|抓手|底层逻辑|颗粒度|破局|心智|拉通|飞轮/g;
// The zh staged reveal (§3.32): "真正的问题是…", "老实的答案是：…", "更诚实的版本是". Each
// is the zh side of an EN_PLAIN hit. "真正…不是" is a contrast, not a reveal, so a 是
// after 不 doesn't count.
const ZH_REVEAL =
  /真正的?[^，。！？：；]{0,8}(?<!不)(?:是|在于)|(?:诚实|老实|坦诚|坦白)的(?:答案|版本|反方|说法)|答案是：|问题在于：/g;
const countHan = (s) => (s.match(/[一-鿿]/g) || []).length;

const errors = [];
const warnings = [];
const err = (file, msg) => errors.push(`${file}: ${msg}`);
const warn = (file, msg) => warnings.push(`${file}: ${msg}`);

// --- Frontmatter parsing ----------------------------------------------------
function parseRaw(raw, path) {
  const m = raw.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) return { path, frontmatter: null, body: raw };
  const fm = {};
  for (const line of m[1].split('\n')) {
    const kv = line.match(/^([A-Za-z0-9_]+):\s*(.*)$/);
    if (!kv) continue;
    fm[kv[1]] = kv[2].trim();
  }
  fm.tagList = [...(fm.tags ?? '').matchAll(/["']([^"']+)["']/g)].map((t) => t[1]);
  // `definedTerm` is a nested mapping, so the line-based loop above only sees the
  // bare key. Pull the coined term itself out of the raw block.
  fm.coinedTerm = (m[1].match(/^definedTerm:\s*\n\s+term:\s*["']([^"']+)["']/m) || [])[1] ?? null;
  return { path, frontmatter: fm, body: m[2] };
}
const parse = (path) => parseRaw(readFileSync(path, 'utf8'), path);

// Parse a path as it existed at the PR base (for files this PR deleted).
function parseAtBase(base, path) {
  try {
    return parseRaw(execSync(`git show ${base}:${path}`, { encoding: 'utf8' }), path);
  } catch {
    return null;
  }
}

// --- Index every post currently on disk (for pair lookups) -----------------
// Recursive, because the collection globs `**/*.{md,mdx}` (src/content.config.ts) and
// a post in `posts/<topic>/` is as published as one at the root. A non-recursive read
// made such a post invisible to every check keyed off this index — the bilingual pair
// check as well as the closer comparison, and both fail silently by under-counting.
const listPosts = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const full = join(dir, e.name);
    if (e.isDirectory()) return listPosts(full);
    return POST_RE.test(e.name) ? [full] : [];
  });
const allFiles = existsSync(POSTS_DIR) ? listPosts(POSTS_DIR) : [];
const index = new Map(); // translationKey -> { en?, zh? }
for (const f of allFiles) {
  const p = parse(f);
  const key = p.frontmatter?.translationKey;
  const lang = p.frontmatter?.lang;
  if (key && (lang === 'en' || lang === 'zh')) {
    const e = index.get(key) ?? {};
    e[lang] = p;
    index.set(key, e);
  }
}

// --- Decide what to check ---------------------------------------------------
const base = process.env.BASE_SHA;
const explicit = process.argv.slice(2);

function diffPaths(filter) {
  try {
    return execSync(
      `git diff --name-only --diff-filter=${filter} ${base} HEAD -- ${POSTS_DIR}`,
      { encoding: 'utf8' }
    )
      .split('\n')
      .map((s) => s.trim())
      .filter((s) => s && POST_RE.test(s));
  } catch {
    console.warn('content-gate: git diff failed');
    return null;
  }
}

// Files to run per-file content checks on (added/modified, still on disk).
let targets;
// translationKeys whose bilingual pairing this PR could have changed — including
// keys touched only by a deletion, so orphaning one side never slips through.
const affectedKeys = new Set();

if (explicit.length) {
  targets = explicit.filter((f) => POST_RE.test(f) && existsSync(f));
  for (const f of targets) {
    const key = parse(f).frontmatter?.translationKey;
    if (key) affectedKeys.add(key);
  }
} else if (base) {
  targets = (diffPaths('AM') ?? []).filter(existsSync);
  const touched = diffPaths('ACMRD') ?? [];
  for (const p of touched) {
    const post = existsSync(p) ? parse(p) : parseAtBase(base, p);
    const key = post?.frontmatter?.translationKey;
    if (key) affectedKeys.add(key);
  }
} else {
  targets = allFiles; // local full run
  for (const key of index.keys()) affectedKeys.add(key);
}

if (targets.length === 0 && affectedKeys.size === 0) {
  console.log('content-gate: no changed posts to check. ✅');
  process.exit(0);
}

// --- Per-file checks (added/modified posts) --------------------------------
const REQUIRED = ['title', 'date', 'excerpt', 'lang', 'translationKey', 'maturity'];

for (const file of targets) {
  const name = basename(file);
  const { frontmatter: fm, body } = parse(file);

  if (!fm) {
    err(name, 'no parseable frontmatter block');
    continue;
  }
  for (const field of REQUIRED) {
    if (!fm[field]) err(name, `missing required frontmatter field "${field}"`);
  }
  if (fm.tagList.length === 0) err(name, 'no tags');

  const legacy = isLegacy(name, fm);
  const tier = fm.tagList.map((t) => t.toLowerCase()).find((t) => TIERS.includes(t));
  if (!tier && !legacy) err(name, `tags must include a tier (one of ${TIERS.join('/')})`);

  // Essays carry current claims — they need at least one source link.
  const hasLink = /\]\(https?:\/\//.test(body) || /https?:\/\/\S+/.test(body);
  if (tier === 'essay' && !hasLink && !legacy) {
    err(name, 'essay has no source link (the tier checklist requires linked sources)');
  }
  if (legacy) warn(name, 'pre-contract post: exempt from tier and source-link checks, style checks still apply');

  // English-only style warnings (advisory).
  if (fm.lang === 'en') {
    const words = body.trim().split(/\s+/).filter(Boolean);
    const ceiling = tier ? WORD_CEILINGS[tier] : null;
    if (ceiling && words.length > ceiling) {
      warn(name, `${words.length} words is over the ${tier} ceiling of ${ceiling} — edit it down or justify the length in the PR body`);
    }
    const dashes = (body.match(/—/g) || []).length;
    if (dashes > 0 && words.length / dashes < EM_DASH_PER_WORDS) {
      warn(name, `${dashes} em dashes in ${words.length} words (denser than 1/${EM_DASH_PER_WORDS})`);
    }
    // Block-level text keeps its line breaks (paragraph shape); `prose` is flat.
    // Headings are dropped, not inlined — an unterminated heading otherwise glues
    // itself to the sentence below it and reads as one long run-on.
    const blocks = stripCode(body)
      .replace(/`[^`]*`/g, ' ')
      .replace(/^#+ .*$/gm, '');
    // Emphasis markers come off before any sentence-level analysis: an italicised
    // question "*Who owns this?*" ends in "*", so the splitter never sees the
    // question mark and the volley check misses it entirely. `blocks` keeps the
    // markers because the paragraph filter needs list bullets at line start.
    const prose = blocks
      .replace(/\*+/g, '')
      .replace(/(^|\s)_+|_+(?=[\s.,;:!?]|$)/gm, '$1')
      .replace(/\n/g, ' ');
    const sentences = prose
      // A closing quote or bracket may sit after the terminator ("…a new service.")
      // — without it here, quoted sentences merge and report as one long run-on.
      .split(/(?<=[.!?]["'”’)\]]?)\s+/)
      .map((s) => s.trim())
      .filter(Boolean);

    for (const sentence of sentences) {
      const n = sentence.split(/\s+/).filter(Boolean).length;
      if (n > RUN_ON_WORDS) {
        warn(name, `long sentence (${n} words): "${sentence.split(/\s+/).slice(0, 8).join(' ')}…"`);
      }
    }
    const realSentences = sentences.filter((s) => s.split(/\s+/).filter(Boolean).length > 3);
    const longOnes = realSentences.filter((s) => s.split(/\s+/).filter(Boolean).length > EN_LONG_SENTENCE_WORDS).length;
    if (realSentences.length >= EN_LONG_SHARE_MIN_SENTENCES && longOnes / realSentences.length > EN_LONG_SHARE) {
      warn(
        name,
        `${longOnes} of ${realSentences.length} sentences run past ${EN_LONG_SENTENCE_WORDS} words (${Math.round((100 * longOnes) / realSentences.length)}%) — split where a sentence carries two moves (§3.29)`
      );
    }

    // 1. Contractions by default (human-voice.md §1 "No contractions, ever", §3.7).
    // The strongest single tell in our own published posts, and until now unchecked.
    const contracted = (prose.match(EN_CONTRACTION) || []).length;
    const expandable = (prose.match(EN_EXPANDABLE) || []).length;
    const ratio = contracted / (contracted + expandable || 1);
    if (expandable >= EN_CONTRACTION_MIN_EXPANDED && ratio < EN_CONTRACTION_RATIO) {
      warn(
        name,
        `uncontracted English: ${expandable} expandable form(s) ("do not", "it is") vs ${contracted} contraction(s) — contract by default, expand only for emphasis`
      );
    }

    // 2. Corrective pivots — signature move, capped at one per post (§3.2).
    // Counted per paragraph: the move is "X isn't A. It's B" inside one breath, so
    // a sentence ending one paragraph and a sentence opening the next are unrelated.
    // Matching across the blank line reported ordinary prose as a pivot.
    const pivots = blocks
      .split(/\n\s*\n/)
      .reduce((n, para) => {
        const flat = para.replace(/\*+/g, '').replace(/\n/g, ' ');
        return n + EN_PIVOT.reduce((m, re) => m + (flat.match(re) || []).length, 0);
      }, 0);
    if (pivots > EN_PIVOT_MAX) {
      warn(name, `${pivots} corrective pivots ("It is not X. It is Y." / "not just X but Y") — cap is ${EN_PIVOT_MAX} per post`);
    }

    // 3. Rhetorical-question volleys. A run of three is the tell §1 quotes; a
    // contrastive pair ("is this PR correct? should it have started?") is a real
    // device and stays legal, so the run threshold is 3, not 2.
    const questions = sentences.filter((s) => s.endsWith('?')).length;
    let run = 0;
    let volley = false;
    for (const s of sentences) {
      run = s.endsWith('?') ? run + 1 : 0;
      if (run >= 3) volley = true;
    }
    if (volley) warn(name, 'three questions in a row — humans ask one and answer it (§3.2)');
    else if (questions > EN_QUESTION_MAX) {
      warn(name, `${questions} questions — at most one should go unanswered (§3.2)`);
    }

    // 4. Burstiness. Uniform sentence length is the measurable machine signature
    // (human-voice.md §1 "Uniform burstiness"), and the rule STE inverts.
    const lengths = sentences
      .map((s) => s.split(/\s+/).filter(Boolean).length)
      .filter((n) => n > 2);
    if (lengths.length >= EN_BURSTINESS_MIN_SENTENCES) {
      const mean = lengths.reduce((a, n) => a + n, 0) / lengths.length;
      const sd = Math.sqrt(lengths.reduce((a, n) => a + (n - mean) ** 2, 0) / lengths.length);
      const cv = sd / mean;
      if (cv < EN_MIN_BURSTINESS) {
        warn(
          name,
          `even sentence rhythm (variation ${cv.toFixed(2)}, want ≥ ${EN_MIN_BURSTINESS}) — vary length on purpose (§3.3)`
        );
      }
    }

    // 5. Paragraph shape — at least one very short paragraph and one long one (§3.3).
    const paragraphs = proseBlocks(blocks);
    // Measured as spread, not as a required shape. The first version demanded a
    // 1-sentence paragraph *and* a 5-sentence one, which flagged three posts that
    // read fine — it was enforcing one particular rhythm rather than the absence of
    // uniformity. §3.3 asks for lumpiness, so that is what this measures.
    if (paragraphs.length >= 6) {
      const counts = paragraphs.map((p) => (p.match(SENTENCE_END) || []).length || 1);
      const spread = Math.max(...counts) - Math.min(...counts);
      if (spread < EN_MIN_PARAGRAPH_SPREAD || !counts.some((n) => n <= 2)) {
        warn(
          name,
          `paragraph lengths cluster (${Math.min(...counts)}–${Math.max(...counts)} sentences) — vary them on purpose, and let at least one paragraph run short (§3.3)`
        );
      }
    }

    // 6. Never-list lexicon and marketing adjectives (voiceprint Never, STE word rules).
    let lexHits = 0;
    for (const w of EN_LEXICON) {
      if (lexHits >= EN_MAX_REPORTED) break;
      if (new RegExp(`\\b${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'i').test(prose)) {
        lexHits++;
        warn(name, `never-list word "${w}" — say it plainly (voice.md §Never)`);
      }
    }

    for (const m of [...new Set([...prose.matchAll(EN_VERB_LEVERAGE)].map((x) => x[0]))].slice(0, EN_MAX_REPORTED)) {
      warn(name, `"${m}" — "leverage" as a verb is on the never-list; use "use" (the noun is fine)`);
    }

    // 6b. Unslop pattern sweep and colon density (human-voice.md §3.14–3.23).
    let unslopHits = 0;
    for (const { re, why } of EN_UNSLOP) {
      for (const m of new Set([...prose.matchAll(re)].map((x) => x[0].replace(/^,\s+/, '').toLowerCase()))) {
        if (unslopHits >= EN_MAX_REPORTED) break;
        unslopHits++;
        warn(name, `unslop: "${m}" — ${why}`);
      }
    }
    let plainHits = 0;
    for (const { re, why } of EN_PLAIN) {
      for (const m of new Set([...prose.matchAll(re)].map((x) => x[0].toLowerCase()))) {
        if (plainHits >= EN_MAX_REPORTED) break;
        plainHits++;
        warn(name, `plain: "${m}" — ${why}`);
      }
    }
    const colonWords = prose.split(/\s+/).filter(Boolean).length;
    const colons = (prose.match(EN_MID_COLON) || []).length;
    if (colons >= EN_COLON_MIN && colonWords / colons < EN_COLON_PER_WORDS) {
      warn(
        name,
        `${colons} mid-sentence colons in ${colonWords} words (denser than 1/${EN_COLON_PER_WORDS}) — a colon is for a list, definition or example; for a reveal, end the sentence or use a comma (§3.14)`
      );
    }

    // 7. Nominalisations and stiff connectives — STE's verb rules, the two that
    // survive contact with essay prose.
    for (const m of [...prose.matchAll(EN_NOMINALIZATION)].slice(0, EN_MAX_REPORTED)) {
      warn(name, `nominalisation "${m[0]}" — use the verb instead`);
    }
    const stiff = [...blocks.matchAll(EN_STIFF_CONNECTIVE)].map((m) => m[1]);
    for (const c of [...new Set(stiff)].slice(0, EN_MAX_REPORTED)) {
      warn(name, `sentence-initial "${c}" — "but"/"so" read more like speech (§3.8)`);
    }

    // 8. One name for one thing: a coined term is defined on first use, then
    // reused on purpose. Defined and never reused means it was decoration.
    if (fm.coinedTerm) {
      const uses = prose.toLowerCase().split(fm.coinedTerm.toLowerCase()).length - 1;
      if (uses < 2) {
        warn(name, `coined term "${fm.coinedTerm}" appears ${uses}× in the body — define it once, then reuse it or drop it`);
      }
    }

    // 9. Fabricated intellectual autobiography (docs/pipeline.md §10). A factual claim
    // about the author's mental history, not a style choice — the ledger, not this
    // script, settles whether the source material actually contains the story.
    let mentalHits = 0;
    for (const s of sentences) {
      if (mentalHits >= EN_MAX_REPORTED) break;
      if (EN_MENTAL_HISTORY.some((re) => re.test(s))) {
        mentalHits++;
        warn(name, `mental-history claim "${s.slice(0, 60)}${s.length > 60 ? '…' : ''}" — must trace to author material (pipeline §10), not narrative glue`);
      }
    }

    // 10. Nobody home — a cited argument with no author on the page. Reported as a
    // provenance finding, not a style one, and the remedy is deliberately *not* a
    // sentence: §3.5 is explicit that a first-person moment must trace to author
    // input and is never invented to fill a slot. A hit means go back and check
    // whether the Author Kernel had anything in it.
    // Count URLs, not link syntax. The essay-source check on line ~378 accepts any
    // https:// occurrence, and a piece that cites with bare URLs, reference
    // definitions or an MDX <a href> is as research-carried as one that cites with
    // brackets — it would be arbitrary for two checks in this file to disagree about
    // that on punctuation. Counting the scheme itself also counts each source once,
    // however it is written, where summing per-syntax patterns risked double-counting.
    // Counted over `blocks`, not `body`: a URL inside a fenced code example is a code
    // sample, not evidence, and the rest of this routine already reads code-stripped
    // text. A technical note whose only URLs sit in a snippet cites nothing.
    // All three provenance figures come from one parse of the body, so link syntax,
    // fence style and quote nesting stop being this check's problem.
    const isMdx = /\.mdx$/.test(name);
    const tree = parseBody(body, isMdx);
    const proseText = proseTextOf(tree, body);
    const externalLinks = sourceUrlsOf(tree, body).size;
    // Length measured over prose a reader reads — quotes and citations included, code
    // excluded. `words` keeps counting the raw body for the tier ceiling above, which
    // asks how much is on the page; this asks how much of it is prose.
    const proseWords = proseText.trim().split(/\s+/).filter(Boolean).length;
    const hasRoomForAuthor =
      proseWords >= EN_AUTHOR_MIN_WORDS &&
      (externalLinks >= EN_RESEARCH_MIN_LINKS || proseWords >= EN_AUTHOR_LONG_WORDS);
    if (hasRoomForAuthor) {
      const authored = stripQuotedSpeech(authoredTextOf(body, isMdx));
      const markers = (authored.match(EN_AUTHOR_MARKER) || []).length;
      const rate = (1000 * markers) / proseWords;
      if (rate < EN_MIN_AUTHOR_PER_KWORDS) {
        warn(
          name,
          `nobody home: ${markers} author marker(s) in ${proseWords} words (${rate.toFixed(1)}/1k, want ≥ ${EN_MIN_AUTHOR_PER_KWORDS}) — a literature review with a byline. Do NOT fix this by adding "I think": check whether the Author Kernel had material, and if it did not, that is an interview gap for the PR body (§3.5)`
        );
      }
    }

    // 11. The punchline metronome. Not "is there a short paragraph" (check 5 asks
    // that) but "is the short paragraph the beat" — an aphorism dropped every third
    // paragraph reads as a tic, and none of them lands.
    if (paragraphs.length >= EN_SOLO_PARA_MIN_PARAS) {
      // Closing quotes and brackets may sit between the terminator and the space, as
      // the sentence splitter above already allows. Without that, `He said "It
      // worked." She disagreed.` counts zero terminators and reads as a punchline.
      const solo = paragraphs.filter((p) => (p.match(SENTENCE_END) || []).length <= 1).length;
      const share = solo / paragraphs.length;
      if (share > EN_MAX_SOLO_PARA_SHARE) {
        warn(
          name,
          `punchline metronome: ${solo} of ${paragraphs.length} paragraphs (${Math.round(100 * share)}%) are a single sentence — save the punch for the one place it matters and let the rest carry information (§1, §3.2)`
        );
      }
    }

    // 12. Template closers across the shelf (§3.4). Every other rule in the playbook
    // can be checked inside one file; this one can only be seen by reading the
    // archive, which is why it went unchecked while five posts converged on the same
    // ending. Only active posts count — see the constant's note on why the comparison
    // is the whole shelf rather than a three-post window, and why a withdrawn piece
    // drops out of it.
    // A withdrawn post is off the shelf, so its framing is nobody's to reuse or to
    // rewrite: asking it to find a different closer would be asking for an edit to a
    // piece the site no longer presents. Both sides of the comparison are active-only.
    const closer = lifecycle(fm) === 'active'
      ? paragraphs.slice(-EN_CLOSER_PARAGRAPHS).join(' ')
      : '';
    for (const frame of EN_CLOSER_FRAMES) {
      if (!usesCloserFrame(closer, frame)) continue;
      const others = [];
      for (const [key, pair] of index) {
        if (key === fm.translationKey || !pair.en) continue;
        if (lifecycle(pair.en.frontmatter) !== 'active') continue;
        const tail = proseParagraphs(pair.en.body).slice(-EN_CLOSER_PARAGRAPHS).join(' ');
        if (usesCloserFrame(tail, frame)) others.push(key);
      }
      if (others.length > EN_CLOSER_FRAME_MAX) {
        warn(
          name,
          `template closer: ${others.length} other active posts also end on ${frame.label} (${others.slice(0, 3).join(', ')}${others.length > 3 ? ', …' : ''}) — find a different framing (§3.4, applied across the live archive rather than the last three posts)`
        );
      }
    }
  }

  // Chinese style warnings (advisory) — the gate used to be silent on zh, which
  // let translation-ese through. All lenient, all warn-only; glossary terms are exempt.
  if (fm.lang === 'zh') {
    const glossary = existsSync('research/glossary.md')
      ? readFileSync('research/glossary.md', 'utf8').toLowerCase()
      : '';
    const prose = stripCode(body).replace(/`[^`]*`/g, ' ');
    const hanTotal = countHan(prose);
    const sentences = prose.split(/(?<=[。！？；\n])/).map((s) => s.trim()).filter(Boolean);

    // 1. Over-long sentences (mirror the English run-on check, by Han count).
    let longCount = 0;
    for (const s of sentences) {
      if (countHan(s) > ZH_RUN_ON_CHARS && longCount < ZH_MAX_REPORTED) {
        longCount++;
        warn(name, `long zh sentence (${countHan(s)} Han chars): "${s.slice(0, 16)}…"`);
      }
    }

    // 2. Abstract-noun stacking inside one sentence — reads as a framework, not a claim.
    let abstractCount = 0;
    for (const s of sentences) {
      const hits = ZH_ABSTRACT.filter((w) => s.includes(w));
      if (hits.length >= ZH_ABSTRACT_PER_SENTENCE && abstractCount < ZH_MAX_REPORTED) {
        abstractCount++;
        warn(name, `abstract-noun stack (${hits.join('/')}) — consider a concrete example: "${s.slice(0, 16)}…"`);
      }
    }

    // 3. "Proving" template sentences.
    for (const t of ZH_TEMPLATE) {
      if (t.re.test(prose)) warn(name, `template phrasing ${t.label} — say it plainer or cut`);
    }
    // 套话/黑话 and the staged reveal (human-voice.md §3.32, §3.37). Headings are left out,
    // as the English checks leave them out.
    const bodyProse = prose.replace(/^#+ .*$/gm, '');
    for (const m of [...new Set(bodyProse.match(ZH_STOCK) || [])].slice(0, ZH_MAX_REPORTED)) {
      warn(name, `套话 "${m}" — 删掉，或换成它具体指的那件事 (§3.37)`);
    }
    for (const m of [...new Set(bodyProse.match(ZH_REVEAL) || [])].slice(0, ZH_MAX_REPORTED)) {
      warn(name, `"${m}…" — 先铺垫再揭晓的句式，直接说答案 (§3.32)`);
    }
    // Heavily stacked 不是…而是… (the zh form of "It is not X. It is Y." — fine once, noise repeated).
    const cleft = (prose.match(/不是[^，。、]{1,20}而是/g) || []).length;
    if (cleft >= 3) warn(name, `"不是…而是…" used ${cleft}× — vary the rhythm (voice.md §Rhythm)`);

    // 3b. 万能动词 — the Chinese half of STE's "use a verb, not a nominalisation"
    // rule, and 余光中's first 欧化 symptom (human-voice.md §12).
    const emptyVerbs = [...prose.matchAll(ZH_EMPTY_VERB)].map((m) => m[0]);
    if (emptyVerbs.length > ZH_EMPTY_VERB_MAX) {
      const sample = [...new Set(emptyVerbs)].slice(0, 3).join('、');
      warn(name, `万能动词 ${emptyVerbs.length} 处（${sample}）— 还原成动词（"进行研究"→"研究"）`);
    }

    // 4. English residue that has a natural Chinese rendering (glossary terms exempt).
    for (const w of ZH_ENGLISH_RESIDUE) {
      if (new RegExp(`\\b${w}\\b`, 'i').test(prose) && !glossary.includes(w.toLowerCase())) {
        warn(name, `English term "${w}" in zh prose — render it in Chinese or add to glossary`);
      }
    }

    // 5. Concrete-scene density — a grounded piece names real work, not just systems.
    const sceneHits = ZH_SCENE.reduce((n, w) => n + (prose.split(w).length - 1), 0);
    const expected = Math.floor(hanTotal / ZH_SCENE_PER_CHARS);
    if (expected > 0 && sceneHits < expected) {
      warn(name, `only ${sceneHits} concrete-scene word(s) in ${hanTotal} Han chars (≈${expected} expected) — the piece may read abstract`);
    }

    // 6. Dash density — don't mirror English em-dash placement mechanically (voice.md §48).
    const dashes = (prose.match(/——|—/g) || []).length;
    if (dashes > 0 && hanTotal / dashes < ZH_DASH_PER_CHARS) {
      warn(name, `${dashes} dashes in ${hanTotal} Han chars (denser than 1/${ZH_DASH_PER_CHARS}) — 。/，/而/但 often read better in zh`);
    }

    // 7. Fabricated intellectual autobiography, zh half (docs/pipeline.md §10).
    let mentalHits = 0;
    for (const s of sentences) {
      if (mentalHits >= ZH_MAX_REPORTED) break;
      if (ZH_MENTAL_HISTORY.some((re) => re.test(s))) {
        mentalHits++;
        warn(name, `mental-history claim "${s.slice(0, 24)}…" — must trace to author material (pipeline §10), not narrative glue`);
      }
    }
  }
}

// --- Pairing checks (every affected translationKey) ------------------------
// One side present = an orphan (added one side, or deleted one side). Zero
// sides = the whole post was removed, which is allowed.
for (const key of affectedKeys) {
  const pair = index.get(key) ?? {};
  const present = (pair.en ? 1 : 0) + (pair.zh ? 1 : 0);
  if (present === 1) {
    const where = `translationKey "${key}"`;
    if (!pair.en) err(where, 'missing English version (.en.md) — orphaned bilingual pair');
    if (!pair.zh) err(where, 'missing Chinese version (.zh.md) — orphaned bilingual pair');
  } else if (present === 2) {
    if (pair.en.frontmatter.date !== pair.zh.frontmatter.date)
      warn(`translationKey "${key}"`, `date differs between en/zh (${pair.en.frontmatter.date} vs ${pair.zh.frontmatter.date})`);
    if (pair.en.frontmatter.maturity !== pair.zh.frontmatter.maturity)
      warn(`translationKey "${key}"`, 'maturity differs between en/zh versions');
  }
}

// --- Report -----------------------------------------------------------------
const lines = [`## Content gate\n`, `Checked ${targets.length} changed post${targets.length === 1 ? '' : 's'}, ${affectedKeys.size} translation key${affectedKeys.size === 1 ? '' : 's'}.\n`];
if (errors.length) {
  lines.push(`### ❌ Errors (block merge)\n`, ...errors.map((e) => `- ${e}`), '');
}
if (warnings.length) {
  lines.push(`### ⚠️ Warnings (advisory)\n`, ...warnings.map((w) => `- ${w}`), '');
}
if (!errors.length && !warnings.length) lines.push('All checks passed. ✅');

const report = lines.join('\n');
console.log(report);
if (process.env.GITHUB_STEP_SUMMARY) {
  try {
    execSync(`cat >> "$GITHUB_STEP_SUMMARY"`, { input: report });
  } catch {
    /* summary is best-effort */
  }
}

process.exit(errors.length ? 1 : 0);
