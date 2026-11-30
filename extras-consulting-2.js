/* Added curriculum for the AI Consultant Track, part 2: two security lessons appended to Module 8
   (classic web attacks in AI apps, social engineering) and a new Module 15 on AI engineering,
   plus their drills and flashcards. Loads after extras-consulting.js and before the main app script.
   Original teaching material written for this course. */
window.EXTRAS2={
lessons:[
{mid:"m8",lesson:{id:"l3",t:"Classic web attacks every AI app inherits",min:9,added:true,html:`
<p class="lead">An LLM product is still a web application. It has a login, sessions, a database, internal APIs and a page that renders text. Most real incidents in AI products come through these ordinary doors, and the model adds a new way to reach each one: <strong>model output is untrusted input</strong> to whatever consumes it next.</p>
<h3>The principle under every classic attack</h3>
<p>Classic web security rests on one idea: never trust anything the client sends. Attacks happen at the point where untrusted data reaches an <em>interpreter</em> that treats it as instructions: a SQL engine, a browser, a shell, a URL fetcher. In an AI app there is one more untrusted source. An attacker who can put text in front of the model (a message, a document, a web page) can often steer what the model writes, so anything the model produces must be handled with the same suspicion as a form field filled in by a stranger.</p>
<div class="box key"><div class="bx-h">The one-line version</div>The model is a new input path into the same old sinks. Defend the sinks in code, not in the prompt.</div>
<h3>The five classics, and how they show up with an LLM</h3>
<div class="tblwrap"><table class="tbl">
<tr><th>Attack</th><th>What goes wrong</th><th>How it appears in an AI app</th><th>Core defence</th></tr>
<tr><td>Injection (SQL, command)</td><td>Data is glued into a query or shell command and runs as code</td><td>A text-to-SQL tool or a shell tool writes a destructive or over-broad command because a user or a document nudged it</td><td>Parameterised queries, a read-only database role, allow-listed query templates, sandboxed execution</td></tr>
<tr><td>Cross-site scripting (XSS)</td><td>Attacker-controlled script runs in another user's browser</td><td>The chat UI renders model-written HTML or markdown; an injected document makes the model emit a script or an image link that leaks data in its URL</td><td>Encode output, render markdown without raw HTML, a strict Content Security Policy, block external image loads</td></tr>
<tr><td>Broken authentication and sessions</td><td>Weak logins, stolen or long-lived tokens, no MFA</td><td>Provider API keys shipped in front-end code; shared chat links anyone can open; one service account for every user</td><td>Keys only on the server, MFA, short-lived tokens, secure cookies, revocation</td></tr>
<tr><td>Broken access control (IDOR)</td><td>Changing an id in a request returns someone else's record</td><td>A tool like get_invoice(id) trusts whatever id the model passes; retrieval returns documents the user may not see</td><td>Authorise every tool call on the server with the end user's identity; filter retrieval by permissions</td></tr>
<tr><td>Server-side request forgery (SSRF)</td><td>The server fetches a URL the attacker chose, reaching internal systems</td><td>'Summarise this link', a browsing tool or an image fetch for a vision model is pointed at an internal address or cloud metadata</td><td>Domain allow-list, block private IP ranges and metadata endpoints, a separate egress proxy with no credentials</td></tr>
</table></div>
<h3>The confused deputy</h3>
<p>An agent holds powers the user does not: database access, an email account, a payments API. An attacker who cannot use those powers directly can try to <em>borrow</em> them by getting text in front of the agent. Security people call this a confused deputy, and it is the same shape as the classic cross-site request forgery: a trusted party is tricked into acting for someone else. The structural fix is that every tool runs <strong>with the end user's permissions</strong>, never with a superuser account, so even a fully hijacked agent can only do what that user could already do.</p>
<h3>Improper output handling</h3>
<p>The OWASP list for LLM applications names this directly: the app passes model output straight into a browser, a query, a template or a command. Treat each destination the way you would treat user input headed there. Validate structured output against a schema, escape it for its context (HTML, SQL, shell), and never let the model build a command string that is executed as-is.</p>
<h3>The quieter inherited flaws</h3>
<ul>
<li><strong>Information disclosure</strong>: verbose error pages, stack traces, and system prompts that contain secrets. Assume the system prompt will leak; keep keys and internal URLs out of it.</li>
<li><strong>Business logic flaws</strong>: an agent that can apply discounts or issue refunds needs the same limits as a human clerk, such as caps, one refund per order and checks for race conditions.</li>
<li><strong>Denial of wallet</strong>: no rate limits on an expensive model endpoint lets one script run up a large bill. Limit per user and per key, and alert on spend.</li>
<li><strong>File uploads</strong>: documents for RAG are parsed by complex libraries. Scan them, limit size and type, and parse in isolation.</li>
</ul>
<div class="box warnbx"><div class="bx-h">Watch out</div>'The system prompt tells the model never to write DELETE statements' is not a control. A prompt can be argued with; a read-only database role cannot.</div>
<div class="box add"><div class="bx-h">In the interview</div>'Before the AI-specific risks, I review it like any web app: authentication, access control on every tool call, injection at every interpreter, and output encoding in the UI. The model is just another untrusted input, so the controls live in code at the sinks.'</div>
`,checks:[
{q:"A support agent has a tool get_order(order_id). A user asks about an order that belongs to someone else, and the agent returns it. The underlying flaw is:",opts:["Prompt injection in the user's message","Broken access control on the tool call","Cross-site scripting in the chat window","Weak password rules on the login page"],a:1,why:"The tool trusted an id without checking it belongs to the requesting user. That is an IDOR, fixed by authorising every call on the server with the end user's identity."},
{q:"A 'summarise this URL' feature is asked to fetch an address inside the company's private network. Which control matters most?",opts:["A stronger system prompt about safe URLs","Output encoding on the summary it shows","An egress allow-list blocking internal ranges","Multi-factor authentication for all users"],a:2,why:"This is SSRF. The fetcher must be unable to reach private IP ranges and metadata endpoints, which is enforced at the network layer, not in the prompt."},
{q:"Why should the chat UI encode model output instead of rendering it as raw HTML?",opts:["Injected content could make the model write script","Raw HTML makes the answers much slower to stream","Browsers refuse to display any unencoded text","Encoding stops the model from making up facts"],a:0,why:"An attacker who steers the model can make it emit script or a data-leaking image link. Encoding and safe markdown rendering stop that output from executing in the user's browser."}
]}},
{mid:"m8",lesson:{id:"l4",t:"Social engineering & the human attack surface",min:8,added:true,html:`
<p class="lead">Most serious intrusions begin with a person, not a code flaw. Attackers exploit helpfulness, deference to authority, urgency and trust. AI makes their lures cheaper, more personal and more convincing, and it adds a new target that is helpful by design: the AI agent.</p>
<h3>How a con is built</h3>
<ol>
<li><strong>Research</strong>: org charts, job posts, social profiles, internal jargon, the names of suppliers. Each fact looks harmless alone; together they make a caller sound like an insider.</li>
<li><strong>Pretext</strong>: a believable role and story, such as IT support, a new hire, an auditor, a supplier or an executive on the road.</li>
<li><strong>Rapport</strong>: the right vocabulary, a small favour, or a problem the attacker caused and then 'fixes' so the victim feels grateful (reverse social engineering).</li>
<li><strong>The ask</strong>: a password reset, an MFA code, a changed bank account, a file, a door held open.</li>
<li><strong>Exit</strong>: a friendly close so nobody thinks to report it.</li>
</ol>
<div class="tblwrap"><table class="tbl"><tr><th>Lever</th><th>What it sounds like</th></tr>
<tr><td>Authority</td><td>'This is the CFO's office. She needs it before the board meets.'</td></tr>
<tr><td>Urgency</td><td>'The account locks in ten minutes unless we verify now.'</td></tr>
<tr><td>Helpfulness</td><td>'I'm new and my manager will be furious. Could you just...'</td></tr>
<tr><td>Familiarity</td><td>Using colleagues' names, project codes and in-house slang</td></tr>
<tr><td>Fear</td><td>'Security flagged your laptop. Read me the code on your screen.'</td></tr>
</table></div>
<h3>The channels</h3>
<ul>
<li><strong>Phishing</strong> (mass email), <strong>spear phishing</strong> (one researched target) and <strong>whaling</strong> (executives)</li>
<li><strong>Smishing</strong> (SMS) and <strong>vishing</strong> (voice calls), often to the help desk asking for a password or MFA reset</li>
<li><strong>Business email compromise</strong>: a look-alike domain or a hijacked supplier mailbox asks to change bank details on the next invoice</li>
<li><strong>MFA fatigue</strong>: repeated push prompts until a tired user taps approve</li>
<li><strong>Physical</strong>: tailgating through a secure door, a dropped USB stick</li>
</ul>
<h3>What AI changes</h3>
<ul>
<li><strong>Lures at scale</strong>: fluent, personalised messages in any language, so 'look for bad grammar' no longer works.</li>
<li><strong>Voice cloning</strong>: a few seconds of public audio can produce a convincing voice for a call to finance.</li>
<li><strong>Deepfake video</strong>: in 2024 a finance employee at a multinational's Hong Kong office paid out roughly US$25 million after a video call in which the 'CFO' and other colleagues were all deepfakes.</li>
<li><strong>Agents as targets</strong>: an agent with email or payment tools is the ideal mark. It is eager to help, never suspicious, cannot sense tone, and acts on what it reads. Indirect prompt injection is social engineering aimed at a machine.</li>
<li><strong>Impersonating the AI</strong>: fake 'assistant' pop-ups that ask staff for credentials, and users who over-trust anything that looks like AI output.</li>
</ul>
<div class="box warnbx"><div class="bx-h">Watch out</div>Training people to spot deepfakes by eye is a losing race. Train them to follow a procedure that works even when the fake is perfect.</div>
<h3>Defences that hold up</h3>
<ul>
<li><strong>Verification procedures</strong>: call back on a number from the directory, never the one in the message. Confirm bank-detail changes out of band. Agree code phrases for executive requests.</li>
<li><strong>Two-person rules</strong>: payments above a threshold and new payees need a second approver, whoever asks.</li>
<li><strong>Least privilege and separation of duties</strong>: the help desk cannot reset an admin's MFA without a manager's verification; an agent cannot add or change a payee at all.</li>
<li><strong>Phishing-resistant MFA</strong>: passkeys or FIDO2 keys, which are bound to the real site, rather than SMS codes or bare push prompts.</li>
<li><strong>Training that rehearses the procedure</strong>: realistic simulations including voice, short and frequent, and a blameless way to report 'I think I just got conned'. Fast reporting limits damage.</li>
<li><strong>Agents follow the same rules</strong>: they never act on instructions found inside content, consequential actions need human approval, and secrets are out of reach.</li>
</ul>
<div class="box key"><div class="bx-h">The rule to remember</div>Verify the request through a channel the requester did not choose. A perfect voice or face cannot survive a callback to a known number.</div>
<div class="box add"><div class="bx-h">In the interview</div>'I assume the fake will be perfect, so the control is procedural: out-of-band verification, two-person approval on money, least privilege for people and agents, and phishing-resistant MFA. Then I make reporting fast and blameless.'</div>
`,checks:[
{q:"A finance clerk gets a video call from the 'CFO' asking for an urgent transfer to a new supplier. The strongest control is:",opts:["Studying the caller's face and voice closely","Asking the caller a personal question about work","Delaying the payment until the next business day","A callback on a known number and a second approver"],a:3,why:"Out-of-band verification plus a two-person rule works even when the deepfake is flawless. Judging the face or voice does not."},
{q:"Why are AI agents attractive targets for social engineering?",opts:["They are helpful by design and act on what they read","They run on servers with weaker network security","They keep every user password in the context window","They are trained to ignore instructions from managers"],a:0,why:"An agent with tools acts on text without suspicion. Indirect prompt injection is a con aimed at a machine, so agents need approval gates and least privilege."},
{q:"Which MFA method best resists phishing and push-bombing?",opts:["One-time codes sent by SMS","Simple push approval prompts","Passkeys or FIDO2 security keys","Login links sent by email"],a:2,why:"Passkeys and FIDO2 keys are bound to the real site's domain, so a look-alike page cannot capture a usable credential and there is no prompt to approve by mistake."}
]}}
],
module:{
id:"m15",n:"15",spine:false,t:"AI Engineering: Building on Foundation Models",
sub:"How applications on foundation models are actually built and run: the stack, evaluating open-ended output, dataset engineering and feedback, and the levers that make inference fast and cheap.",
lessons:[
{id:"l1",t:"The AI engineering stack & the architecture ladder",min:9,added:true,html:`
<p class="lead">Building on a foundation model moves the hard work. Less of it is training models; more of it is adapting someone else's model, evaluating open-ended output, and engineering the system around the call. Knowing that shift, and the order in which a system grows, is what lets you size a project honestly.</p>
<h3>AI engineering versus classic ML engineering</h3>
<div class="tblwrap"><table class="tbl">
<tr><th></th><th>Classic ML engineering</th><th>AI engineering</th></tr>
<tr><td>Where the model comes from</td><td>You train it on your own labelled data</td><td>Someone else trained it; you adapt it</td></tr>
<tr><td>Main levers</td><td>Features, algorithms, training</td><td>Prompts, context, retrieval, fine-tuning</td></tr>
<tr><td>Outputs</td><td>Closed: a class, a score, a number</td><td>Open-ended text, code, images</td></tr>
<tr><td>Evaluation</td><td>Accuracy on held-out labels</td><td>Rubrics, AI judges, comparisons, humans</td></tr>
<tr><td>Compute pressure</td><td>Modest models, cheap to serve</td><td>Large models, latency and cost dominate</td></tr>
<tr><td>Typical order of work</td><td>Data, then model, then product</td><td>Product demo first, then data, then model</td></tr>
</table></div>
<p>The last row matters most for consultants. Because a working demo takes an afternoon, teams build the product first and only later discover they cannot tell whether it is good. That makes <strong>evaluation and feedback</strong> the real bottleneck, not the model.</p>
<h3>Three layers of the stack</h3>
<ul>
<li><strong>Application development</strong>: prompts, context construction, evaluation, interface and user feedback. Most client projects live here.</li>
<li><strong>Model development</strong>: fine-tuning, dataset engineering and inference optimisation. Reached for when the application layer runs out of road.</li>
<li><strong>Infrastructure</strong>: serving, compute, data storage and monitoring. Usually bought, from a cloud or a model provider.</li>
</ul>
<h3>The architecture ladder: from one call to a platform</h3>
<p>Start with the simplest thing that works, then add components only when a measured problem justifies them. Each step solves a real problem and brings new failure modes.</p>
<figure class="fig"><svg viewBox="0 0 380 200" style="width:100%;height:auto;max-height:220px" role="img" aria-label="A staircase of six steps rising left to right: single call, context, guardrails, router and gateway, caches, agents.">
<rect x="6" y="160" width="56" height="30" rx="5" fill="var(--accwash)" stroke="var(--acc)"/>
<rect x="68" y="136" width="56" height="54" rx="5" fill="var(--accwash)" stroke="var(--acc)"/>
<rect x="130" y="112" width="56" height="78" rx="5" fill="var(--accwash)" stroke="var(--acc)"/>
<rect x="192" y="88" width="56" height="102" rx="5" fill="var(--accwash)" stroke="var(--acc)"/>
<rect x="254" y="64" width="56" height="126" rx="5" fill="var(--accwash)" stroke="var(--acc)"/>
<rect x="316" y="40" width="58" height="150" rx="5" fill="var(--surf)" stroke="var(--acc2)" stroke-width="1.6"/>
<g font-family="var(--mono)" font-size="9.5" fill="var(--tx)" text-anchor="middle">
<text x="34" y="178">1 call</text>
<text x="96" y="154">context</text>
<text x="158" y="130">guard-</text><text x="158" y="142">rails</text>
<text x="220" y="106">router</text><text x="220" y="118">gateway</text>
<text x="282" y="82">caches</text>
<text x="345" y="58">agents</text>
</g>
<text x="10" y="22" font-family="var(--mono)" font-size="9.5" fill="var(--tx2)">capability, cost and failure modes rise together</text>
</svg><figcaption>Climb only as far as a measured problem forces you to.</figcaption></figure>
<ol>
<li><strong>Single call</strong>: user input, model, answer. Ship this with an eval set before anything else.</li>
<li><strong>Enhance context</strong>: retrieval, tool results, the user's own data. Context construction is the new feature engineering.</li>
<li><strong>Guardrails</strong>: input checks (PII, injection, scope) and output checks (format, groundedness, safety), each with a fallback such as a retry, a canned answer or a human.</li>
<li><strong>Router and gateway</strong>: a <em>router</em> classifies intent and sends easy questions to a small model, out-of-scope ones to a polite refusal, and hard ones to a large model. A <em>gateway</em> is one access point to every provider that holds the keys, enforces rate limits, tracks cost, logs calls and fails over when a provider goes down.</li>
<li><strong>Caches</strong>: prompt caching at the provider, plus exact and semantic response caches in your system, to cut cost and latency on repeated work.</li>
<li><strong>Agent patterns</strong>: loops, planning and write actions. The most capable step and the riskiest, so it comes last.</li>
</ol>
<p>Two things cut across every step. <strong>Observability</strong>: log every prompt, context, output and cost, with metrics such as format-failure rate, refusal rate, time to first token and cost per request. <strong>Orchestration</strong>: chaining the components. Frameworks help early but add abstraction you will need to debug, so keep the chain as plain as you can.</p>
<div class="box key"><div class="bx-h">The rule</div>Add a component only when you can name the metric it moves. Every box you add is another thing that can fail at 2am.</div>
<div class="box warnbx"><div class="bx-h">Watch out</div>A client who opens with 'we want a multi-agent platform' usually needs steps 1 to 3 done well. Starting at the top of the ladder means debugging six moving parts before you know whether the core answer is any good.</div>
<div class="box add"><div class="bx-h">In the interview</div>'I'd ship a single call with an eval set first, then add context, guardrails, a router and caching as the metrics demand. Agents come last, because they multiply both capability and risk.'</div>
`,checks:[
{q:"A client's assistant sends every question, including 'what are your opening hours?', to its largest model. Which component addresses this most directly?",opts:["An output guardrail that trims long answers","A router that sends easy intents to a small model","An agent loop that plans before it answers","A retrieval step that adds more documents"],a:1,why:"A router classifies intent and matches each request to the cheapest model that handles it well, so trivial questions never reach the expensive one."},
{q:"The defining difference between classic ML engineering and AI engineering is that AI engineering mostly:",opts:["Adapts a model someone else trained, and evaluates open output","Needs no data at all, since foundation models already know it","Replaces software engineering with prompt writing as the core skill","Trains larger models from scratch on the client's private data"],a:0,why:"The model arrives pre-trained, so the work shifts to adaptation (prompts, context, fine-tuning) and to evaluating open-ended outputs, which is much harder than scoring a class label."},
{q:"What does a model gateway provide that a router does not?",opts:["Picking a model for each query based on its intent","A store of past answers that skips repeat model calls","Checks that strip personal data from user prompts","One access point with keys, limits, logs and failover"],a:3,why:"The router decides which model; the gateway is the controlled doorway to all providers, handling credentials, rate limits, cost tracking, logging and fallback."}
],ex:[
{type:"order",title:"Grow the architecture in the right order",intro:"Order the components from the first you would ship to the last you would add.",items:["A single model call with an eval set","Context construction: retrieval and tools","Input and output guardrails with fallbacks","A router and a model gateway","Prompt, exact and semantic caches","Agent patterns with write actions"],why:"Each step solves a measured problem. Quality first (context), then safety (guardrails), then cost and resilience (router, gateway, caches), and agents last because they add the most risk."}
]},
{id:"l2",t:"Evaluating open-ended outputs: judges, comparisons & pipelines",min:9,added:true,drill:"m15_evaln",html:`
<p class="lead">Module 7 gave you golden sets and the basics of LLM-as-judge. This lesson is the methodology underneath: how to score answers that have no single right form, how to compare models fairly, and how big an eval set has to be before a difference means anything.</p>
<h3>Three ways to score, cheapest first</h3>
<ul>
<li><strong>Exact evaluation</strong>: functional correctness (the code passes its tests, the SQL returns the right rows, the JSON validates) or similarity to a reference answer (exact match, word overlap, embedding similarity). Cheap and repeatable, but only where a reference or a test exists.</li>
<li><strong>AI as judge</strong>: a model scores the output against a rubric. Flexible and fast, but subjective.</li>
<li><strong>Human review</strong>: the slowest and the truest. Many teams keep a small daily human review of live conversations as their north star.</li>
</ul>
<h3>A judge is a model plus a prompt, so treat it as a system</h3>
<p>An AI judge's score depends on the judge model, the judge prompt and the sampling settings. Change any of them and you have changed the ruler. Scores from two different judges are not comparable, and a judge upgrade can make an unchanged application look better or worse overnight. Pin the judge version, log it with every score, and re-score old baselines whenever the judge changes.</p>
<ul>
<li><strong>Keep scales small</strong>: pass/fail or 1 to 3 is far more consistent than 1 to 10</li>
<li><strong>Give the rubric and examples</strong> of each score, and ask for the reasoning before the score</li>
<li><strong>Calibrate</strong>: label about 100 examples by hand and measure how often the judge agrees</li>
<li><strong>Mind the cost</strong>: judging every response can double inference spend, so score a sample in production</li>
<li><strong>Know its limits</strong>: a judge cannot verify facts it does not know, and it is inconsistent on the same input</li>
</ul>
<h3>Comparative evaluation</h3>
<p>People and models agree more on 'which of these two is better?' than on 'is this a 6 or a 7?'. Pairwise preferences can be turned into a ranking with rating systems such as Elo or Bradley-Terry, the approach public arenas use. Know the catches:</p>
<ul>
<li>Pairs grow quadratically: 10 models means 45 pairs to cover</li>
<li>Rankings assume transitivity (A beats B and B beats C, so A beats C), which preferences do not always respect</li>
<li>Crowd voters favour confident, longer answers and do not fact-check, so public rankings may not match your users' needs</li>
<li>A win rate tells you which is <em>better</em>, not whether either is <em>good enough</em> to ship</li>
</ul>
<p>Use comparisons to choose between two or three candidates on your own prompts, and absolute pass rates to decide whether to launch.</p>
<h3>Building the eval pipeline</h3>
<ol>
<li><strong>Evaluate every component</strong>: retrieval, extraction and generation separately, and both per turn and per task (did the user's goal get done?).</li>
<li><strong>Write a guideline</strong>: what a good and a bad response look like, with examples, tied to a business metric ('80% factual consistency lets us automate the refund queue').</li>
<li><strong>Pick a method per criterion</strong>: a cheap classifier on all traffic and an expensive judge on a 1% sample is a common mix.</li>
<li><strong>Annotate and slice</strong>: use real production inputs, and report by segment. A model can win on every segment and still lose overall when the segments are uneven in size (Simpson's paradox).</li>
<li><strong>Evaluate the evaluation</strong>: is the set big enough, and do repeated runs give the same answer?</li>
</ol>
<h3>How many examples?</h3>
<div class="box num">n ≈ z² × p × (1 − p) ÷ e²   ·   p = 0.8, e = ±3 points, z = 1.96 → n ≈ 683</div>
<p>Halving the margin of error quadruples the examples needed. With 100 examples and an 80% pass rate, the margin is about ±8 points, so an 80% versus 82% result tells you nothing. Bootstrapping (resampling your scores many times and watching how much the average moves) gives the same warning without the formula.</p>
<div class="box warnbx"><div class="bx-h">Watch out</div>Public benchmarks are generic and often leaked into training data. Use them to rule models out, never to pick the winner for a client's task.</div>
<div class="box add"><div class="bx-h">In the interview</div>'I'd use exact checks wherever they exist, a pinned and calibrated judge for the rest, pairwise comparison to choose between finalists, and enough examples that the difference I'm acting on is bigger than the noise.'</div>
`,checks:[
{q:"A team swaps its judge model for a newer one and quality scores jump 6 points overnight. The right reading is:",opts:["The app clearly improved, since the newer judge is stronger","The old judge was broken, so earlier results should be deleted","The ruler changed; re-score the old version with the new judge","Scores rose by chance; rerun the same evaluation tomorrow"],a:2,why:"Judge scores are only comparable under the same judge model and prompt. Re-scoring the baseline with the new judge separates a real improvement from a change of ruler."},
{q:"On a 100-example eval set the new prompt scores 82% and the old one 80%. What follows?",opts:["The gap is within noise; you need far more examples","The new prompt is better and should ship to all users","The old prompt is better, since small sets favour change","Both prompts fail, since anything under 90% is too low"],a:0,why:"At 100 examples and about 80%, the margin of error is roughly ±8 points. A 2-point gap needs thousands of examples to confirm."},
{q:"Why do pairwise comparisons often beat 1-to-10 scores for open-ended answers?",opts:["They need fewer comparisons as more models are added","They prove the winning answer is factually correct","Raters agree more on which is better than on a number","They remove position bias, since both answers are shown"],a:2,why:"Relative judgements are more consistent than absolute ones. They still need position swapping, and they say nothing about whether either answer is good enough."}
],ex:[
{type:"fillcode",title:"Sample size and a bootstrap interval",intro:"Answers are single words or numbers. scores is a list of 0/1 results from your eval set.",code:`import math, random

z, p, e = 1.96, 0.8, 0.03
n = math.[[1]](z**2 * p * (1 - p) / e**2)   # round up: 683 examples

# bootstrap: resample with replacement, watch the mean move
means = []
for _ in range(1000):
    sample = random.[[2]](scores, k=len(scores))
    means.append(sum(sample) / len(sample))
means.sort()
low, high = means[25], means[[[3]]]   # 95% interval`,blanks:[{a:["ceil"],ph:"round up"},{a:["choices"],ph:"with replacement"},{a:["974","975"],ph:"index"}],why:"math.ceil rounds the sample size up. random.choices samples with replacement, which is what a bootstrap needs. With 1,000 sorted means, the 2.5th and 97.5th percentiles sit at about index 25 and 974."}
]},
{id:"l3",t:"Dataset engineering & the data flywheel",min:9,added:true,html:`
<p class="lead">As models become interchangeable, data becomes the moat. Whether you are fine-tuning, building an eval set or deciding what to log, the same craft applies: decide the behaviour you want, then design data that shows it.</p>
<h3>Start from the behaviour, not the pile</h3>
<p>List what the model must do: answer in the house format, refuse when the policy is unclear, ask a clarifying question, cite the clause. Then design examples that demonstrate each behaviour. Different training stages need different shapes of data: instruction pairs (prompt and ideal answer) for supervised fine-tuning, preference pairs (a better and a worse answer) for preference tuning, and labelled cases for evaluation.</p>
<h3>Quality, coverage, quantity</h3>
<ul>
<li><strong>Quality</strong>: relevant to the task, aligned with what you want (if you want short answers, show short answers), consistent between annotators, correctly formatted, free of duplicates, and compliant on licences and personal data</li>
<li><strong>Coverage</strong>: the range of topics, lengths, languages, phrasings and edge cases your users actually produce. Diversity often lifts performance more than volume</li>
<li><strong>Quantity</strong>: depends on the goal. A few hundred excellent examples can teach format and tone with parameter-efficient fine-tuning; new skills need far more. Train on 25%, 50% and 100% of the data and look at the curve: if it is still rising, more data will help</li>
</ul>
<div class="box key"><div class="bx-h">The rule</div>A small, clean, on-task set beats a large noisy one. Curating is cheaper than training on the noise and then debugging it.</div>
<h3>Getting the data</h3>
<p>Your own production data is the best source, because it matches what users really send. After that come licensed and public datasets, then human annotation. The hard part of annotation is not labelling but the <strong>guideline</strong>: a written definition of good and bad with examples. Write it once and it doubles as your eval rubric.</p>
<h3>Synthetic data and distillation</h3>
<p>Generated data fills gaps when real data is scarce, private or missing the rare cases.</p>
<ul>
<li><strong>Templates and rules</strong>: fill slots to create many variants of a known pattern</li>
<li><strong>Augmentation</strong>: paraphrase, swap names and numbers, translate</li>
<li><strong>Model-generated examples</strong>: a strong model writes instructions and answers to order</li>
<li><strong>Reverse instruction</strong>: start from excellent human-written text and have a model write the request that would produce it</li>
</ul>
<p><strong>Distillation</strong> is the special case where a large teacher model generates answers and a smaller student is fine-tuned to imitate them. The student is cheaper and faster for that narrow task. Every synthetic set must be verified (run the code, judge the answers, deduplicate), because it inherits the generator's errors and biases. Check the provider's terms too: many forbid using outputs to train competing models.</p>
<h3>Processing</h3>
<p>Read a sample yourself before anything else. Then deduplicate (exact and near-duplicate), strip markup and personal data, filter out low-quality or toxic rows, and format everything to the model's chat template. Hold out an evaluation split before training.</p>
<h3>User feedback and the data flywheel</h3>
<p>Production usage is the richest data source you have, if you design for it.</p>
<ul>
<li><strong>Explicit</strong>: thumbs, star ratings, 'which answer is better'. Clear, but rare and skewed towards extremes</li>
<li><strong>Implicit</strong>: stopping a response early, regenerating, rephrasing the question, copying the answer, and above all <strong>editing</strong> the answer. An edit is a ready-made preference pair: the edited version beats the original</li>
<li><strong>Conversational</strong>: complaints such as 'that's wrong' or 'too long' are labels hidden in the chat</li>
</ul>
<p>Feedback has biases. People rate leniently, click the first option shown, prefer longer answers and sometimes click at random. And you only get feedback on what you showed, so a system trained on its own feedback can reinforce its early choices (a degenerate feedback loop). Randomise positions, ask at natural moments, keep it to one tap, and audit the signal before you train on it.</p>
<div class="box add"><div class="bx-h">In the interview</div>'I'd design the data from the behaviours we need, curate for quality and coverage before volume, verify anything synthetic, and instrument the product so every edit and complaint flows back into the eval set and the training data.'</div>
`,checks:[
{q:"A client has 200,000 scraped support transcripts; a third are duplicates and many are off-topic. They want to fine-tune. Your first recommendation:",opts:["Use all of it, because more data always helps the model","Generate 200,000 synthetic transcripts to add balance","Deduplicate, filter and curate a smaller on-task set","Skip tuning and pre-train a new model on the raw data"],a:2,why:"Duplicates and off-topic rows teach the wrong things and waste compute. Quality and coverage come before quantity."},
{q:"In a writing assistant, which signal is the richest source of preference data?",opts:["The user edits the draft before sending it","The user gives the answer a thumbs-up","The session lasts longer than average","The user opens the app again the next day"],a:0,why:"An edit shows exactly what the user wanted instead, giving a better-versus-worse pair for preference tuning and a concrete eval case."},
{q:"Why must synthetic training data be verified before use?",opts:["Synthetic data is never legal to use for model training","Models cannot read data that another model has written","Verification makes the data set larger and more diverse","It can carry the generating model's errors and biases"],a:3,why:"A generator's mistakes become the student's lessons. Run functional checks, judge samples, and deduplicate before training."}
],ex:[
{type:"order",title:"Building a fine-tuning dataset",intro:"Order the steps from first to last.",items:["List the behaviours the model must learn","Write the annotation guideline with good and bad examples","Collect real examples and synthesise for the gaps","Deduplicate, clean and filter","Format to the chat template and hold out an eval split"],why:"Behaviour drives the guideline, the guideline drives collection and generation, and cleaning comes before formatting and the held-out split."}
]},
{id:"l4",t:"Inference optimisation: model and service levers",min:9,added:true,drill:"m15_latency",html:`
<p class="lead">Most clients call an API, so you will rarely implement these techniques yourself. You will still choose providers, judge self-hosting proposals and explain why an assistant feels slow. Knowing the levers, and which symptom each one fixes, turns a vague complaint into a plan.</p>
<h3>Measure before you optimise</h3>
<ul>
<li><strong>Time to first token (TTFT)</strong>: set by the prefill phase, so it grows with prompt length and queueing</li>
<li><strong>Time per output token (TPOT)</strong>: set by the decode phase, which is limited by memory bandwidth</li>
<li><strong>Throughput</strong>: tokens per second across all users, which drives cost per token</li>
<li><strong>Goodput</strong>: requests per second that actually meet the latency target. A fast average with slow outliers has poor goodput</li>
<li><strong>Utilisation</strong>: how much of the hardware's compute and bandwidth you use. Idle GPUs are the hidden cost of self-hosting</li>
</ul>
<div class="box num">total latency ≈ TTFT + TPOT × output tokens   ·   0.5 s + 0.02 s × 400 = 8.5 s</div>
<p>In that example the output length, not the first token, is almost all of the wait. Latency and throughput trade off: bigger batches make each token cheaper but each user's answer slower.</p>
<h3>Model-level levers (they change the model, so re-run evals)</h3>
<ul>
<li><strong>Quantisation</strong>: store weights in 8 or 4 bits instead of 16. Less memory, more requests per GPU, faster decoding, usually a small quality cost that you must measure</li>
<li><strong>Distillation</strong>: a smaller student model trained to imitate a large one on your task</li>
<li><strong>Pruning</strong>: removing weights that contribute little. Less common in practice</li>
<li><strong>Speculative decoding</strong>: a small draft model proposes several tokens and the large model checks them all in one pass. Same output distribution, often 1.5 to 3 times faster decoding, best when the draft usually guesses right</li>
<li><strong>Attention and KV-cache work</strong>: grouped-query attention, paged KV memory, fused attention kernels, KV quantisation. Mostly the provider's job, but they explain price and context-length differences</li>
</ul>
<h3>Service-level levers (same model, served differently)</h3>
<ul>
<li><strong>Batching</strong>: static (wait for a full batch), dynamic (send when full or when a time limit passes) and continuous (add and remove requests token by token, which keeps the GPU busy)</li>
<li><strong>Prefill/decode disaggregation</strong>: run the compute-heavy and bandwidth-heavy phases on separate pools of hardware</li>
<li><strong>Prompt caching</strong>: reuse the processed state of a repeated prefix, cutting TTFT and input cost</li>
<li><strong>Parallelism</strong>: replicas (more copies, more throughput), tensor parallelism (split each layer across GPUs, lower latency, fits bigger models) and pipeline parallelism (split layers into stages, good throughput, some added latency)</li>
<li><strong>Batch APIs</strong>: for work nobody waits on, providers typically offer about half price in exchange for results within hours</li>
</ul>
<h3>Symptom to first lever</h3>
<div class="tblwrap"><table class="tbl">
<tr><th>Symptom</th><th>First lever</th></tr>
<tr><td>Slow first token on long prompts</td><td>Prompt caching, shorter context, stable prefix first</td></tr>
<tr><td>Answers stream slowly once started</td><td>Smaller or quantised model, speculative decoding</td></tr>
<tr><td>Long answers take ages</td><td>Cap output length, ask for a concise format</td></tr>
<tr><td>Cost too high at steady volume</td><td>Router to smaller models, distillation, batch API for offline jobs</td></tr>
<tr><td>Model will not fit on the GPU</td><td>Quantisation, tensor parallelism</td></tr>
<tr><td>Latency spikes at peak hours</td><td>More replicas, autoscaling, rate limits</td></tr>
</table></div>
<div class="box warnbx"><div class="bx-h">Watch out</div>Vendor speed-ups are measured on their workloads. A 3× claim for speculative decoding on code edits may be 1.2× on your free-form answers. Benchmark on your own traffic.</div>
<div class="box add"><div class="bx-h">In the interview</div>'First I split latency into time to first token and time per token, because they have different causes. Then I pick the lever that matches the symptom, and any change to the model itself goes back through the eval suite.'</div>
`,checks:[
{q:"Users say answers 'take ages', yet the first word appears in 0.4 s. Answers average 900 tokens at 25 ms each. The best first lever is:",opts:["Add prompt caching to cut time to first token","Cap output length and ask for concise answers","Move retrieval to a faster vector database","Add replicas so that fewer requests queue"],a:1,why:"Total time is about 0.4 + 900 × 0.025 ≈ 23 s, almost all of it decoding. Shorter answers are the biggest and cheapest win."},
{q:"What does speculative decoding change?",opts:["The output distribution, trading quality for speed","The model's weights, stored in fewer bits each","How many tokens the big model checks per pass","The prompt prefix, which is cached across calls"],a:2,why:"A draft model proposes several tokens and the large model verifies them in one parallel pass. The output distribution stays the same."},
{q:"Quantising a self-hosted model from 16-bit to 4-bit weights mainly buys:",opts:["Higher accuracy on reasoning-heavy tasks","A shorter time to first token on cached prompts","Freedom from re-running the evaluation suite","Less memory and faster decoding per token"],a:3,why:"Smaller weights mean less memory to move each decoding step and more requests per GPU. Quality can drop a little, so the eval suite must be re-run."}
]}
],
exam:[
{q:"Which component should normally be added last when growing an AI application?",opts:["Retrieval to enrich the context","Agent patterns with write actions","Input and output guardrails","A model router and gateway"],a:1,why:"Agents multiply both capability and risk. Context, guardrails, routing and caching come first, each justified by a measured problem."},
{q:"An AI judge's scores are comparable over time only if:",opts:["The judge model and judge prompt stay fixed","The judge is larger than the model it grades","The judge always sees a reference answer","The judge scores on a scale from 1 to 10"],a:0,why:"The judge is part of the measuring instrument. Change its model or prompt and old and new scores no longer share a ruler."},
{q:"Model A beats model B on every customer segment but loses on the overall average. This is:",opts:["Position bias in the AI judge","Contamination of the test data","Simpson's paradox across slices","Overfitting to the evaluation set"],a:2,why:"When segments differ in size, aggregate results can reverse the per-segment ones. Always report by slice."},
{q:"Distillation means:",opts:["Removing low-value weights from a trained model","Storing weights in fewer bits to save memory","Deleting duplicate examples from a training set","Training a small model on a larger model's outputs"],a:3,why:"A large teacher generates answers and a smaller student learns to imitate them, giving a cheaper, faster model for a narrow task."},
{q:"Goodput measures:",opts:["Tokens generated per second across all users","Requests per second that meet the latency target","The share of GPU compute used during inference","Output tokens per request divided by input tokens"],a:1,why:"Throughput counts everything; goodput counts only requests served within the target, which is what users experience."},
{q:"A thumbs-down button is used on 0.5% of answers, nearly all strongly negative. The main risk in training on it:",opts:["It is sparse, self-selected and skewed","It is too expensive to store at scale","It is illegal to collect in most regions","It carries no information about quality"],a:0,why:"Explicit feedback is rare and comes from the most motivated users. Combine it with implicit signals such as edits and regenerations, and audit it for bias."}
]
},
drills:{
m15_evaln:{
  title:"Eval sample size: how many examples before a gap is real?",
  desc:"Set the pass rate you expect and the margin of error you can live with. Watch how fast the required eval set grows as the margin shrinks.",
  fields:[{id:"p",label:"expected pass rate (%)",def:80},{id:"e",label:"margin of error (± points)",def:3},{id:"z",label:"z (1.96 = 95% confidence)",def:1.96}],
  compute:function(k){
    var p=Math.min(Math.max(val(k,"p"),1),99)/100, e=Math.max(val(k,"e"),0.1)/100, z=Math.max(val(k,"z"),0.1);
    var n=Math.ceil(z*z*p*(1-p)/(e*e));
    var half=Math.ceil(z*z*p*(1-p)/((e/2)*(e/2)));
    var m100=z*Math.sqrt(p*(1-p)/100)*100;
    document.getElementById(k+"_out").innerHTML=
      "n = z² × p × (1 − p) ÷ e²\n"+
      "  = "+z+"² × "+p.toFixed(2)+" × "+(1-p).toFixed(2)+" ÷ "+e.toFixed(3)+"²  = <b>"+n.toLocaleString()+" examples</b>\n"+
      "halve the margin to ±"+(e*50).toFixed(1)+" pts → "+half.toLocaleString()+" examples (4×)\n"+
      "with only 100 examples the margin is ±"+m100.toFixed(1)+" pts";
  },
  guess:{label:"Your estimate (examples)"},
  answer:function(k){var p=Math.min(Math.max(val(k,"p"),1),99)/100,e=Math.max(val(k,"e"),0.1)/100,z=Math.max(val(k,"z"),0.1);return Math.ceil(z*z*p*(1-p)/(e*e));},
  fmt:function(x){return Math.round(x).toLocaleString()+" examples";},
  tip:"Interview move: before acting on a 2-point difference, ask how many examples sit behind it. Halving the margin of error costs four times the labelling."
},
m15_latency:{
  title:"Latency budget: first token vs every token after",
  desc:"Total wait ≈ time to first token + time per token × output tokens. Change the inputs and see which lever actually moves the total.",
  fields:[{id:"ttft",label:"time to first token (s)",def:0.5},{id:"tpot",label:"time per output token (ms)",def:20},{id:"toks",label:"output tokens",def:400}],
  compute:function(k){
    var t=Math.max(val(k,"ttft"),0), d=Math.max(val(k,"tpot"),0)/1000, o=Math.max(Math.min(val(k,"toks"),100000),0);
    var total=t+d*o, dec=d*o, share=total>0?dec/total*100:0;
    document.getElementById(k+"_out").innerHTML=
      "total ≈ "+t.toFixed(2)+" s + "+(d*1000).toFixed(0)+" ms × "+o.toLocaleString()+" = <b>"+total.toFixed(1)+" s</b>\n"+
      "decoding is "+share.toFixed(0)+"% of the wait\n"+
      "halve output, or 2× decode → "+(t+dec/2).toFixed(1)+" s  (decode-side levers)\n"+
      "halve time to first token  → "+(t/2+dec).toFixed(1)+" s";
  },
  guess:{label:"Your estimate (seconds)"},
  answer:function(k){return Math.max(val(k,"ttft"),0)+Math.max(val(k,"tpot"),0)/1000*Math.max(Math.min(val(k,"toks"),100000),0);},
  fmt:function(x){return x.toFixed(1)+" s";},
  tip:"Interview move: split the complaint into first-token time and per-token time. If decoding dominates, shorter answers beat any infrastructure change."
}
},
cards:{
m8:[
["SQL injection","Untrusted text glued into a database query runs as code. Fixed with parameterised queries and least-privilege database roles, not prompt instructions."],
["Parameterised query","A query where values are passed separately from the SQL text, so input can never change the query's structure."],
["Cross-site scripting (XSS)","Attacker-controlled script running in another user's browser. In AI apps, it arrives when the UI renders model output as raw HTML."],
["Improper output handling","Passing model output straight into a browser, query or command. Treat it like input from an anonymous stranger."],
["IDOR","Insecure direct object reference: changing an id returns someone else's record. Agents hit it when tools trust the id the model passes."],
["SSRF","Server-side request forgery: the server fetches an attacker-chosen URL and reaches internal systems. Block private ranges on any fetch tool."],
["Confused deputy","A trusted component tricked into using its powers for someone else. Fix by running every tool with the end user's permissions."],
["Denial of wallet","Abusing an unthrottled model endpoint to run up cost. Rate-limit per user and key, and alert on spend."],
["Pretexting","Inventing a believable role and story (IT support, auditor, supplier) to get information or an action."],
["Reverse social engineering","The attacker causes a problem, then 'helps' fix it, so the victim trusts and owes them."],
["Spear phishing vs whaling","Spear phishing targets one researched person; whaling targets executives."],
["Vishing","Voice phishing: phone calls, now with cloned voices, often aimed at the help desk or finance."],
["Business email compromise","A look-alike or hijacked mailbox asks to change bank details or pay an invoice."],
["MFA fatigue","Sending repeated push prompts until a tired user approves one."],
["Phishing-resistant MFA","Passkeys or FIDO2 keys bound to the real site's domain, so a fake page cannot capture a usable login."],
["Out-of-band verification","Confirming a request through a channel the requester did not choose, such as a callback to a directory number."]
],
m15:[
["AI engineering","Building applications on pre-trained foundation models: less training, more adaptation, evaluation and system design."],
["Three-layer AI stack","Application development, model development, and infrastructure. Most client work sits in the application layer."],
["Model router","A classifier that sends each request to the cheapest suitable model, or to a refusal or a human."],
["Model gateway","One access point to all model providers that holds keys, enforces rate limits, tracks cost, logs calls and fails over."],
["Context construction","Assembling retrieval results, tool outputs and user data into the prompt. The new feature engineering."],
["Exact evaluation","Scoring without judgement: tests pass, SQL returns the right rows, output matches a reference."],
["Judge drift","AI judge scores shift when the judge model or prompt changes, so scores are only comparable under a pinned judge."],
["Comparative evaluation","Ranking models from pairwise preferences (e.g. Elo, Bradley-Terry) instead of absolute scores."],
["Simpson's paradox","A model wins on every segment but loses overall because segments differ in size. Report by slice."],
["Eval sample size","n ≈ z² × p(1 − p) ÷ e². About 680 examples for ±3 points at 80%; halving the margin needs 4× the data."],
["Data quality, coverage, quantity","The three dataset criteria. A small, clean, diverse set usually beats a large noisy one."],
["Synthetic data","Training or eval data generated by rules or models to fill gaps. Must be verified, since it inherits the generator's errors."],
["Distillation","Fine-tuning a small student model on a large teacher's outputs for a cheaper, faster model on a narrow task."],
["Implicit feedback","Signals from behaviour: stopping early, regenerating, rephrasing, copying and especially editing an answer."],
["Degenerate feedback loop","A system trained on feedback to its own outputs amplifies its early choices, since it only sees reactions to what it showed."],
["TTFT and TPOT","Time to first token (prefill) and time per output token (decode). Total latency ≈ TTFT + TPOT × output tokens."],
["Goodput","Requests per second served within the latency target. Throughput counts everything; goodput counts what users experience."],
["Speculative decoding","A draft model proposes tokens and the large model verifies them in one pass: faster decoding, same output distribution."]
]
}
};
(function(){var X=window.EXTRAS2,M=window.MODULES||[];
X.lessons.forEach(function(e){var m=M.filter(function(x){return x.id===e.mid})[0];if(m&&!m.lessons.some(function(l){return l.id===e.lesson.id}))m.lessons.push(e.lesson);});
if(!M.some(function(m){return m.id===X.module.id}))M.push(X.module);
if(typeof DRILLS!=="undefined"){Object.keys(X.drills).forEach(function(k){if(!DRILLS[k])DRILLS[k]=X.drills[k];});}
window.EXTRAS=window.EXTRAS||{lessons:[],notes:{},cards:{}};window.EXTRAS.cards=window.EXTRAS.cards||{};
Object.keys(X.cards).forEach(function(mid){window.EXTRAS.cards[mid]=(window.EXTRAS.cards[mid]||[]).concat(X.cards[mid]);});
})();
/* capstone: the hand-picked final gets two questions each from the added modules 14 and 15 */
(function(){if(typeof FINAL==="undefined")return;(window.MODULES||[]).forEach(function(m){if((m.id==="m14"||m.id==="m15")&&m.exam)m.exam.slice(0,2).forEach(function(q){if(FINAL.indexOf(q)<0)FINAL.push(q);});});})();
