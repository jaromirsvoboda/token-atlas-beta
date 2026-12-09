# Pass 12 lane D (§8): ledger notes

No new numbers. Every fact below was cut or shortened, not changed.

## src/lib/StructuredTax.svelte (struct-note)
- Old: "Compacting cuts this payload from 34 o200k tokens to 20, 41% fewer. Stripping the indentation alone brings it to 28 ... Indenting with tabs instead raises the count to 36."
- New: "Compacting cuts this payload from 34 tokens to 20, 41% fewer; indenting with tabs instead of spaces gives 36 tokens against 34." (FieldGuide cites the 36 against 34.)
- Verified: StructuredTax.test.ts counts the shipped payload with o200k: 34 before, 20 after JSON.stringify(JSON.parse()), round(14/34*100) = 41. 36 for tabs is pinned by a test that re-indents the payload with tabs and counts it. The 28 (indentation only) claim is removed; retire its ledger row.

## src/lib/RequestLedger.svelte
- Old: paragraph with 286 / 497 (auto or none) and 406 / 589 (any or tool) tokens, and "Anthropic publishes no figure for Fable 5.2, or for Opus and Sonnet 5.5 with any or tool."
- New (prose): "Providers add a few tokens per message for role markers and, when tools are present, a few hundred for their own tool-use prompt (the row title has the exact figure)."
- The figures stay in the TOOL_PROMPT table in code and in the title of the "Provider tool-use system prompt" row (built from that table). RequestLedger.test.ts checks the Sonnet 4.6 title (497 / 589) and the row's token count.
- Old cartouche: "Images, PDFs and audio are billed as tokens too; each provider sets the counts, often by resolution or page count. This page counts text only." New: "Images, PDFs and audio are billed as tokens too; this page counts text only."
- New figure caption (dynamic): "The same request in dollars: input $X, reserved output $Y. Output is N% of the tokens and M% of the cost." Computed from the same rates as the totals line.

## src/lib/CachingSimulator.svelte
- Old lede: "Reading from the cache costs 10% of the input price or less on every current model in the table (the legacy GPT-4o row pays half)." Removed; the per-model read percentages are in CostReference (tested against PRICE_SNAPSHOT in CostReference.test.ts).
- New lede: "Providers bill a repeated prompt prefix at a fraction of the input price. The cache matches the exact token sequence, so a timestamp near the top breaks it; put stable instructions and tool schemas first."
- Eligibility line reworded, same facts (minimums come from minimumCacheTokens). Break-even request in the new chart is computed from cacheEstimate and tested against it request by request.

## src/lib/CostReference.svelte
- Counting table became a three-item list, same facts (endpoints, 30% sentence, Gemma sentence). Caching table now lists reading / writing / minimum prefix; lifetimes and the Gemini 4 implicit-caching note moved into a closed <details>. Google writing cell shortened to "Hourly storage fee on explicit caches, left out of our estimate" (dropped "listed for 3.8 Flash and 3.5 Flash-Lite"). All source links kept.

## src/lib/CostCalculator.svelte
- Estimate cartouche merged into the disclaimer caption: "≈ estimated: counts for the Claude, Gemini and GPT-6 rows use o200k as a stand-in, because their tokenizers are not public; the reference panel at the end of this section gives each provider's route to the exact number." The sentence that GPT-5, GPT-4o and GPT-3.5 Turbo counts are exact was dropped (those rows carry no ≈).
- Takeaway: "All three providers also sell a Batch API at half the standard rate, for requests that can wait for an asynchronous answer." now "All three providers halve the rate in a Batch API, for requests that can wait." Same claim.

## Revision after review
- RequestLedger tool-prompt row now shows its figures as visible small text: "497 tokens with tool choice auto or none; 589 with any or tool." (figures from the TOOL_PROMPT table, from Anthropic's pricing page as before). Where no figure exists: "No published figure for this model; the row is zero and the real total can be higher." This replaces my earlier "OpenAI/Google publishes no ... figure" wording; it no longer asserts what a provider publishes (the only provider claim, Anthropic having none for Fable 5.2 and for Opus/Sonnet 5.5 with any or tool, is the one the old paragraph made, and is shown as "no published figure for any or tool, entered as zero").
- CostReference: "Our Claude rows do not add this 30%: it compares Claude with earlier Claude, not with o200k." The cached_tokens sentence moved to the OpenAI counting item.
- CostCalculator takeaway no longer states the output-to-input price multiple (3 to 8 times etc.); retire the ledger row for it. It reads: "A reasoning model’s thinking is billed as part of the reply. All three providers halve the rate in a Batch API, for requests that can wait."
- Dollar-bar caption: "The same request in dollars: input $X (solid), reserved output $Y (hatched), if the reply uses all of it. Output is N% of the tokens and M% of the cost."
