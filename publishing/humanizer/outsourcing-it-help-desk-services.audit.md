# Humanizer audit: outsourcing-it-help-desk-services (2026-12-29 batch)

Skill: ~/.config/opencode/skills/humanizer/SKILL.md (commit a32f24407364c74c812b43c15926d638bee1e072)
Policy: plain-language-humanizer-2026-12-08
Passes run in order: humanize, audit, final_fix.

Pre-edit draft: publishing/humanizer/outsourcing-it-help-desk-services.before.md (saved by the prior session from the working draft, kept unchanged, hash in the report).
Final article: publishing/2026-12-29/outsourcing-it-help-desk-services.md (hash in the report).
Structured rendering copy: app/dec29-batch.ts, registered in app/data.ts, same prose blocks.

## What changed in the humanize pass

- Read the whole saved draft, all 8 headings in order: H1, the 6 sheet-outline H2 sections, and References. Kept the exact outline headings and the required comparison table word for word.
- Normalized the H1 to sentence case ("Outsourcing IT help desk services") and matched the frontmatter title to the sheet metadata field ("outsourcing it help desk services").
- Removed AI tells found on the read-through: the staged transition "Now for the drawbacks" became "The drawbacks are real too"; the saying "Billing can be a trap" became "Watch your bill, too"; the framing line "The goal is simple" was cut; and the repeated "One table" in the closing lines of the decision section became "It can show which vendor really listens."
- Removed the four-sentence paragraph that mixed vendor pricing with the drawbacks list. Split it into short 2-3 sentence paragraphs at the natural topic boundary, without dropping any idea.
- Split other long paragraphs so every body paragraph holds 2-3 sentences (runbooks, first-touch fix rate, cost-per-ticket math, pilot period, sample figures).
- Explained niche terms at first use: runbooks ("the written steps for common fixes") and first-touch fix rate ("the share of tickets fixed on the first reply").
- Simplified wordy sentences: "A small firm can buy a full team for less than it costs to hire a few people" became "less than a few hires cost"; "A busy month can bring a bill that is much higher than last month" became "a much higher bill"; "evening and weekend gap" became "night and weekend gaps".
- Kept plain verbs, contractions-free short sentences, and the third-grade voice. No em dashes, en dashes, curly quotes, bold labels, or forced triads were introduced or found.

## Facts preserved

- All 6 outline headings and the writer-command coverage (concept, pros and cons, decision factors, in-house vs outsourced comparison, operational impact, best practices).
- The 10-row comparison table (Feature, In-house IT help desk, Outsourced IT help desk) is unchanged from the saved draft.
- Internal link kept exactly once in the service handoff paragraph: https://outsourcedhelpdeskservices.com/services/level-one-ticket-triage.
- The cost-per-ticket math and the 60-90 day pilot period stay labeled as examples, with "Every firm and vendor is different."
- References kept: Corsica Technologies, CMIT Solutions, Atlassian, HCLTech. Reference lines were changed to linked titles in the site's standard format; no access-date claim was invented for pages that could not be read.
- No invented prices, statistics, offers, or guarantees. No placeholders.

## Final gate metrics (on the final Markdown file)

- Words in prose: 1896; sentences: 198; average sentence length: 9.58 words; estimated grade: 3.76; sentences over 25 words: 0.
- Body length including headings and table: 2073 words, inside the 1,600-2,400 target.

## Result

All 8 headings reviewed in order; unreviewed_sections is empty. Plain-language review passed on the actual file via humanizer_gate.review_errors.
