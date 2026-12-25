// System design and product cases, answered on a whiteboard and checked with a list. Fields are explained in problems.mjs.
import { x, ACED, ACED_PM, DEVTO } from './sources.mjs';

export const DESIGN = [
{id:'design-support-agent', t:'Customer service agent that can take action', d:'Medium', k:'design', c:'System design', r:['aie','fde','cons','aipm'], s:['Agents','Tool use','Customer-facing','Guardrails'], at:[['Sierra', ACED]],
q:x`An outdoor gear shop wants an AI agent that answers questions, tracks orders and gives refunds. It gets 10,000 chats a day.

Design the agent. Decide what it may do alone, when a person steps in, and how you will know it works.`,
check:['Started from the top reasons customers write in, not from the technology','Listed the tools with their inputs, and which ones change data','Set hard limits in code, such as the largest refund, instead of only in the prompt','Checked who the customer is before showing or changing an order','Defined when to hand over to a person, and what that person gets to see','Treated customer messages and order notes as untrusted (prompt injection)','Planned a test set from past chats and a step-by-step rollout','Chose metrics: solved without a person, wrong refunds, customer rating, cost per chat'],
why:'Rules about money belong in code, because a prompt can be talked around. The best answers launch small: read-only first, then refunds under a limit, then more, with numbers that decide each step.', hints:['Which mistakes cost real money?','What must be true before a refund goes out?','How would you launch this to 1% of customers?']},

{id:'design-rag-permissions', t:'Search company documents with permissions', d:'Hard', k:'design', c:'System design', r:['aie','fde','cons'], s:['RAG','System design','Security','Enterprise'], at:[['OpenAI', DEVTO],['Google', DEVTO]],
q:x`Design an assistant that answers questions from a company's internal documents. 20,000 employees, 5 million documents, and people may only see what they already have access to.

It must cite its sources and say so when it does not know. Draw the system, then explain the riskiest part.`,
check:['Asked about document types, how often they change, the latency target and who may see what','Split the work into two paths: indexing ahead of time and answering a question','Filtered by permission during the search, not after the model has seen the text','Said how a permission change or a deleted document reaches the index, and how fast','Used keyword and vector search together, then a reranker','Showed how each claim gets its citation, and when the assistant refuses to answer','Measured retrieval and answers separately, on questions from real employees','Named the main cost and one way to bring it down'],
why:'The question is about permissions more than RAG. If you filter after retrieval, a user can learn that a secret document exists, or the model can leak it. Store the allowed groups with every chunk, filter in the search itself, and check again before you show a citation.', hints:['Start with who may see what.','Draw indexing and answering as two separate rows.','What happens one minute after someone leaves the team?']},

{id:'design-inference-batching', t:'Serve an LLM to many users at once', d:'Hard', k:'design', c:'System design', r:['mle','aie'], s:['Inference optimization','System design','MLOps'], at:[['Anthropic', ACED]],
q:x`Design the service that takes prompts from many users, groups them into batches and streams the tokens back. Start with one GPU, then grow to 100.

You care about time to the first token, tokens per second, and not letting one huge request block everyone.`,
check:['Set targets for first-token time, tokens per second and error rate','Drew the request path: gateway, queue, scheduler, model worker, stream back to the user','Explained continuous batching and why it beats fixed batches','Kept reading the prompt and generating tokens apart, or explained how they compete','Did the maths on KV cache memory to find the largest batch','Handled overload: queue limits, priorities, a clear "try again later"','Routed requests with the same prefix to the same worker so the cache helps','Said what happens to running requests when a GPU dies'],
why:'Memory for the KV cache, not raw compute, usually decides how many requests fit. Do that sum out loud: layers × 2 × KV heads × head size × bytes × tokens. Then continuous batching follows, because it fills a free place after every token.', hints:['Which runs out first, compute or memory?','What if one user sends 100,000 tokens?','Requests finish at different times. What do you do with the free place?']},

{id:'design-claims-agent', t:'Insurance claims agent on a token budget', d:'Hard', k:'design', c:'System design', r:['fde','aie','cons'], s:['RAG','Agents','Enterprise','Multimodal'], at:[['Scale AI', ACED]],
q:x`An insurer gets 50,000 claims a month, each with forms, photos and emails. Design a system that reads a claim, checks it against the policy and recommends pay, reject or review.

Keep the model cost under control and make every decision explainable to an auditor.`,
check:['Asked what a wrong payment and a wrong rejection each cost','Estimated tokens per claim and the monthly bill with real numbers','Sent simple claims to a small model or plain rules, and only hard ones to a large model','Turned documents into structured data first, with a confidence for each field','Looked up the exact policy clauses for each decision and saved them','Kept a person in charge of rejections and large amounts','Logged inputs, model version, clauses and reasons for the auditor','Compared the system with past human decisions, including checks for bias'],
why:'Do the sum: 50,000 claims × 20,000 tokens is a billion tokens a month, so most of the design is about not sending everything to the biggest model. Extract once, reuse the structured result, and keep long documents out of later steps.', hints:['Multiply claims by tokens before you draw anything.','Which claims need no model at all?','What does the auditor want to see a year later?']},

{id:'design-wrong-chatbot', t:'The chatbot is confident and wrong', d:'Medium', k:'design', c:'Product and cases', r:['aie','fde','aipm','cons'], s:['Evals','RAG','LLMs'], at:[['Mistral', DEVTO],['Google', ACED_PM],['Anthropic', ACED]],
q:x`Support says your RAG chatbot gives wrong answers in a confident tone. Usage is growing and your boss wants it fixed this week.

Write or draw how you find the cause, what you fix first and how you stop it from coming back.`,
check:['Collected real wrong answers before guessing at a cause','Protected users right away: a warning, a narrower scope or a switch to a person','Sorted the failures: missing document, bad retrieval, model ignored the text, or outdated source','Tested retrieval and generation separately','Fixed the largest group first and said why','Let the bot say "I don\'t know" and made that acceptable to the business','Turned every failure into a test that runs before each release','Told support and the boss what changes, and by when'],
why:'"The model hallucinates" is a symptom, not a cause. Often the right passage never reached the model. Twenty sorted examples tell you more than a week of prompt changes.', hints:['What would you want to see before changing anything?','Did the right passage reach the model?','How will you know it is fixed?']},

{id:'case-success-metrics', t:'Did the AI feature work?', d:'Medium', k:'design', c:'Product and cases', r:['aipm','ana','cons'], s:['Metrics','Product management','A/B testing'], at:[['Perplexity', ACED],['OpenAI', ACED_PM]],
q:x`You launched AI summaries in a note-taking app. Define success: one main metric, the numbers behind it, and what would make you switch it off.

Then plan how you prove the summaries caused the change.`,
check:['Named the user problem the summaries solve','Picked one main metric tied to that problem, not "summaries generated"','Added quality measures: edits, thumbs down, how often a summary is copied or kept','Added limits that must not get worse: speed, cost per user, notes written','Set a number in advance for launching and for switching off','Planned a controlled test with a sample size and a length','Allowed for novelty: people click on anything new in week one','Split results by type of user instead of only the average'],
why:'"Number of summaries" goes up even if they are useless, because the button is there. Choose something that only moves when the user got value, such as notes reopened and used within a week.', hints:['What would a useless summary still make go up?','What must not get worse?','How do you separate "new" from "useful"?']},

{id:'case-notifications', t:'More clicks, same time on site', d:'Medium', k:'design', c:'Product and cases', r:['aipm','ana'], s:['Metrics','Analytics','Product management'], at:[['Meta', ACED_PM]],
q:x`Notification engagement has gone up for six weeks. Time on site is flat or falling. Explain what could be going on, how you check each idea, and what you recommend.`,
check:['Asked how both metrics are defined and whether tracking changed','Asked what shipped six weeks ago','Listed several causes: more notifications sent, clicks replacing normal visits, quick check-ins, a change in who uses the app','Gave a check for each cause, with the data it needs','Split by user group, platform and type of notification','Looked at long-term signs: people switching notifications off, or leaving','Gave a recommendation with a clear trade-off','Proposed a test, such as holding back notifications for a small group'],
why:'More clicks can simply mean more notifications. Look at the rate per notification and at sessions that would have happened anyway. A holdout group is the cleanest way to know whether notifications add anything.', hints:['Is it more clicks per notification, or more notifications?','Would these people have opened the app anyway?','What test would settle it?']},

{id:'case-resume-screening', t:'Judge an AI that screens resumes', d:'Medium', k:'design', c:'Product and cases', r:['aipm','cons','ana'], s:['Evals','Metrics','Guardrails','Consulting'], at:[['Microsoft', ACED_PM]],
q:x`A client wants an AI to sort 30,000 resumes a year into "interview" and "not now". Design how you would evaluate it before it touches a real applicant, and after.

Say what you would tell the client not to automate.`,
check:['Asked what "good" means: past hires, interview results or job performance','Noted that past decisions carry past bias','Built a test set with several human ratings per resume and measured how much people agree','Chose measures for both kinds of mistake, and said which one is worse here','Compared results across groups of applicants','Tested tricks: hidden text, keyword stuffing, the same resume in another format','Kept a person on every rejection, or explained the risk of not doing so','Planned checks after launch: samples, complaints, drift'],
why:'If you test against past decisions, a perfect score only means you copied them. Good answers question the label first, then ask for a second human rating to see how high the score could possibly be.', hints:['Where do your labels come from?','Which is worse: missing a good person or inviting a weak one?','How would an applicant cheat?']}
];
