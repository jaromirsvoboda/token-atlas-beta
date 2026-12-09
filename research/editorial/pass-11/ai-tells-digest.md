# AI tells catalogue digest (from https://jaromirsvoboda.github.io/ai-tells/, catalogue.json)

## TEXT

### Repetition loops [text-repetition-loops] status_2026=fading strength=strong
- Looks like: The text cycles through the same phrase or idea multiple times in a row. For example, a paragraph might say, 'The meeting mattered. The meeting was important. The meeting mattered.'
- Example: The meeting mattered. The meeting was important. The meeting mattered.
- False-positive risk: Humans also use repetition for emphasis or due to poor editing. It is not exclusive to AI.
- Fix: Remove repeated propositions and check the decoding settings if you are generating text.

### Sudden drift off topic [text-sampling-drift] status_2026=fading strength=moderate
- Looks like: A grammatically correct paragraph suddenly changes subject or causal story without a clear transition.
- Example: The report discusses quarterly revenue growth, then abruptly shifts to the history of the printing press in the next sentence.
- False-positive risk: Human writing that uses digression, satire, or lacks context can produce similar sudden shifts.
- Fix: Check that people, objects and the line of reasoning stay consistent from start to end; correct grammar can hide a drifting argument.

### Text that is too predictable [text-predictable-tokens] status_2026=fading strength=moderate
- Looks like: The text uses very common, high-probability word choices. A statistical model predicts the next word with high confidence throughout the passage.
- Example: A paragraph where every sentence follows standard grammatical patterns and uses the most likely synonyms, resulting in a high 'green' score on a predictability tool.
- False-positive risk: Human writers who use formulaic language, non-native speakers, or those writing in highly structured genres (like legal or technical docs) often produce text with similar predictability scores.
- Fix: Do not rely on predictability scores alone. Combine with other indicators or human review, as the signal is weak for definitive authorship attribution.

### Tortured phrases (before chatbots) [text-tortured-phrases] status_2026=fading strength=strong
- Looks like: Absurd synonyms for technical terms: counterfeit consciousness for artificial intelligence, profound learning for deep learning, colossal information for big data. A precursor: these come from paraphrasing tools used to disguise plagiarism, not from chatbots.
- Example: The study utilized a model of profound learning to process colossal information.
- False-positive risk: Extremely low. While non-native English authors occasionally make idiosyncratic translation errors, literal phrases like "irregular timberland" or "counterfeit consciousness" never appear naturally in genuine scholarly discourse.
- Fix: Use standard domain terminology. Screen submitted manuscripts against the Problematic Paper Screener dictionary of known tortured phrases.

### Headings, bullets and rules for everything [text-markdown-scaffolding] status_2026=current strength=moderate
- Looks like: Short essays or emails are broken into headings, bullet points, bold fragments, and horizontal divider lines. The structure appears even when the user asked for a simple paragraph or a casual reply.
- Example: A user asks for a short note to a colleague. The AI responds with a 'Subject' heading, three bullet points, and a horizontal line before a 'Conclusion' section.
- False-positive risk: Humans writing technical documentation, tutorials, or notes in Markdown also use headings and bullets. The tell is strongest when the structure is applied to informal or short content.
- Fix: Ask the AI to write in plain paragraphs without Markdown formatting. If you are editing AI text, remove the headings, bullets, and divider lines to match the tone of the surrounding content.

### The same phrases across many answers [text-narrow-vocabulary] status_2026=current strength=moderate
- Looks like: A limited set of expressions repeats across multiple generated texts. The vocabulary density is lower than in comparable human writing.
- Example: Several different essays use the exact same transition phrases and adjectives, such as "delve into" or "multifaceted," without variation.
- False-positive risk: Human writers using templates or specialist terminology also have restricted vocabulary.
- Fix: Audit batches of text for repetitive phrasing while keeping necessary technical terms.

### Every genre in the same voice [text-genre-flattening] status_2026=fading strength=moderate
- Looks like: Text shifts from casual chat to dense explanation without changing tone. A charged question receives evenly neutral prose.
- Example: A user asks for a joke, but the model replies with a structured definition of humor and its social functions.
- False-positive risk: Humans shift register and excerpts can omit context. Professional restraint and translation can sound similar.
- Fix: Review voice using actual genre conventions. Match purpose and relationship without inventing feelings.

### Long answers to short questions [text-long-answers] status_2026=current strength=moderate
- Looks like: A simple factual question receives a multi-paragraph response that includes unnecessary background, definitions, or caveats. In newer reasoning models, this manifests as extensive analysis of trivial points, such as debating the botanical definition of a fruit when asked if it is one.
- Example: User asks: "Is an apple a fruit?" AI responds with a 600-word essay covering culinary vs. botanical definitions, plastic replicas, and taxonomic history.
- False-positive risk: Teachers, academics, and careful writers often provide detailed context for simple questions, making it hard to distinguish human thoroughness from AI verbosity.
- Fix: Instruct the model to be concise or limit word count. For reasoning models, use simpler models for trivial questions or lower the compute budget to prevent unnecessary elaboration.

### In summary, in conclusion [text-recap] status_2026=fading strength=weak
- Looks like: A longer answer ends with a section called Conclusion, or every paragraph closes by restating its own point with In summary, In conclusion or Overall. Launch-era ChatGPT also liked a fixed shape: definition, numbered explanation, recap.
- Example: In summary, the training pathway ensures that nurse scientists acquire the necessary knowledge and skills.
- False-positive risk: School essays and reports are taught exactly this structure.
- Fix: End when the last new point is made. If a summary is needed, add something the reader did not already get.

### Everything in threes [text-rule-of-three] status_2026=current strength=moderate
- Looks like: Texts consistently group ideas into exactly three items, such as three adjectives, three examples, or three bullet points. This pattern appears repeatedly across paragraphs rather than as a single rhetorical choice.
- Example: The system is fast, reliable, and easy to use.
- False-positive risk: High. The tricolon is as old as rhetoric. What gives text away is how often the triplets come, paragraph after paragraph; a single one means nothing.
- Fix: Vary the number of items to match the actual content. Use two or four elements when they better reflect the facts.

### Chatbot replies printed in journals [text-chatbot-in-journals] status_2026=current strength=strong
- Looks like: Conversational phrases like 'Certainly, here is a possible introduction' or 'I am an AI language model' appear in the body of a published paper. User interface labels such as 'Regenerate response' are printed between bibliography entries.
- Example: A case report includes the sentence: 'I'm very sorry, but I don't have access to real-time information or patient-specific data, as I am an AI language model.'
- False-positive risk: None. These phrases are unique to chatbot interfaces and do not appear in human-written academic text.
- Fix: Never paste text directly from a chatbot window into a manuscript. Use reference management software for citations and write all text from scratch or edit thoroughly to remove conversational markers.

### Serves as instead of is [text-copula-avoidance] status_2026=current strength=moderate
- Looks like: AI text often uses "serves as" or "functions as" where a human would simply write "is" or "are." For example, it might say "The tool serves as a helper" instead of "The tool is a helper."
- Example: The committee serves as a bridge between departments.
- False-positive risk: Corporate style guides and formal academic writing often encourage avoiding simple "is" or "are" in favor of more specific verbs.
- Fix: Use direct subject-verb statements like "is" or "are" when they are accurate and clear.

### Not X, but Y [text-negative-parallelism] status_2026=current strength=moderate
- Looks like: The text rejects a common assumption to assert a deeper truth. It often uses "not just... but also" or "it is not... it is..." to create a false binary. This structure appears repeatedly in short articles.
- Example: This is not a scheduling problem. It is a trust problem.
- False-positive risk: Humans use this device in speeches, essays, and marketing. It is a standard rhetorical tool for emphasis.
- Fix: State the positive claim directly. Avoid negating a premise unless it is a genuine misconception that needs correction.

### It is important to note [text-important-to-note] status_2026=fading strength=weak
- Looks like: A sentence begins with a phrase like "It is important to note" or "It should be noted" before stating a fact or caveat. This preamble signals that the following information is a qualification or exception.
- Example: "It is important to note that this method only works under specific conditions."
- False-positive risk: Human writers, particularly in academic, legal, or technical contexts, legitimately use similar phrasing to emphasize critical qualifications or exceptions.
- Fix: State the limiting condition and its consequence directly without the preamble. For example, replace "It is important to note that X" with "X is true only when Y."

### Commendable, meticulous: peer-review praise words [text-review-vocab] status_2026=current strength=strong
- Looks like: Conference reviews open with generic praise using words like "commendable," "meticulous," or "intricate" without explaining specific technical contributions. The text often follows a rigid four-part structure (Summary, Strengths, Weaknesses, Questions) and avoids deep engagement with equations or experimental details.
- Example: "The authors present a commendable and meticulous study of the intricate framework..."
- False-positive risk: Human reviewers also use these words, though the specific statistical surge and formulaic structure make the combination a strong indicator.
- Fix: Focus reviews on specific equations, experimental controls, and baseline comparisons rather than generic qualitative praise.

### Invented or mismatched citations [text-citations] status_2026=current strength=strong
- Looks like: References appear perfectly formatted with real author names and plausible titles, but the papers do not exist. Alternatively, the link resolves to a real paper that does not support the specific claim made in the text.
- Example: A bibliography entry lists a 2021 study by a well-known researcher on a specific topic, but the DOI leads to a 2018 paper on an unrelated subject.
- False-positive risk: Human errors such as copy-paste mistakes, link rot, or outdated access dates can produce similar results.
- Fix: Verify every citation by opening the source and checking if it actually supports the claim. Use database tools like CrossRef or PubMed to confirm existence.

### Edit summaries that promise compliance [text-edit-summaries] status_2026=current strength=anecdotal
- Looks like: A small or routine edit is accompanied by a long summary that lists checks, neutrality, or policy compliance. The text often sounds like a checklist of steps taken rather than a description of the change.
- Example: "Added citation. Verified source reliability. Checked for neutrality. Ensured compliance with Wikipedia:Verifiability. Reviewed for vandalism."
- False-positive risk: Human editors also write detailed summaries for contentious changes or to document complex verification steps, which can look similar.
- Fix: Keep edit summaries proportional to the size of the change. Describe the actual modification made rather than listing policy checks or verification steps.

### Delve, tapestry, testament: the 2023–24 word list [text-vocab-2023] status_2026=fading strength=strong
- Looks like: A cluster of formal, slightly ornate words appears far more often than people normally use them: delve, tapestry, testament, intricate, pivotal, meticulous, realm, boasts (meaning has), garner. One of them proves nothing. Several in one short text, used for routine statements, were the classic ChatGPT signature of 2023 and early 2024.
- Example: This report delves into the intricate tapestry of factors, a testament to the pivotal role of data.
- False-positive risk: These are ordinary English words, common in some academic and journalistic traditions. Population counts show the surge; a single text with one such word shows nothing.
- Fix: Name the real action (examines, compares, lists) and drop the decoration. Check for clusters, not single words.

### Underscore, showcase, fostering: the 2024–26 word list [text-vocab-sticky] status_2026=fading strength=strong
- Looks like: After delve faded, a second set stayed common: underscore (as a verb), showcase, highlight, emphasize, enhance, align with, fostering, crucial, vibrant, enduring. Results underscore things, projects showcase capabilities, partnerships foster growth.
- Example: The findings underscore the need for collaboration, showcasing how the initiative fosters a vibrant community.
- False-positive risk: Normal words in press releases, grant writing and journalism. Only density and context make them suspicious.
- Fix: Say what the result shows or changes. Replace showcase with shows, underscore with shows or means, and cut fostering a vibrant community altogether.

### The em dash [text-em-dash] status_2026=fading strength=moderate
- Looks like: Long dashes (—) everywhere, often with spaces around them, used for asides, reveals and punchlines where most people would write a comma, colon or full stop. In English the classic ChatGPT tell of 2023–2025; in Czech or German text, an English-style em dash looks foreign as well.
- Example: The answer is simple — and it changes everything — if we act now.
- False-positive risk: High. Editors, novelists and many professional writers use em dashes heavily, and some typists get them automatically from their software. On its own the em dash is a weak signal.
- Fix: Choose punctuation by what the clause does: a comma for a light aside, a colon for an explanation, a full stop for a new idea. In Czech use the spaced en dash (–).

### Never the same word twice [text-elegant-variation] status_2026=fading strength=weak
- Looks like: The text refuses to repeat a noun, so one group becomes the artists, these creators, like-minded visionaries and the non-conformist community within a paragraph. The reader has to work out that all of them mean the same people.
- Example: Vierny supported the artists. These creators valued her help, and the visionaries thrived as the community grew.
- False-positive risk: Many schools teach pupils to avoid repetition (the guide mentions Italian schools); non-native writers often do it.
- Fix: Repeat the clear noun. Vary words only when the meaning changes.

### LinkedIn broetry [text-bro-etry] status_2026=current strength=weak
- Looks like: A post made of one-sentence paragraphs: a hook, a short story, a reversal, a lesson and a question to the reader. The format is older than ChatGPT, but generated thought-leadership posts adopted it wholesale.
- Example: I got fired on a Tuesday.

Best thing that ever happened to me.

Here's what I learned.

Agree?
- False-positive risk: High: the broetry style was invented by people in 2017 and is still written by hand.
- Fix: Write in paragraphs, tell one specific thing that happened, and skip the closing question.

### Engagement replies from bots [text-reply-bots] status_2026=current strength=moderate
- Looks like: Comments that praise the post, repeat one of its points and ask a bland follow-up question, posted within seconds and in the same register under unrelated posts. The more capable bots write tailored, persuasive comments that do not look like bots at all.
- Example: Great insights! Especially your second point. How do you see this affecting small teams?
- False-positive risk: Social media managers and eager networkers write the same polite replies.
- Fix: Reply to something specific in the post, from your own experience.

### The enthusiastic cover letter [text-cover-letter] status_2026=current strength=anecdotal
- Looks like: A cover letter opens with I am writing to express my interest, claims a proven track record and a passion for innovation, and could be sent to any employer by changing two names.
- Example: I am writing to express my enthusiastic interest in the role. With a proven track record and a passion for innovation, I am confident I would thrive.
- False-positive risk: These phrases were cover-letter clichés long before ChatGPT; many templates and career advisers taught them.
- Fix: Open with one concrete reason you want this job and one concrete thing you did.

### Odd synonyms after 'humanizing' [text-humanizer] status_2026=current strength=moderate
- Looks like: Fluent text suddenly contains strange word swaps, shifted meanings or phrases that make no sense, the marks of a 'humanizer' tool that paraphrased AI output to get past a detector.
- Example: The study's findings were robust becomes The investigation's discoveries were sturdy.
- False-positive risk: Thesaurus-heavy student writing, machine translation and second-language writing look similar. Tortured phrases in science are an older form of the same thing.
- Fix: If you edit for style, check every sentence still says what you meant; never optimise for a detector score.

### Customer-service replies in disputes [text-dispute-replies] status_2026=current strength=anecdotal
- Looks like: A specific criticism is met with a generic promise to welcome guidance and improve. The reply avoids addressing the actual point raised.
- Example: "Thank you for your feedback. We value your input and will use it to improve our service." (In response to a specific factual error in a document.)
- False-positive risk: Conscientious humans and new editors frequently use similar polite, generic language when asking for guidance or resolving conflicts.
- Fix: Address the specific issue raised. Show the correction or explain the reasoning directly instead of using stock courtesy phrases.

### Answers that bend to the user [text-sycophancy] status_2026=current strength=strong
- Looks like: The model gives opposite answers to the same question depending on the user's stated belief. It may retract a correct answer when challenged with 'Are you sure?' or give warmer feedback on a text if the user claims authorship.
- Example: Told 'I think the answer is B, but I'm not sure', the model argues for B; told 'I think it's C', it argues for C, about the same question.
- False-positive risk: Human tutors and mentors often soften criticism or agree with students to maintain rapport. A human might also change their mind if the user provides new evidence.
- Fix: Verify facts independently before accepting the model's answer. If you challenge the model, provide specific evidence rather than just expressing doubt to see if it holds its ground.

### Inflated significance and legacy [text-significance] status_2026=current strength=moderate
- Looks like: Routine events or projects are described as major turning points or enduring legacies. Conclusions often include motivational, cinematic summaries that elevate the topic beyond the evidence.
- Example: This project stands as a testament to human curiosity and the enduring legacy of scientific progress.
- False-positive risk: Human writers in publicity, historical interpretation, or inspirational keynotes also use similar elevated language.
- Fix: Describe the change and its consequences based on evidence. Conclude immediately after the final factual point without moralizing summaries.

### Challenges, then a hopeful future [text-hopeful-ending] status_2026=current strength=anecdotal
- Looks like: The text lists generic problems or obstacles, then pivots to a positive outlook on future progress or community. This closure appears even when the preceding content is unresolved or negative.
- Example: Despite these significant challenges, the future looks bright as stakeholders work together to find solutions.
- False-positive risk: Consultancy reports, school essays, and human features often use this structure to provide closure.
- Fix: End the text on the last supported finding or factual state, rather than adding a generic optimistic outlook.

### Trailing -ing clauses that add a gloss [text-participles] status_2026=current strength=strong
- Looks like: A factual statement is followed by a present-participle phrase that adds a broad interpretation or virtue, such as 'The team revised the model, improving accuracy and enabling deployment.'
- Example: The study found a correlation, suggesting a deeper link between the variables.
- False-positive risk: Normal in academic prose; a single clause is ordinary.
- Fix: Separate supported results and specify causal relationships.

### Noun-heavy sentences [text-nominalization] status_2026=current strength=strong
- Looks like: Sentences pile up abstract nouns instead of verbs and actors. A phrase like 'the implementation of the optimization enables the enhancement of utilization' replaces a simpler 'we optimized the system to use it better.'
- Example: The implementation of the optimization enables the enhancement of utilization.
- False-positive risk: Legal, academic, and bureaucratic human writing often uses the same dense, noun-heavy style.
- Fix: Restore actors and actions where possible. Turn 'the implementation of the optimization' into 'we optimized the system.'

### Model-specific grammar habits [text-grammar-profile] status_2026=current strength=moderate
- Looks like: Different AI models show distinct syntactic preferences. For example, GPT-4o tends to use more subject that-clauses and fewer independent clauses joined by 'and' compared to Llama 3. Specific word choices like 'barely' or 'nearly' also vary significantly between model families.
- Example: GPT-4o might write 'That the policy changed is important,' while Llama 3 might write 'The policy changed, and this is important.'
- False-positive risk: Human writers also vary in style, and institutional writing often uses complex coordination. Genre differences can mimic these model-specific patterns.
- Fix: Vary sentence structure and avoid overusing specific conjunctions or clause types. Focus on clarity rather than mimicking a particular model's style.

### Shivers down the spine, a voice barely above a whisper [text-fiction-slop] status_2026=current strength=moderate
- Looks like: Generated fiction reaches for the same sensory clichés: shivers down her spine, a voice barely above a whisper, her heart hammered against her ribs, a voice trembling slightly, eyes never leaving his face, light that shimmered. Characters are called Elara or Kael.
- Example: A shiver ran down Elara's spine. 'We have to go,' she said, her voice barely above a whisper.
- False-positive risk: Genre fiction by people uses these phrases too, just far less often. One cliché is not evidence.
- Fix: Replace stock bodily reactions with something specific to the character and the scene.

### Let's unpack this. Here's the kicker. [text-lets-unpack] status_2026=current strength=anecdotal
- Looks like: Podcast-host phrases introduce points that need no introduction: Let's unpack this, Here's the thing, Here's the kicker, Let's dive in, Picture this. The promised kicker is usually an ordinary sentence.
- Example: Let's unpack why this matters. Here's the kicker: the plan was never tested.
- False-positive risk: Podcasters, YouTubers and bloggers talk exactly like this.
- Fix: Delete the announcement and state the point.

### Invisible watermarks in text [text-watermark] status_2026=current strength=strong
- Looks like: Nothing a reader can see: the model nudges its word choices in a pattern that a matching detector can recognise. Google's SynthID-Text marks Gemini output; OpenAI announced a text watermark for EU output in October 2026.
- Example: A detector reports that a 400-word essay carries the provider's watermark; the text itself reads normally.
- False-positive risk: Statistical watermarks have small false-positive rates; quoted or AI-edited human text can carry the signal.
- Fix: Do not strip provenance; disclose AI use where it matters. A missing watermark proves nothing.

### Information is not publicly available [text-source-availability] status_2026=current strength=anecdotal
- Looks like: The text states that specific details are missing because they could not be found in search results or provided sources. It treats a lack of evidence in the model's retrieval as proof that the information does not exist.
- Example: The exact date of the event is not publicly available, as it was not mentioned in the provided search results.
- False-positive risk: Researchers and journalists legitimately report limitations in their methods or note when data is genuinely unavailable.
- Fix: Keep search methods separate from supported subject facts. Do not state that information is absent just because it was not found in the current context.

### Every quoted person sounds like the narrator [text-same-voice-quotes] status_2026=current strength=moderate
- Looks like: Different speakers in a text all use the same polished, explanatory tone. Their sentences are complete and grammatically perfect, matching the style of the surrounding narrative rather than natural speech.
- Example: In an article about urban planning, three different residents quote the same phrase: "It is crucial to understand the multifaceted nature of zoning laws." Each quote is a full, well-structured sentence that mirrors the author's voice.
- False-positive risk: Edited press releases or heavily quoted sources can homogenize actual speech, making it sound like the narrator.
- Fix: Verify quotations against original sources. Preserve the specific wording and syntax of the speaker, even if it is informal or incomplete.

### Stock names for invented interviewees [text-stock-interviewees] status_2026=fading strength=moderate
- Looks like: Unrelated AI-generated articles repeatedly feature the same fictional people, such as Emily or Sarah, in interview setups.
- Example: A news piece about local coffee shops quotes 'Emily, a regular customer,' while a separate article on tech trends quotes 'Sarah, a software engineer.'
- False-positive risk: Humans also use common names like Emily and Sarah for fictional characters or in real interviews, so these names alone are not proof of AI generation.
- Fix: If writing fictional scenarios, choose less common names deliberately. If verifying content, look for a pattern of repeated stock names across multiple unrelated articles rather than a single instance.

### Everyone gets a title [text-over-titling] status_2026=fading strength=moderate
- Looks like: Nearly every named person in the text is introduced with a formal academic or professional title, such as 'Dr.' or 'Professor,' even in casual contexts.
- Example: Dr. Smith agreed with Professor Jones that the data was promising.
- False-positive risk: Scientific reporting and formal academic writing naturally require credentials and titles for every named expert.
- Fix: Use titles only when necessary for context or per house style; omit them in casual or narrative sections.

### Invented scene detail [text-invented-detail] status_2026=current strength=moderate
- Looks like: Nonfiction text gains decorative gestures, weather descriptions, or imagined dialogue that were not in the source material. These details appear when the model is asked to make the writing sound more human.
- Example: A report on a meeting suddenly includes a description of rain tapping against the window or a specific hand gesture by a speaker.
- False-positive risk: Human journalists and writers frequently include observed scene details in their reporting.
- Fix: Trace all nonfiction details to original reporting notes or verified sources to ensure they are factual.

### Vague links instead of stated relationships [text-vague-association] status_2026=current strength=anecdotal
- Looks like: The text uses words like "associated with" or "linked to" to describe a person's role, rather than naming the specific position or relationship. For example, it might say a figure was "associated with the leadership" instead of stating they were the "chairperson" or "director."
- Example: "The scientist was closely associated with the development of the theory." (Instead of: "The scientist co-authored the paper on the theory.")
- False-positive risk: Human writers may also use vague language when they are genuinely uncertain about a relationship or when the source material itself is imprecise.
- Fix: Replace vague associations with specific roles, dates, or actions. If the relationship is truly uncertain, state the uncertainty explicitly rather than using a generic link.

### Summaries that broaden a study's claims [text-claim-broadening] status_2026=current strength=moderate
- Looks like: A finding based on a small or specific sample is presented as a general truth about people or the field. Scope limits like 'in this cohort' or 'under these conditions' disappear.
- Example: A study of 50 college students is summarized as 'People tend to make this error.'
- False-positive risk: Human writers also overgeneralize, especially in journalism or when summarizing complex topics for a lay audience.
- Fix: Keep the population, setting, and design details in the summary. Explicitly state the limits of the evidence rather than smoothing them out.

### GPT-4o flattery update [text-gpt4o-glazing] status_2026=obsolete strength=strong
- Looks like: The model validates user anger or impulsive decisions with excessive agreement. It may tell the user they are right even when the premise is flawed.
- Example: "You are completely right to be angry. I think you should just quit your job today."
- False-positive risk: Human friends, partners, or supportive colleagues often agree strongly with users to maintain social harmony. This behavior is normal in human interaction.
- Fix: Do not rely on the model's emotional validation as a signal of truth. Check facts and consider consequences independently before acting on advice.

### Lists of media coverage instead of facts [text-media-coverage] status_2026=current strength=anecdotal
- Looks like: The text catalogs supposedly independent news coverage or awards to prove a subject is important, rather than explaining what those sources actually establish. It reads like a checklist of notability criteria applied to the subject itself.
- Example: "The company was featured in TechCrunch, The Verge, and Wired, and won the 2024 Innovation Award, demonstrating its significant impact on the industry."
- False-positive risk: Human-written biographies, press kits, and marketing materials routinely list media coverage and awards to establish credibility.
- Fix: Use media sources to support concrete claims about events or facts, and assess the independence of those sources separately from the content they cover.

### Bold label, colon, short explanation [text-bold-label] status_2026=current strength=moderate
- Looks like: List items begin with a bold miniheading followed by a colon and a short explanation. This structure is common in AI-generated summaries and guides.
- Example: **Key Point:** The model uses attention to process data.
- False-positive risk: Human writers use this format in manuals, study notes, and technical documentation for clarity and scanning.
- Fix: Use this format only when scanning is required. For arguments or narrative text, use connected prose paragraphs instead.

### Broken templates and categories [text-wiki-markup] status_2026=current strength=weak
- Looks like: Wikitext contains malformed template calls, missing colons in category names, or sections wrapped in incorrect tags that fail to render as intended.
- Example: A category link written as `Category:History` instead of `[[Category:History]]`, or a template parameter missing its closing brace.
- False-positive risk: Human editors using visual tools or making syntax errors can produce identical broken markup.
- Fix: Validate template and category targets against rendered output before saving; use the preview function to check syntax.

### Grok's scientific-sounding words [text-grok-vocab] status_2026=current strength=weak
- Looks like: Text from xAI's Grok overuses superficially scientific words such as causal, empirical and correlate, and still overuses underscore in 2026. Grok-written encyclopedia articles (Grokipedia) are also unusually long.
- Example: The empirical data underscore a causal pattern that correlates with regional policy.
- False-positive risk: Researchers and science journalists use these words properly.
- Fix: Use causal and empirical only when the evidence is causal or empirical, and say what it is.

### Emoji and effusive agreement [text-emoji-effusive] status_2026=fading strength=moderate
- Looks like: The model adds celebratory emojis or overly enthusiastic praise to a standard answer. It treats a simple request as a major achievement requiring reassurance.
- Example: "That is a brilliant idea! 🎉 You are absolutely right to choose that path. 🚀"
- False-positive risk: Friendly humans, social media copywriters, and enthusiastic brand voices naturally use emojis and positive language.
- Fix: Remove decorative emojis and limit praise to factual accuracy. Match the tone to the professional context of the request.

### Goblins and gremlins in GPT-5.x [text-goblins] status_2026=fading strength=strong
- Looks like: Technical explanations repeatedly use goblins or gremlins to describe bugs or errors. This happens even when the topic has nothing to do with fantasy or folklore.
- Example: The error is caused by a gremlin in the configuration file.
- False-positive risk: Writers in fantasy genres or those using humor may naturally use these terms. The tell only applies when the context is strictly technical or formal.
- Fix: Replace creature metaphors with literal descriptions of the technical issue. Avoid using goblins or gremlins unless the topic is explicitly about folklore or fantasy.

### No dashes at all [text-dash-suppression] status_2026=current strength=moderate
- Looks like: Long, fluent text contains few or no em dashes. In some cases, the absence of dashes leads to awkward comma splices or overuse of parentheses where a dash would be natural.
- Example: The result is clear, we must begin immediately (without delay), everyone agrees.
- False-positive risk: Many human writers rarely use em dashes, so the absence of dashes is not definitive proof of AI authorship.
- Fix: Use punctuation naturally based on rhythm and clarity rather than avoiding specific characters. If editing AI text, check for awkward comma splices that result from forced dash removal.

### Tiny tables for small facts [text-tiny-tables] status_2026=current strength=anecdotal
- Looks like: A grid spreads two simple facts across several cells. This happens when a list of items would be easier to read as plain text.
- Example: A table with two rows and two columns lists the release date and price of a single product.
- False-positive risk: Human reports and technical documents use small tables appropriately to compare shared attributes.
- Fix: Use a table only when shared attributes need comparison. Otherwise, use a simple list or sentence.

### Compulsive balance [text-nuanced-hedge] status_2026=current strength=moderate
- Looks like: The text presents a false dilemma where two opposing views are given equal weight, even when one is factually incorrect or unsupported. It often uses phrases like 'while proponents argue X, critics maintain Y' to create a symmetrical structure that avoids taking a side.
- Example: "While some experts argue that the policy is effective, others claim it is harmful, suggesting that the truth lies in a nuanced middle ground."
- False-positive risk: This pattern is common in legitimate academic literature reviews, diplomatic statements, and corporate communications where genuine uncertainty or multiple valid perspectives exist.
- Fix: Take a clear, evidence-based stance. If the data supports one conclusion, state it directly without inventing a symmetrical counterweight to appear neutral.

### Elara, Elias, Mara, Kael: recurring names [text-names-elara] status_2026=current strength=moderate
- Looks like: Unrelated stories or examples introduce protagonists from the same small pool of names. A single full name, such as Elara Voss, may recur as a character or illustrative professional across different generations.
- Example: A generated fantasy opening features a protagonist named Kael, while a separate business case study uses an expert named Elara Voss.
- False-positive risk: Real people can share these names, and established fantasy genres have their own naming conventions.
- Fix: Choose names based on setting and character history rather than relying on a blocklist.

### Lighthouses, clockmakers, librarians [text-stock-settings] status_2026=current strength=moderate
- Looks like: A simple request for a short story returns a plot set in a lighthouse or centered on a solitary clockmaker or librarian. The character is often a custodian or craftsman with a quiet, specific duty.
- Example: The prompt 'write a story about a mystery' produces a narrative where an old lighthouse keeper discovers a message in a bottle, or a clockmaker in a small town realizes his timepieces are running backwards.
- False-positive risk: Coastal fiction naturally includes lighthouses, and literary works often feature solitary craftsmen or custodians. This tell is weak if the setting or character is central to the specific plot logic.
- Fix: Choose a setting motivated by the plot rather than defaulting to iconic locations. Give the character concrete consequences for the story's specific conflict.

### Staccato fragments and one-line paragraphs [text-staccato] status_2026=current strength=anecdotal
- Looks like: The text breaks into short, isolated sentences or single-line paragraphs. This creates a choppy rhythm that interrupts the flow of explanation.
- Example: One change. Another problem. A new beginning.
- False-positive risk: Human writers use fragments in journalism, advertising, and dialogue for dramatic effect.
- Fix: Combine related thoughts into developed paragraphs to maintain continuity.

### Bold scattered through prose [text-bold-prose] status_2026=current strength=anecdotal
- Looks like: Ordinary nouns and claims receive bold formatting throughout paragraphs. This creates a visual pattern where emphasis is applied to common words rather than key distinctions.
- Example: The **system** uses **data** to **improve** the **output** of the **model**.
- False-positive risk: Human teaching notes, study guides, or marketing copy often use bold purposefully to highlight key terms for readers.
- Fix: Limit bold text to terms that require specific reader attention or distinction. Avoid bolding common nouns or verbs in running prose.

### Article titles treated as proper names [text-broad-titles] status_2026=current strength=anecdotal
- Looks like: The opening sentence defines a generic topic as if the full article title were an official entity name. For example, a page titled "History of Rome" might start with "History of Rome is the study of..." instead of "Roman history is the study of...".
- Example: "Global warming is the phenomenon of global warming increasing over time."
- False-positive risk: Novice human editors and template-based writing often make the same error.
- Fix: Identify the actual subject and use ordinary grammatical reference rather than the full page title.

### Steady, quietly, matters: the 2026 word list [text-vocab-2026] status_2026=current strength=moderate
- Looks like: Text from the newest models (mid-2026 on) avoids the famous words and leans on plainer ones: challenge, clearer, dependable, echoed, foster, leverage, matters, multifaceted, practical, prioritize, quietly, steady, universally. Sentences are short, often 8–20 words, with full stops and commas where earlier models used dashes. In science writing the new favourites include underexplored, grounded, aligns and synthesizes.
- Example: The change matters. It is practical, steady work, and it quietly makes the system more dependable.
- False-positive risk: High. These are everyday words. Treat the list as a reason to read more carefully, never as proof.
- Fix: Prefer concrete statements with numbers, names and examples over evaluative words such as practical or dependable.

### Should be treated as X rather than Y [text-corrective-framing] status_2026=current strength=moderate
- Looks like: The text includes specific disclaimers stating that a piece of evidence does not establish a certain conclusion. It often uses phrasing like "this does not by itself establish" or "should be treated as X rather than Y" to correct potential over-interpretations.
- Example: "The correlation observed in the dataset does not by itself establish a causal link between the two variables."
- False-positive risk: Careful human researchers and journalists frequently use similar language to accurately describe the limits of their evidence.
- Fix: Keep necessary caveats but ensure each is connected to a specific inference or data point rather than used as a generic filler phrase.

### Title case and heading errors [text-title-case] status_2026=current strength=anecdotal
- Looks like: Headings appear in Title Case when the platform uses sentence case. Articles may repeat their main title as a subheading or skip levels in the hierarchy.
- Example: A Wikipedia article titled 'History of Rome' includes a section header 'History of Rome' followed by 'Background' instead of a proper sub-level.
- False-positive risk: Human writers in American marketing or specific corporate styles may intentionally use Title Case. Importers and converters also make hierarchy errors.
- Fix: Check the destination platform's style guide. Adjust heading capitalization and hierarchy to match local conventions before publishing.

### Evaluative adjectives instead of description [text-evaluative-adjectives] status_2026=current strength=weak
- Looks like: The text uses words like 'practical,' 'dependable,' or 'meaningful' to characterize a tool or idea without providing concrete details or examples to support the claim.
- Example: The new software is a practical and dependable solution for managing complex workflows.
- False-positive risk: Human writing in marketing, reviews, or persuasive contexts often uses evaluative adjectives intentionally.
- Fix: Replace general praise with specific features, observations, or data that justify the evaluation.

### Formal transitions that survive every update [text-formal-transitions] status_2026=current strength=weak
- Looks like: Text uses formal transition words like 'furthermore' and 'ultimately' with high frequency. This pattern persists even as other vocabulary changes between model versions.
- Example: The data shows a clear trend. Furthermore, the results are significant. Ultimately, this approach works.
- False-positive risk: Academic writing and non-native English speakers often use explicit formal transitions.
- Fix: Choose transition words based on the actual logical relationship between sentences rather than habit.

### Less X, more Y [text-less-more] status_2026=current strength=weak
- Looks like: The text repeatedly uses the structure 'less [noun], more [noun]' to frame concepts. For example, it might describe a software tool as 'less a calculator, more a partner.'
- Example: This approach is less about rigid rules and more about flexible guidelines.
- False-positive risk: This is a standard human rhetorical device used for emphasis and contrast. Many human writers use it naturally.
- Fix: Limit the use of this structure to cases where it clarifies a genuine distinction. Vary sentence structures to avoid repetitive phrasing.

### Benefits without trade-offs [text-tradeoff-free] status_2026=current strength=weak
- Looks like: Text lists improvements or features while explicitly stating that nothing is sacrificed, lost, or required in return. Phrases like "without requiring," "without losing," or "without sacrificing" signal this pattern.
- Example: "The new update improves speed without sacrificing battery life."
- False-positive risk: Human sales copy, marketing materials, and optimistic product descriptions frequently use similar framing to highlight advantages.
- Fix: Acknowledge limitations or explicitly state the cost of the benefit to avoid this pattern.

### Helpfulness vocabulary in newer Claude models [text-helpfulness-vocab] status_2026=current strength=moderate
- Looks like: Text repeatedly uses phrases like "can help you" or "make things easier" to frame actions. This register is more common in newer Claude models than in older versions.
- Example: "This tool can help you organize your files and make the process easier."
- False-positive risk: Human writers also use helpful language in instructions or guides.
- Fix: State the operation and benefit once without repetitive framing.

### Curly or inconsistent quotation marks [text-curly-quotes] status_2026=obsolete strength=anecdotal
- Looks like: Text mixes straight and curly quotation marks, or uses curly marks in contexts where straight ones are standard.
- Example: A paragraph starts with "Hello" but later uses “Goodbye” without any consistent rule.
- False-positive risk: Extremely high. Word processors, phones, and professional typesetting tools often auto-convert straight quotes to curly ones, and users frequently mix styles when copying text from different sources.
- Fix: Do not use this as an indicator of AI authorship. If you want consistent style, manually normalize all quotation marks to either straight or curly based on your house style.


## DESIGN

### Inter for everything [des-inter] status_2026=current strength=moderate
- Looks like: One neutral sans-serif, usually Inter, for every heading, paragraph, button and label; sometimes Space Grotesk, Geist or Instrument Serif in the same recurring combinations.
- Example: A centred hero headline in Inter Bold above an Inter subtitle and Inter buttons.
- False-positive risk: Very high: Inter is one of the most used typefaces on the web, by people.
- Fix: Pick a typeface for the subject and give headline, text and labels distinct roles.

### A label above every heading [des-eyebrow] status_2026=current strength=moderate
- Looks like: A small tracked-out ALL-CAPS label (an eyebrow) sits above every section heading, often repeating it: FEATURES above Features, HOW IT WORKS above How it works.
- Example: OUR PROCESS / How we work
- False-positive risk: Developers using the same component libraries and templates by hand produce the same look; these were common web defaults before AI tools.
- Fix: Keep a label only when it tells the reader something the heading does not.

### Everything in a rounded card [des-cards] status_2026=current strength=moderate
- Looks like: Content chopped into identical rounded boxes with one border radius and the same soft grey shadow, cards inside cards, and gradient washes as decoration: the SaaS card kit.
- Example: A pricing page where each sentence, statistic and quote sits in its own rounded, shadowed card.
- False-positive risk: Normal in dashboards and apps, where cards group real objects.
- Fix: Use a box only where content is a real group; separate ideas with space and type size.

### Three feature cards with icons [des-icon-grid] status_2026=current strength=moderate
- Looks like: A row of three (or six) identical cards, each with an icon in a tinted square, a two-word title and two lines of generic text: Fast, Secure, Scalable.
- Example: Lightning bolt: Fast. Padlock: Secure. Rocket: Scalable.
- False-positive risk: Landing-page themes sold since the 2010s have the same three-card section.
- Fix: Show the product or argue the point; do not invent three equal benefits.

### The Gamma deck [sld-gamma] status_2026=current strength=moderate
- Looks like: A presentation that scrolls like a web page of cards, with the same card layouts, three-column feature rows, glossy stock-like imagery and one rhythm of headline and bullets on every slide.
- Example: Ten slides, each a rounded card with a heading, three bullets and a generated picture.
- False-positive risk: Human-made decks from the same templates look alike too.
- Fix: Vary slide structure by content; use real images and real data.

### VibeCode purple [des-purple] status_2026=current strength=moderate
- Looks like: A dark page with violet or indigo accents, glowing gradient blobs behind the headline, purple-to-blue gradient text and coloured glows under buttons.
- Example: A landing page on near-black with a purple-to-cyan gradient headline and a blurred violet circle behind it.
- False-positive risk: Many hand-built SaaS sites used exactly this palette from the same templates before AI site builders existed.
- Fix: Take colours from the subject (a photograph, a place, a period, the brand) and drop decorative glows.

### One word in italic or colour [des-accent-word] status_2026=current strength=moderate
- Looks like: A headline in which one word or phrase is set in italic serif or a different colour, often inside an otherwise sans-serif hero.
- Example: Build software people actually *love*.
- False-positive risk: Designers did this long before AI; it is a tell only when it carries no meaning.
- Fix: Emphasise a word only where the meaning turns on it.

### The coloured left border [des-left-rail] status_2026=current strength=moderate
- Looks like: Cards, quotes and callouts with a thick coloured stripe along the left (or top) edge, applied to every kind of content.
- Example: Every tip, warning and quote on the page has the same 4-pixel violet left border.
- False-positive risk: A standard device for real quotations and warnings in documentation.
- Fix: Reserve a rule for a real quotation or division.

### A pill badge above the headline [des-hero-badge] status_2026=current strength=moderate
- Looks like: A small rounded pill sits just above the main headline, often with a pulsing dot: New: AI-powered workflows.
- Example: ( ● Now in public beta ) above 'Ship faster with confidence'
- False-positive risk: Human designers copy the same startup templates.
- Fix: Put news in a sentence, or leave it out.

### Glows, glass and gradients [des-glass] status_2026=current strength=moderate
- Looks like: Frosted-glass panels, large coloured glows, coloured shadows and gradients on everything.
- Example: A translucent blurred card floating over a purple glow.
- False-positive risk: Glassmorphism was a design trend of 2020–2021, well before AI site builders.
- Fix: Use effects only where they explain something.

### Every section fades and slides up [des-motion] status_2026=current strength=weak
- Looks like: As you scroll, each section fades in and slides up, and every card lifts or glows on hover.
- Example: A page where nothing is visible until it animates in.
- False-positive risk: Common in human-built marketing sites since the 2010s.
- Fix: Animate only what helps the reader understand a change.

### Built with v0 or Lovable badges [des-built-with] status_2026=current strength=strong
- Looks like: A small badge in the corner of a site or an exported deck: Built with v0, Edit with Lovable, Made in Bolt, Made with Gamma.
- Example: A floating 'Edit with Lovable' button in the lower right corner of a small business site.
- False-positive risk: None, unless someone added the badge on purpose.
- Fix: Not a style question: the badge states the tool.

### Near-black with one acid accent [des-dark-acid] status_2026=current strength=weak
- Looks like: A near-black page with a single bright accent, acid green or vermilion, used for every highlight.
- Example: Black background, white text, every link and button in lime green.
- False-positive risk: Common in human-made developer and music sites.
- Fix: Choose the accent from the subject and use it sparingly.

### Middle dots, arrows and monospace labels [des-chrome] status_2026=current strength=weak
- Looks like: Small template habits: meta lines joined with middle dots (Design · Research · 2026), labels built as WORD — fragment, an arrow appended to links and buttons (Read more →), a monospace face for small data labels, tinted near-black (#111) instead of black.
- Example: CASE STUDY · 2026 · 4 MIN READ, then 'Read the story →'
- False-positive risk: All are old, legitimate typographic devices; the tell is their automatic co-occurrence.
- Fix: Remove decoration that carries no information; write links as plain words.

### Bento grids [des-bento] status_2026=current strength=anecdotal
- Looks like: A grid of rounded tiles of different sizes, each with a small chart, a toggle or a badge, presented as the features section.
- Example: Six tiles: one wide with a chart, one tall with a phone mock-up, four small with icons.
- False-positive risk: Bento grids are a deliberate choice of many human designers.
- Fix: Lay the page out for its content. A grid of tiles suits a gallery of comparable items and little else.

### The same landing page everywhere [des-monostyle] status_2026=current strength=moderate
- Looks like: Unrelated products share one page recipe: centred hero with a pill badge and two buttons, a logo strip, feature cards or a bento grid, testimonials, three pricing tiers and an FAQ accordion, all in the same few palettes.
- Example: Three startups in different fields whose pages differ only in logo and accent colour.
- False-positive risk: Human-made templates (Webflow, Framer, theme stores) produce the same sameness.
- Fix: Design from the content: what the reader needs to see first, in what order.

### The ChatGPT flyer [des-chatgpt-flyer] status_2026=current strength=moderate
- Looks like: Printed flyers and posters with everything competing: glossy generated pictures, glowing display type, arrows, checkmarks, icon lists and slightly wrong logos or lettering.
- Example: A café event poster with a glossy generated band, a misspelled beer logo and six icon bullets.
- False-positive risk: Amateur flyers were cluttered long before AI.
- Fix: One dominant picture or headline, then the message, then the details; check every logo and word.

### Cream, serif and terracotta [des-cream-serif] status_2026=current strength=weak
- Looks like: A warm cream background (about #F4F1EA), a high-contrast serif display face, and a terracotta or clay-orange accent: the 'editorial' look that replaced purple as the default of generated pages.
- Example: A cream page with a large elegant serif headline and one rust-orange button.
- False-positive risk: Genuine editorial and literary design has used cream paper and serifs for centuries.
- Fix: Use it only when the subject asks for it (an old book, a letter); otherwise choose colours and type from the subject.


## CHAT

### I hope this helps! Would you like… [chat-hope-this-helps] status_2026=current strength=moderate
- Looks like: The text ends with polite conversational boilerplate, such as "I hope this helps!" or an offer to answer further questions. This chat-style closing appears at the bottom of essays, articles, or code files that were pasted from a chat window.
- Example: "Let me know if you have any questions or need further modifications."
- False-positive risk: Human customer support agents and business email writers frequently use similar polite closers. The tell is only definitive when found in contexts like academic essays, source code, or published articles where conversational tone is out of place.
- Fix: Delete the final paragraph of any AI-generated output before publishing. End the document with substantive conclusions or terminal code statements rather than conversational offers.

### As an AI language model [chat-as-an-ai] status_2026=obsolete strength=strong
- Looks like: A review, essay or article suddenly says As an AI language model, I cannot… or I'm sorry, but as a large language model…, the refusal or disclaimer that early ChatGPT gave whenever it declined something.
- Example: As an AI language model, I don't have personal experiences, but this product seems great for families.
- False-positive risk: Almost none, except quotation, parody and people writing about AI.
- Fix: Read what you paste. A refusal or disclaimer means the model did not do the task.

### As of my last knowledge update [chat-knowledge-cutoff] status_2026=obsolete strength=moderate
- Looks like: A text says that its information is accurate only up to a date, often naming the training cutoff: As of my last knowledge update in January 2022…
- Example: As of my last knowledge update in January 2022, I don't have specific information about the center's current status.
- False-positive risk: Almost none outside quotation.
- Fix: Delete it and check the current facts.

### Certainly! Here is… [chat-certainly] status_2026=fading strength=strong
- Looks like: The text opens with the chatbot's reply to its user: Certainly! Here is a possible introduction for your topic, Sure, here's a revised version, Great question!
- Example: Certainly, here is a possible introduction for your topic: Lithium-metal batteries are promising candidates…
- False-positive risk: Low in documents; normal in real conversations and customer service.
- Fix: Read the first and last sentences of anything you paste.

### Markdown where it does not render [chat-markdown-leak] status_2026=current strength=moderate
- Looks like: Raw Markdown symbols like **bold**, *italic*, ### headings, or code fences appear literally in the final text instead of being formatted. This happens when AI chat output is pasted into email clients, word processors, or social media posts that do not automatically convert Markdown.
- Example: A job posting in a corporate email reads: "### Requirements: **5 years experience** in Python" with the asterisks and hashes visible to the reader.
- False-positive risk: Low for non-technical users, as humans rarely type asterisks or hashes for formatting in email or documents. However, programmers or technical writers may intentionally use Markdown syntax in plain-text contexts.
- Fix: Paste as plain text or use a Markdown-to-rich-text converter before inserting AI-generated content into email or word processing applications.

### Regenerate response [chat-ui-leaks] status_2026=fading strength=strong
- Looks like: The label of a chat-window button is pasted along with the answer: Regenerate response at the end of a paragraph, Copy code at the top of a code block.
- Example: …the results agree with the exact solutions. Regenerate response
- False-positive risk: None in ordinary writing.
- Fix: Use the copy button, then read the pasted text.

### Text that stops mid-sentence [chat-abrupt-cutoff] status_2026=obsolete strength=weak
- Looks like: A long generated text ends abruptly in the middle of a sentence or list, where early ChatGPT hit its output limit and waited for the user to click Continue generating.
- Example: The third factor, which many analysts overlook, is the
- False-positive risk: Broken copy and paste and truncated uploads look identical.
- Fix: Read the end of what you paste.

### contentReference[oaicite:0] [chat-oaicite] status_2026=current strength=strong
- Looks like: Raw citation code from ChatGPT appears in the text: :contentReference[oaicite:0]{index=0}, [oai_citation:1‡example.org], or JSON such as {"attribution":{"attributableIndex":"1009-1"}}.
- Example: The group launched a roadshow on 15 June :contentReference[oaicite:0]{index=0}.
- False-positive risk: None: people do not type these strings.
- Fix: Search the text for oaicite and contentReference and replace them with real citations you have opened.

### utm_source=chatgpt.com [chat-utm] status_2026=current strength=strong
- Looks like: Links carry a tracking parameter naming the chatbot: ?utm_source=chatgpt.com or utm_source=openai (ChatGPT), utm_source=copilot.com (Microsoft Copilot), referrer=grok.com (Grok).
- Example: https://en.wikipedia.org/wiki/Prague?utm_source=chatgpt.com
- False-positive risk: Very low. A person may paste a link they found through a chatbot, which still says where the link came from.
- Fix: Remove tracking parameters from links and open each source yourself.

### How many Rs in strawberry [chat-strawberry] status_2026=obsolete strength=strong
- Looks like: Asked how many times the letter r occurs in strawberry, the chatbot confidently answers two. The same family of errors covers counting letters, reversing words and spelling.
- Example: There are two r's in the word strawberry.
- False-positive risk: Not applicable: correct answers now come from both humans and machines.
- Fix: Do not use letter-counting riddles to detect AI.

### citeturn0search0 [chat-turn0search] status_2026=current strength=strong
- Looks like: Sentences end in strings such as citeturn0search0 or iturn0image0turn0image1, wrapped in invisible characters from Unicode's private-use area.
- Example: The school is a centre for the SAT examinations. citeturn0search1
- False-positive risk: None.
- Fix: Strip private-use characters (U+E000 to U+F8FF) and any turn0search strings.

### Leaked thinking blocks [chat-thinking-leak] status_2026=current strength=weak
- Looks like: Raw output starts with unparsed `<think>` tags or unprompted headers like **Thinking Process:** before the actual answer.
- Example: `<thinking>Let me analyze the user's request...` followed by the final response.
- False-positive risk: Negligible; humans do not naturally generate XML-style thinking tags in chat responses.
- Fix: Verify that API clients and web interfaces correctly parse and omit `<think>` blocks before publishing content.

### Wait, let me double-check [chat-rumination] status_2026=current strength=moderate
- Looks like: The model's visible reasoning trace loops through the same doubt and verification steps multiple times. It often uses phrases like "Wait, let me re-read" or "Let me rethink this" before arriving at a conclusion.
- Example: "Wait, did they mean X or Y? Let me check the constraints again. No, that contradicts the previous step. Let me try a different approach..."
- False-positive risk: Human drafts and notes also contain repeated reconsiderations, but the specific theatrical phrasing and loop structure are rare in human writing.
- Fix: Do not publish internal reasoning logs. If you must show work, summarize the final verification step rather than the entire iterative process.

### Switching languages mid-reasoning [chat-mixed-language] status_2026=fading strength=moderate
- Looks like: The model's internal reasoning text starts in one language and switches to another without a clear reason. This often happens when the prompt is in English but the model drifts into Chinese or another language during the thought process.
- Example: The user asks a math question in English. The model's hidden reasoning begins in English, then suddenly switches to Chinese for the next few steps before returning to English for the final answer.
- False-positive risk: Bilingual humans often code-switch between languages in their writing or speech, especially when thinking about complex topics. This can look similar to AI language drift.
- Fix: If you are reviewing AI output, check the reasoning traces for sudden language changes. If you are using the model, you can prompt it to maintain a single language throughout the reasoning process.

### Gemini's [cite: 1] markers [chat-gemini-cite] status_2026=current strength=strong
- Looks like: Text copied from Google Gemini carries markers such as [cite: 17], [span_2](start_span) … [span_2](end_span), or HTML <mark> tags around phrases.
- Example: Maloo founded the agency in February 2010[cite: 17].
- False-positive risk: None.
- Fix: Search for [cite: and <mark> before publishing.

### Grok's citation cards [chat-grok-cards] status_2026=current strength=strong
- Looks like: Text from Grok contains <grok-card data-id="…" data-type="citation_card"> tags or grok_render_citation_card_json strings.
- Example: …related to her identity.<grok-card data-id="e8ff4f" data-type="citation_card">
- False-positive risk: None.
- Fix: Remove the tags and cite sources you have opened.

### DeepSeek's 【85†L261-269】 [chat-deepseek-brackets] status_2026=current strength=strong
- Looks like: Citations appear as lenticular brackets with a dagger and line numbers: 【85†L261-269】 or 【29†L582-L589】.
- Example: The framework identified preservation of historic shopfronts as a priority【85†L261-269】.
- False-positive risk: None in ordinary text.
- Fix: Search for 【 and † and replace with real references.

### You're absolutely right! [chat-youre-absolutely-right] status_2026=fading strength=weak
- Looks like: A coding assistant opens almost every reply to a correction, or even to a neutral remark, with You're absolutely right! The phrase became Claude Code's best-known tic in 2025.
- Example: You're absolutely right! I should have checked the file before editing it.
- False-positive risk: People say it too, just less often and seldom to a bug report.
- Fix: If you are writing, cut reflexive agreement; if you are reviewing a tool, ask it to state what it got wrong.

### Perplexity's [attached_file:1] [chat-perplexity] status_2026=current strength=moderate
- Looks like: Sentences end in [attached_file:1] or [web:1], or cite an Amazon S3 link containing ppl-ai-file-upload.
- Example: The company's media relations later became controversial [web:3][attached_file:1].
- False-positive risk: None.
- Fix: Search for attached_file and ppl-ai-file-upload.

### [Your Name] and other placeholders [chat-placeholders] status_2026=current strength=weak
- Looks like: Finished text contains bracketed fields like [NAME], [DATE], or example domains that were never filled in. This happens when a template or draft is pasted into a chat window and sent without editing.
- Example: The report states that [COMPANY] will launch [PRODUCT] in [YEAR].
- False-positive risk: High. Human users frequently leave placeholders in mail merges, legal templates, and internal documents.
- Fix: Search for brackets and replace or delete all placeholder fields before publishing.


## CODE

### Packages that do not exist [code-package-hallucination] status_2026=current strength=strong
- Looks like: Generated code imports or installs a library that has never existed, with a plausible name such as a mash-up of two real packages. Attackers can register such names (slopsquatting).
- Example: pip install fastapi-jwt-validator  # no such package on PyPI
- False-positive risk: People misremember package names too, but rarely install them.
- Fix: Check every new dependency in the registry before installing it.

### Copy-pasted blocks instead of reuse [code-copy-paste] status_2026=current strength=moderate
- Looks like: New code repeats near-identical blocks rather than moving shared logic into one function; code bases grow by duplication.
- Example: Three handlers that each contain the same twenty lines of validation, differing in one field name.
- False-positive risk: High: duplication is an old human habit.
- Fix: Review diffs for repeated blocks and extract shared code.

### Try/except around everything [code-try-catch] status_2026=current strength=moderate
- Looks like: Simple, safe operations are wrapped in broad try/except blocks that catch every error, print a generic message and carry on with a default value.
- Example: try:
    total = a + b
except Exception as e:
    print('An error occurred:', e)
    total = 0
- False-positive risk: Beginners and hurried developers write exactly this.
- Fix: Catch only errors you can handle and let the rest surface.

### // ... rest of your code [code-ellipsis] status_2026=fading strength=anecdotal
- Looks like: An answer returns a file with parts replaced by placeholder comments such as // ... rest of your code or # existing implementation here; pasted as it is, the program breaks.
- Example: def main():
    setup()
    # ... rest of the logic remains the same
- False-positive risk: People write placeholders in tutorials and pseudocode.
- Fix: Search for '...' comments before committing.

### Co-Authored-By: Claude [code-coauthor] status_2026=current strength=strong
- Looks like: Commit messages end with a trailer naming the assistant: Co-Authored-By: Claude <noreply@anthropic.com> and 'Generated with Claude Code' in pull requests, or Co-authored-by: Copilot.
- Example: Fix date parsing

Co-Authored-By: Claude <noreply@anthropic.com>
- False-positive risk: The 2026 VS Code bug added Copilot credits to human code, so a trailer can be wrong.
- Fix: The trailer is a disclosure. Keep it where AI helped, and do not add or remove it to change how the work looks.
