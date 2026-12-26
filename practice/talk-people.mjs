// Questions answered out loud: people, customers, products and analytics. The row format is explained in problems-talk.mjs.
import { ACED, ACED_PM, ACED_ML, ACED_FDE, ACED_DA } from './sources.mjs';

const PEOPLE = 'Working with people', CLIENT = 'Customers and delivery', CASES = 'Product and cases', BI = 'Analytics and BI';
const CLAVE = 'https://claveprep.com/blog/ai-consultant-interview-questions-2026-guide', PBI = 'https://www.datacamp.com/blog/power-bi-interview-questions';
const FDE = [['FDE interviews', ACED_FDE]], CONS = [['AI consultant interviews', CLAVE]], POWER = [['Power BI interviews', PBI]], DA = [['Data analyst interviews', ACED_DA]];

export const PEOPLE_ROWS = [
/* ---------------- Working with people ---------------- */
['explain-simply','Easy',PEOPLE,'*','Communication, Customer-facing','Explain a technical idea to someone who is not technical',
`Explain what a large language model does, and why it sometimes makes things up, to a head of sales. You have one minute.`,
['Started from something they already know','Used no jargon, or explained it in the same breath','Said what it means for their work','Checked that they understood instead of asking "any questions?"'],
`"It works like a very well-read assistant that writes the most likely next words. It has read a huge amount, so it is usually right. But it is writing what sounds likely, not looking up a fact, so when it does not know, it can still sound sure.

For your team that means it is great for a first draft of an email, and you check any price or promise before it goes out. If we connect it to our price list, it can quote from that instead. Where in your week would a first draft save you the most time?"

The question at the end does two jobs: it shows whether they followed, and it moves the talk to their work.`,
'Pick one comparison and stay with it.',[['Anthropic',ACED]]],
['confident-wrong','Medium',PEOPLE,'*','Ownership, Communication, Research','You were sure, and you were wrong',
`Tell me about a time you were confident in a solution and later found out it was wrong.`,
['Chose a real mistake with a real cost, not a hidden boast','Said why it looked right at the time','Explained how it was found, and that you spoke up quickly','Named one thing you do differently now, with proof you still do it'],
`Use four parts: what I believed and why, what showed I was wrong, what I did that day, what changed since.

Example shape: "I was sure that bigger chunks would fix our search, because two examples got better. I shipped it. A week later, complaints about short questions went up. I told the team it was my change, rolled it back the same day, and built a set of 60 test questions. It showed the new size helped long questions and hurt short ones. Since then I don't ship a search change without that test."

Interviewers listen for how fast you noticed and whether you blamed anyone. "I work too hard" answers fail here.`,
'Which mistake changed how you work?',[['Anthropic',ACED]]],
['difficult-stakeholder','Medium',PEOPLE,'*','Stakeholder management, Communication, Cross-functional','A difficult stakeholder',
`Tell me about a time you worked with a difficult stakeholder. What did you do, and how did it end?`,
['Described the person fairly, including what they were worried about','Talked to them directly before going around them','Found a shared goal, a number or a small test to settle it','Said how it ended, and what the relationship is like now'],
`The trick is to show that you understood them. "Difficult" usually means they carry a risk you had not seen.

Example shape: "Our head of legal blocked the assistant three times. I asked for half an hour and found out they would be the one answering to the regulator. So we listed the five answers that worried them most, I added those to our tests, and they got a weekly report. They approved a pilot with one team. Later they asked us to add two more cases, which told me they trusted it."

Avoid a story in which you simply won. Say what you gave up too.`,
'What was the other person afraid of?',[['Amazon',ACED_ML],['Apple',ACED_ML]]],
['tight-deadline','Medium',PEOPLE,'*','Ownership, Leadership, Cross-functional','Deliver under a tight deadline',
`Tell me about a project with a deadline that was too tight. How did you decide what to do?`,
['Said why the date mattered and who set it','Cut scope on purpose, and told people what was cut','Protected the parts that could not go wrong','Gave the result, and what was finished afterwards'],
`Show choices, not long nights.

Example shape: "We had three weeks to show a customer a working assistant, and the plan needed eight. I split the list into what the customer had to see, what had to be safe, and the rest. We kept answers with sources and access rights. We dropped the admin screen and did that part by hand. I sent the list of cuts to everyone on day two, so nobody was surprised. We made the date, the customer signed, and the admin screen came a month later."

If you missed the deadline, that can still be a good answer, as long as you warned people early.`,
'What did you decide not to do?',[['Amazon',ACED_ML],['Google',ACED_ML],['Meta',ACED_ML]]],
['say-no-values','Hard',PEOPLE,'*','Leadership, Communication, Guardrails','Asked to build something you did not agree with',
`Tell me about a time you were asked to build something that went against your values. What did you do?`,
['Was honest about what bothered you and why','Checked the facts before objecting','Raised it with the right person and offered another way','Explained where your line is, and whether your view changed'],
`Pick something real but not dramatic: a dark pattern, data used without clear consent, a claim the product could not back up.

Example shape: "I was asked to make the AI chat look like a person. I asked why first: the team was afraid people would leave. I said I was not comfortable misleading them, and suggested testing a version that says it is an AI and offers a person. We ran both for two weeks. Labelling it made little difference to how many stayed, so we kept the label."

Expect follow-ups such as "What if they had said no?" Know your answer. It is fine to say you would accept a small compromise and refuse a serious one.`,
'What would have made you walk away?',[['Anthropic',ACED]]],
['lead-without-title','Medium',PEOPLE,'*','Leadership, Cross-functional, Stakeholder management','Lead people who do not report to you',
`Three teams have to work together to launch an AI feature, and none of them report to you. Two have other priorities. How do you get it done?`,
['Found out what each team gains or risks','Agreed on one goal and one owner for each part','Made progress and blockers visible in one place','Took the hardest coordination work yourself','Escalated with options, not complaints, when it was stuck'],
`I start with a short talk with each lead: what are you measured on, and what would make this easy for you? Often a small change to the plan fits their goals.

Then I write one page: the goal, who owns what, the dates, and the decisions still open. I ask for the smallest thing I need from each team, and I do the boring joining work myself.

Every week I send three lines: done, next, blocked. If two priorities really clash, I go to both managers together with two options and what each one costs. That is not a complaint. It is a decision only they can take.`,
'Why would they help you?'],
['first-90-days','Easy',PEOPLE,'*','Startup, Ownership, Communication','Your first 90 days here',
`You start on Monday. The team is small, the documentation is thin and customers are waiting. What do you do in your first 90 days?`,
['Started by listening, to users as well as colleagues','Planned something small and useful in the first weeks','Asked how success will be measured','Left things better: notes, tests or a process','Fitted the plan to this company, not to any company'],
`Weeks 1 and 2: use the product, read recent customer complaints, sit in on calls, and ask each teammate what slows them down. I write down the setup as I learn it, which becomes the missing documentation.

By week 4: ship one small fix that a customer notices. It teaches me how work gets out of the door here.

By day 60: own one area, with a number we agreed on. By day 90: show what moved, and suggest what to do next.

Then turn it around: "What would you want to be different after 90 days?" The answer tells you what the job really is.`,
'What can you ship in the first month?',FDE],
['why-ai-news','Easy',PEOPLE,'*','Research, Communication','Which recent AI development matters to you, and why?',
`Name one recent development in AI that you find interesting. Why does it matter for the work we do here?`,
['Chose something specific, and could explain how it works','Said what is still unproven or overhyped','Connected it to this company','Had tried it or read the original source'],
`Prepare one topic well instead of listing five headlines. Use this order: what changed, why it was hard before, what it lets people build, and what I doubt.

Example shape: "Agents that can work for hours on one task. The hard part was that small errors add up, and better tool use and checking steps have helped. I tried one on a clean-up job in my own project. It did well where tests existed and badly where they did not. For your product, that tells me the checking step is worth building first."

The doubt makes it believable. Read the original paper or release notes in the week before the interview, because this answer ages fast.`,
'What did you try yourself?',[['Anthropic',ACED]]],
['prioritise-requests','Medium',PEOPLE,'aipm ana cons fde','Stakeholder management, Product management, Communication','Everyone wants their request first',
`Sales, support and the CEO each ask you for something this week. You have time for one. What do you do?`,
['Asked what decision or deadline sits behind each request','Compared them on value, urgency and effort','Looked for a smaller version of the others','Told everyone the order and the reason'],
`First I ask each the same thing: what will you do with it, and by when? That alone often sorts it. A number for a board meeting on Thursday beats a nice-to-have, whoever asked.

Then I compare impact, urgency and effort, and look for shortcuts: maybe support only needs an export that takes ten minutes.

I share the order with all three in one message, with the reason, so they can argue with the reason and not with me. If the CEO's request is not the most valuable, I say so kindly and show what it would push back. They may know something I don't, and then the order changes.`,
'What happens if each one waits a week?',DA],
['bad-news','Medium',PEOPLE,'fde cons aipm aie','Customer-facing, Communication, Enterprise','Tell a customer the launch will be late',
`The launch you promised a customer for Friday will slip by three weeks. Tell their CTO.`,
['Called early and said it in the first sentence','Took responsibility without blaming a teammate','Gave the reason, the new date and how sure you are of it','Offered something useful in the meantime','Followed up in writing'],
`"I have bad news, and I wanted you to hear it from me today: we will not be ready on Friday. We need three more weeks. In testing, the assistant showed one department's files to another. I will not put that in front of your staff.

The fix is built. What takes time is checking it against your real access groups. I am confident in the new date, and I will tell you ten days before if that changes.

On Friday I can still give your ten test users a version with public documents only. Would that help you with your own deadline?"

Then stop talking. Let them react, and ask what the delay breaks on their side.`,
'What do they need to know in the first ten seconds?',FDE],

/* ---------------- Customers and delivery ---------------- */
['reduce-returns','Medium',CLIENT,'cons fde aipm','Consulting, Analytics, Solutions architecture','A retailer wants AI to reduce returns',
`A fashion retailer wants to use AI to cut product returns. How do you scope the work?`,
['Asked what returns cost and why they happen before choosing a technology','Split the reasons: size, quality, damage, wrong item, changed mind','Named two or three options, including ones without AI','Chose one small pilot with a measure and a control group','Listed the data needed and who owns it'],
`I would start with the reasons, not with AI. What share of orders come back, what does one return cost, and what do customers say when they send it back?

Suppose half are about size. Then a size recommendation on the product page is the first idea. If the cause is photos that don't match the product, better photos beat any model.

For a pilot: one category with many returns, six to eight weeks, with half of the visitors seeing the size advice. I measure the return rate and also sales, because advice that scares buyers off would lower returns as well.

I need order lines, return reasons, size charts and stock data. Before we start, we agree which result means "roll out" and which means "stop".`,
'What if the best fix is not AI?',CONS],
['bank-assistant','Medium',CLIENT,'cons fde aipm','Consulting, Enterprise, Security, Guardrails','Is a call centre assistant a good idea for this bank?',
`A mid-size bank wants a generative AI assistant for its call centre. Is that a good idea?`,
['Gave a clear first view instead of "it depends"','Compared helping the staff with talking to the customer','Named the risks: wrong advice, personal data, regulation, audit','Suggested a low-risk first step with a number to beat','Said what would make you stop'],
`"Yes, if it starts by helping the staff and not by talking to customers."

In the first version, a call centre employee types a question and gets the answer from the bank's own procedures, with a link. A person stays between the model and the customer, so a mistake can be caught.

I would measure handling time, how often the first call solves it, and wrong answers found in a weekly sample. Before launch we settle which data leaves the bank, how long it is kept, who may see what, and a log of each answer for the auditors.

I would stop if staff ignore it after a month, or if error rates are higher than with today's search. Talking to customers directly comes later, for simple topics such as opening hours or card delivery.`,
'Who gets hurt if the answer is wrong?',CONS],
['predictive-maintenance','Hard',CLIENT,'cons fde ana','Consulting, Machine learning, Data pipelines, Forecasting','Can this factory predict breakdowns?',
`A manufacturer wants AI to predict machine breakdowns. How do you find out whether it is possible with what they have?`,
['Counted how many failures were recorded, and how well','Checked that sensor data and repair logs can be joined','Asked how early a warning must come to be useful','Compared the cost of a false alarm with a missed failure','Proposed a simple baseline on past data first'],
`Three questions decide it.

- Are there enough examples? If a machine failed four times in five years, no model will learn it. Look for smaller faults that happen more often
- Can the data be joined? Sensor readings need the same clock and machine names as the repair log. Often the log says only "fixed"
- Is a warning useful? If a part takes two weeks to arrive, a warning one day ahead helps nobody

Then a two-week test on old data: hide the last six months, and see whether simple rules, such as rising vibration, would have caught the failures. A model has to beat those rules.

I finish with money: caught failures times the cost of downtime, minus false alarms times the cost of a visit. If that is not clearly positive, better sensors or better logs come first.`,
'How many breakdowns are in the data?',CONS],
['staff-resist','Medium',CLIENT,'cons fde aipm','Consulting, Stakeholder management, User research, Leadership','The bosses love it, the staff avoid it',
`A client's leaders are excited about a new AI tool. The people who should use it are quietly not using it. What do you do?`,
['Went to watch and listen before training anyone','Took fear for jobs seriously, and asked leaders for a clear answer','Looked for real product problems, not only attitude','Involved respected users in fixing it','Measured useful work done, not logins'],
`I would spend two days sitting next to the people who do the work. Quiet resistance usually has a good reason: the tool is slower than their own way, it was wrong once in front of a customer, or they think it is there to replace them.

Each needs a different fix. Slow: put it inside the screen they already use. Wrong: fix those cases and show it. Fear: that is for the leaders, who must say plainly what happens to jobs. I can't promise that for them.

Then I pick three respected colleagues, fix the things they hate most, and let them show the others. I would track tasks finished with the tool and time saved, because forced logins look like success and are not.`,
'What do they know that the leaders do not?',CONS],
['use-case-shortlist','Medium',CLIENT,'cons aipm','Consulting, Product management, Pricing, Enterprise','Pick three AI projects out of thirty',
`A client gives you a list of 30 AI ideas from their departments. They can pay for three. How do you choose?`,
['Grouped duplicates and removed ideas that need no AI','Scored value and feasibility with the people who own the work','Checked data, risk and who will run it afterwards','Mixed a quick win with a bigger bet','Explained why popular ideas were left out'],
`First I cut the list. Several ideas are the same one, some need only a form or a rule, and some have no owner. That usually leaves a much shorter list.

I score those with the departments: yearly value in money or hours, whether the data exists, the harm if it is wrong, and how much people have to change their work. I use rough numbers with ranges. False precision is worse than an honest guess.

For three slots I would take one quick win that is live within a quarter, one with high value and medium risk, and one that builds something the others can reuse, such as document search with access rights.

I show the scores openly. Leaders accept "not now" more easily when they can see the reason and what would change it.`,
'Which ideas need no AI at all?'],
['roi-model','Medium',CLIENT,'cons aipm fde ana','Consulting, Pricing, Analytics, Metrics','Show that it pays for itself',
`A support team of 40 people wants an AI assistant. Build the business case out loud, with numbers.`,
['Stated each assumption and marked the weak ones','Counted only time that turns into real value','Included running costs, not only the build','Gave a low, middle and high case','Said how a pilot would test the riskiest number'],
`Say the numbers as you go. "40 people, each costing $30,000 a year, so $1.2 million. Suppose they spend half their time searching and writing, and the assistant saves 25% of that. That is about 12%, or $150,000 a year."

Then be strict. Saved minutes are only worth money if the team handles more tickets, hires fewer people or answers faster. If I count half of it, that leaves $75,000.

Costs: $40,000 to build, and $25,000 a year for the model, hosting and someone to look after it. So year one is about $10,000 in the plus, and year two $50,000. If it saves only 10% of the searching and writing, that is $30,000 a year when counted the same way, and year one loses $35,000.

The number that matters most is the 25%. So I would test it with eight people for four weeks before anyone signs the rest.`,
'Which assumption would sink the case?'],
['pilot-to-production','Medium',CLIENT,'fde cons aie','Solutions architecture, Enterprise, Integrations, Testing','The demo worked. Now make it real',
`Your demo impressed the customer. They want 2,000 employees on it next quarter. What has to happen between the demo and that day?`,
['Listed what the demo skipped: login, rights, real data, load','Agreed on success measures and who signs off','Planned the rollout in groups, with a way back','Covered support, monitoring and training','Named the dependency most likely to delay you'],
`The demo proved that people want it. It did not prove that it is safe, correct or fast with real data.

- Access: their single sign-on, and search that respects who may read what
- Data: a live connection with updates and deletions, not a folder I copied once
- Quality: 100 real questions with answers their experts agree on, and a score we both accept
- Load: a test at the busiest hour, plus rate limits with the model provider
- Running it: logs, alerts, a cost limit, and a named person on their side

Then roll out to 20 people, 200, and everyone, with a check at each step.

What slows this down is rarely code. It is the security review and getting access to their systems, so I would start both on day one.`,
'What did the demo not show?'],
['no-credentials','Easy',CLIENT,'fde cons','Customer-facing, Ownership, Security, Integrations','Blocked by missing access',
`You need access to a customer's system to continue. You asked two weeks ago. Nothing has happened. What do you do?`,
['Found out who really decides, and what worries them','Asked for less: read-only, a copy, or test data','Kept working on parts that do not need access','Made the effect on the date visible without blaming anyone','Did not look for a way around their rules'],
`I find the person who can say yes and ask what holds it up. Often the request is in the wrong queue, or someone in security has a fair question that nobody passed on.

I make the yes easy: read-only, only the three tables I need, for 60 days, with every access logged. If that is still too much, I ask for made-up data in the same format and build against that.

In the weekly update I write: "We have been waiting for access to orders since the 3rd. Each week moves the launch by a week." My sponsor on their side then has something to act on.

What I would never do is borrow someone's login. It might save a week and could cost us the customer.`,
'What is the smallest access that would unblock you?',FDE],
['rag-100-percent','Medium',CLIENT,'fde cons aie aipm','Customer-facing, RAG, Evals, Communication','"I need it to be 100% accurate"',
`A customer's vice president says the document assistant must be 100% accurate or they won't launch. What do you say?`,
['Did not promise it, and did not lecture','Asked which mistakes would really hurt','Compared with how accurate people are today','Offered controls: sources, refusing, human check','Agreed on a number for each type of question'],
`"I can't promise 100%, and I would be careful with anyone who does. Can I ask which wrong answer worries you most?"

Usually it is a few topics, such as prices, contracts or safety. That makes the problem smaller. For those, the assistant can quote the document word for word, or hand over to a person. For the rest, a link to the source lets people check in seconds.

Then I compare: "How often does your team get this right today?" Many have never measured. We test both on the same 100 questions.

I finish with a target they can sign: at least 95% right on normal questions, no made-up prices in the test set, and "I don't know" when the document is missing. It is not perfect, and it is something we can both check.`,
'Accurate at what?',FDE],
['governance-refuse','Hard',CLIENT,'fde cons aipm','Security, Guardrails, Customer-facing, Enterprise','The customer asks for something you should not build',
`A big customer asks you to turn off the audit log and give the assistant access to HR files "just for the pilot". What do you do?`,
['Asked what they are trying to achieve','Said a clear no to the risky part, and why','Offered a safe way to reach the same goal','Told your own team and wrote it down','Accepted that the deal might suffer'],
`First, what is behind it? Often it is something small, such as "the log slows down the demo" or "we want to show HR what it can do".

Then I am clear: "I won't turn off the log or load real HR files. If something leaks, neither of us could show what happened, and it is your employees' private data."

And I offer another way the same day: a set of invented HR files, so HR can see it working, and a faster setup for the log. If HR likes it, real files go through their normal privacy review.

I tell my manager before the customer does, and send a short note about what was asked and decided. If they insist, we may lose the pilot. That is still cheaper than being the reason for a leak.`,
'What do they really want?',FDE],
['emergency-response','Hard',CLIENT,'fde cons ana','Solutions architecture, Analytics, Data pipelines, Consulting','Help a city reach emergencies faster',
`A city wants ambulances to arrive sooner. You have data on calls, vehicles and hospitals. Break the problem down.`,
['Asked what "faster" means: average, worst cases or some districts','Split the time into steps and asked for data on each','Looked for the biggest step before suggesting a model','Proposed something small that can be tested safely','Thought of side effects, such as districts losing cover'],
`I would split one call into steps: phone answered, vehicle chosen, crew leaves, drive, patient reached, hospital handover, free again.

Then find where the time goes, and in which cases. The average hides it. If most late arrivals are in two districts at rush hour, that is a different problem from slow call handling. The end of the chain counts too: crews waiting at hospitals are not available for the next call.

So the first thing I build is a clean timeline for each call, joined from the three systems. That may already change decisions.

After that, options: move waiting vehicles based on expected demand, warn when a district has no cover, or show which hospital can take patients sooner. I would test on past data, then as advice to the dispatcher in one area. A person keeps the decision.`,
'Which step takes longest?',FDE],
['merge-fraud','Hard',CLIENT,'fde cons ana mle','Fraud detection, Integrations, Data modeling, Enterprise','One fraud view for three merged banks',
`A bank bought two smaller banks. Each has its own fraud system. They want one. How do you approach it?`,
['Kept existing protection running during the change','Matched customers and events across systems first','Compared how each bank defines fraud','Started with one shared view before one shared model','Planned a rollout that runs side by side'],
`The danger is a gap: if we switch systems and miss a week of fraud, the project is over. So nothing gets turned off at the start.

- Step 1, one language: agree on what an event, a customer and "confirmed fraud" mean. Expect the three banks to disagree
- Step 2, one view: copy events from all three into one model, and match customers who have accounts at more than one bank. Investigators already gain here, because fraud across the banks becomes visible
- Step 3, one score: train on the joined data, and run it silently next to the old systems. Compare what each catches and how many good customers it blocks
- Step 4: switch one product at a time, with a way back

I would ask early whether the law lets the banks share this data, because that can change the design.`,
'What must never stop working?',FDE],
['go-to-market-ai','Medium',CLIENT,'aipm cons fde mle','Go-to-market, Pricing, Customer-facing, Startup','Launch an AI product to businesses',
`You have an AI tool that reads supplier invoices. Ten companies tested it and liked it. How do you bring it to market?`,
['Chose a narrow first customer group and said why','Described the buyer, the user and who can block it','Tied the price to value and checked it covers the model cost','Named a channel to reach them','Set numbers that decide whether to widen'],
`I would begin narrow: finance teams in wholesale companies with 50 to 500 staff, if that is where the ten testers saved the most.

Three people matter. The accounting lead uses it, the finance director pays, and IT can block it. Each needs a different page: hours saved, cost per invoice, and where the data goes.

Price per invoice, because that is how they think about it. If handling one by hand costs $4, then $0.60 is easy to accept, as long as our own cost stays well under that, including the ones a person has to check.

To reach them: the accounting software they already use, and the ten testers as references. Before going wider I want to see testers still using it after three months, and a new customer live within two weeks without my help.`,
'Who pays, who uses, and who can say no?'],
['customer-ml','Medium',CLIENT,'mle fde cons','Customer-facing, Consulting, Machine learning, Analytics','The customer wants AI, but has little data',
`A customer wants a model to spot faulty parts in photos. They have 80 pictures. What do you suggest?`,
['Asked what a miss and a false alarm cost','Suggested a start that works with little data','Explained how to collect better pictures','Set honest expectations','Planned how the system improves in use'],
`80 pictures can start something. How many show a fault, and how many kinds of fault are there? If it's five scratches and one crack, we can't even test properly.

What works with little data: a pretrained vision model with a small layer on top, or learning only what good parts look like and flagging everything unusual. A vision-language model with a few examples is also worth an afternoon's test.

At the same time, better pictures. A fixed camera, same light and distance often help more than any model. A worker marks faults for two weeks as part of the normal check.

I'd be open: "In a month I can show you if this works. It won't replace the check yet. It will sort parts into clearly fine and please look."

Those "please look" decisions become new training data, so it can get better with use. We agree now on the highest number of misses that they can accept.`,
'How many faulty parts are in the 80?'],

/* ---------------- Product and cases ---------------- */
['airpods-metrics','Medium',CASES,'aipm ana','Product management, Metrics, Analytics','Goals and metrics for voice AI in earphones',
`Your company launches earphones with a built-in AI voice assistant. Set the goals and the success metrics.`,
['Said what the feature is for before naming metrics','Chose one main metric and explained it','Added quality measures: understood, right, fast','Added limits: battery, returns, false wake-ups, privacy','Said what you would look at in week 1 and month 3'],
`I'd first state the goal: people get small things done without taking out the phone.

Main metric: weekly users who finish at least three requests successfully. It needs both use and success. "Number of requests" would go up when people have to repeat themselves.

- Quality: share of requests understood the first time, and the time until the answer starts
- Limits that must not get worse: battery life, returns, wake-ups by accident
- Trust: people who turn it off, and privacy complaints

In week 1, I look at understanding and speed by language and by noise level. By month 3, whether people who tried it still use it, and for what. If use is high but only for timers, we have a nice shortcut and not yet the product we wanted.`,
'Which number goes up when the product gets worse?',[['OpenAI',ACED_PM]]],
['ai-tutor-useless','Medium',CASES,'aipm ana','Product management, User research, Analytics, Metrics','A few love it, most find it useless',
`You launched an AI tutor. Fewer than 1 in 10 users call it magical. Most say it is useless. How do you fix it?`,
['Studied both groups before changing anything','Checked whether it is the wrong users, a bad start or bad answers','Used data and conversations with users','Suggested a fix that can be tested quickly','Was open to narrowing the product'],
`Strong love from a few is a good sign. The question is what is different about them.

I compare the two groups: age, subject, how they arrived, and what they typed first. Then I read 50 sessions from each side and call ten people.

I expect one of three stories. The happy group came with a clear task, such as an exam next week, and the rest saw an empty box. Or it works in maths and fails in history. Or it gives the answer when people wanted to learn, or teaches when they wanted the answer.

Suppose it is the first. Then I replace the empty box with "What are you studying?" plus an upload of the homework, and test it on new users. I measure whether they come back in the second week. If only exam students stay, I would build for them first.`,
'What do the happy users do in their first minute?',[['Google DeepMind',ACED_PM]]],
['more-creative','Easy',CASES,'aipm aie','Prompt engineering, LLMs, Evals','Make the output more creative',
`Users say your AI writing tool sounds the same every time. How would you make it more creative?`,
['Asked what users mean by creative','Named cheap changes first: prompt, examples, several drafts','Explained temperature and what it can break','Kept facts and tone under control','Tested with users, not only by taste'],
`I'd ask for examples first. "The same" may mean the same opening line, the same structure or no surprising ideas.

Then from cheap to expensive:

- Prompt: give it a point of view, a reader and things to avoid, such as its favourite phrases
- Ask for five different angles first, then write the best one. This often helps more than any setting
- Use the user's own past writing as an example
- Raise the temperature a little, if the model offers it. Less likely words are chosen more often, so there is more variety and also more nonsense
- Only then think about training on good examples

To check it, I show users two versions without labels and ask which they would send. I also watch how much they edit. More creative and more editing is not better.`,
'Creative compared to what?',[['Google',ACED_PM],['Apple',ACED_PM]]],
['agent-safeguards','Hard',CASES,'aipm aie cons fde','Guardrails, Agents, Product management, Security','Safeguards for an AI that acts for the user',
`Your product will let an AI book travel and pay on a user's behalf. Which safeguards do you design?`,
['Sorted actions by how bad and how reversible they are','Asked for confirmation where it matters, not everywhere','Put hard limits in code: amounts, sellers, permissions','Planned for text on websites that tries to trick the agent','Made it easy to see, stop and undo'],
`I sort actions into three groups. Reading and comparing: free to do. Holding a seat that can be cancelled: do it and tell the user. Paying, or sharing a passport number: ask first, and show exactly what will happen.

Confirming everything is not safer, because people stop reading. So few questions, at the right moments.

Limits live in code and not in the prompt: a maximum per trip, a card made for this purpose, no new payees. Anything the agent reads on a website is treated as information. It can't change those limits, even if the page says "book the premium hotel now".

The user gets a list of what was done, a stop button, and a refund path when the agent got it wrong. Before launch, a team tries to trick it. We begin with small amounts and raise them as the error rate proves itself.`,
'Which actions can be undone?',[['AI PM interviews',ACED_PM]]],
['speed-vs-safety','Hard',CASES,'aipm cons mle aie','Leadership, Product management, Guardrails, Stakeholder management','Would you delay the launch?',
`The launch is on Tuesday. On Friday, testing shows that 1 in 200 answers to health questions is dangerous. Leadership wants to go ahead. What do you do?`,
['Put the number into real people affected','Looked for a middle way, such as launching without health topics','Was clear about what you will not sign off','Brought options with their costs to the person who decides','Said which result would make you comfortable'],
`I translate it first. "1 in 200" sounds small. With 100,000 health questions a week, it is 500 dangerous answers a week.

Then I look for a way to keep most of the date. Can we launch on Tuesday with health questions switched off, or answered with a fixed text and a link to real help? We test that filter over the weekend, including questions that only hint at health.

I bring leadership three options, with cost and risk: launch as is, launch without health, or wait two weeks. I recommend the second. I also say plainly that I would not support the first, and why.

Before turning health on, I want a doctor's review of the failed answers and a result we agreed on before the test, not after.`,
'How many people is 1 in 200?',[['OpenAI',ACED_PM]]],
['zoom-strategy','Hard',CASES,'aipm cons','Product management, Go-to-market, Leadership, Pricing','Your rival gives it away for free',
`You run product at a video meeting company. Two giants include meetings in their office suites at no extra cost. What is your strategy?`,
['Named who still chooses you, and why','Did not try to win on every front','Picked a direction where the bundle is weak','Said how AI helps, and what it does not fix','Listed what you would stop doing'],
`Against "free with the suite", a slightly better meeting is not enough. So who still pays us? My guess is companies that meet mostly with people outside: sales, recruiting, teaching, healthcare. For them, a guest joining without trouble is worth money. I'd check that in our own data first.

I would go deep there, and not wide. Take sales: before the call, notes about the customer. After it, the summary, the next steps and the updated sales system. The value moves from the meeting itself to the work around it. AI makes that possible, but the giants have AI too. Our edge is working with every calendar and sales tool, not only our own.

I would stop copying chat and documents, where we will always be third.

The measure: share of customers who use the after-call work every week, and whether they renew.`,
'Who would miss you if you closed tomorrow?',[['Google',ACED_PM]]],
['zero-to-one','Medium',CASES,'aipm fde cons','Startup, User research, Product management, Ownership','Build something from nothing',
`You are asked to lead a brand-new product that helps people volunteer in their city. There is no team and no plan. What do you do first?`,
['Chose which side to start with: volunteers or organisations','Talked to people before building','Named the riskiest assumption','Tested it without writing much code','Said what would make you stop'],
`I'd ask why this matters to the company, and then find the harder side. My guess: many people say they want to help, and organisations struggle to find people who turn up twice.

In the first two weeks I talk to ten organisers and ten people who volunteered once and stopped. I want to hear what happened last time, not what they would like in an app.

The riskiest assumption may be that people come when asked at short notice for a small task. I can test that with one city, five organisations and a messaging group that I run by hand. If 30 of 100 people turn up, and ten come back, there is something here.

Only then do I build the part that hurts most by hand. If nobody comes back, I would rather say so in week six than in month twelve.`,
'What must be true for this to work?',[['Meta',ACED_PM]]],
['build-or-buy','Medium',CASES,'aipm cons fde aie','Product management, Pricing, Solutions architecture, Open source','Build it, or buy it?',
`Your company needs an AI search over internal documents. Build it, or buy a finished product?`,
['Asked whether this makes the company special','Compared the full cost, including upkeep','Checked data rules, connectors and how to leave','Suggested a short trial with your own questions','Gave a recommendation'],
`My default is to buy what every company needs, and to build what makes us different. Search over HR rules is the first kind.

Before deciding, I would check four things: does it connect to the systems we use, does it respect who may read what, where does the data go, and can we take our data out if we leave?

Then cost over three years. A licence for 1,000 people looks expensive next to "two engineers for three months". But those engineers never really leave, because connectors break and models change.

I would run a three-week trial with 50 real questions against one product and one simple version of our own. Unless ours is clearly better, or the data may not leave, I'd buy. And I would keep the test questions, because we need them again at renewal.`,
'Who maintains it in year two?'],
['open-source-choice','Medium',CASES,'aipm cons mle aie','Open source, Inference optimization, Pricing, Enterprise','Open model or paid API for this product?',
`Your product sends 5 million requests a month to a paid model API. The bill is growing. Finance asks if an open model would be cheaper. What do you answer?`,
['Compared the full cost, including people and idle machines','Looked at cheaper steps first','Tested quality on your own examples','Considered privacy, speed and licence','Suggested a mix or a clear trigger'],
`"Maybe, and there are cheaper things to try first."

First the easy savings: a smaller model for simple requests, prompt caching, shorter prompts, batch prices for work that can wait. These can cut the bill without new machines.

Then the comparison: the GPUs we need at the busiest hour, times 24 hours, plus an engineer who looks after them. If traffic is low at night, we pay for idle machines.

Quality decides in the end. I would run 300 real requests through both and compare them blind. For a narrow task such as sorting tickets, an open model may be just as good. For the hard 10%, we keep the API.

I would answer finance with a trigger: "Below this many requests, the API is cheaper. At today's growth we pass that point in six months, so let's test in four."`,
'What does the bill look like after the easy savings?'],
['fairness-regulation','Medium',CASES,'cons aipm ana mle','Guardrails, Consulting, Machine learning, Communication','The model turned down a customer. Explain it',
`A bank's model rejected a loan. The customer asks why, and a regulator may ask next. What should be in place?`,
['Separated explaining one decision from testing the whole model','Gave reasons a customer can act on','Tested results across groups, including indirect signals','Kept a person who can really change the decision','Kept records: data, version, reason'],
`The customer needs the two or three reasons that mattered most, in plain words: "Your monthly payments are high compared with your income." It should be true for this case and something they can act on. "The model decided" is not an answer.

The regulator asks something else: is it fair overall? So we compare approval and error rates between groups, and check inputs that quietly stand in for a protected trait, such as a postcode.

What must be in place:

- A model whose reasons can be shown, or a simpler one if it is nearly as good
- For each decision: inputs, model version, score and reason, kept for as long as the law says
- A person who reviews appeals and has the power to say yes

In the EU, the AI Act lists credit scoring of people as high-risk, so I would bring legal in at the design stage. Rules differ by country and change, so check the current text.`,
'Could the person in the loop really overrule it?'],
['ai-adoption-metrics','Medium',CASES,'aipm ana cons','Metrics, Analytics, Dashboards, Evals','How do you know the AI feature is a success?',
`You are launching AI answers inside a search product. Define success, and design the dashboard the team will look at each Monday.`,
['Connected it to what users want to get done','Covered use, quality, trust, speed and cost','Added a number that warns you when it goes wrong','Kept the dashboard small','Said which decision each number supports'],
`Success means people find what they need with less effort, and come back. So the top number is the share of searches that end well: no second search for the same thing, and no "not helpful".

Under it, one line each:

- Use: share of searches where people read the answer
- Quality: score from 200 answers checked each week, split by topic
- Trust: clicks on sources, thumbs down, reports
- Speed: time until the first words, for the slowest 5%
- Cost per answer

A warning sign to add: people who search again within a minute. If that rises, answers may be wrong.

Each number needs an owner and a line that triggers action. A dashboard with 30 charts gets opened twice. If nobody can say what they would do when a number drops, it doesn't belong there.`,
'What would you do differently if this number fell?',[['Perplexity',ACED]]],
['prd-ai','Medium',CASES,'aipm','Product management, Cross-functional, APIs, Evals','Write the spec for an AI feature',
`What goes into a product spec for an AI feature that a normal spec would not have?`,
['Gave example inputs with good, bad and acceptable answers','Set a quality bar and how it is measured','Described what users see when it is wrong or slow','Covered data, privacy, cost and model changes','Agreed with engineers on who owns the test set'],
`A normal spec says "when X, do Y". An AI feature gives a range of answers, so the spec has to say what is good enough.

I add:

- 30 to 50 real examples with the answer we want, including ugly ones: empty, rude, another language, off topic
- The bar: "right on at least 90% of the test set, and never gives a price that is not in the catalogue"
- What happens when it is unsure, wrong, slow or down
- What data goes to which provider, and for how long it is kept
- Cost per use, and a limit
- What we do when the provider retires the model

I write the examples with an engineer and someone from support. Those examples become the first test set, so the spec doesn't gather dust. It runs with every change.`,
'How will the team know it is good enough?'],
['integration-roadmap','Medium',CASES,'aipm fde','APIs, Integrations, Product management, Data pipelines','Which integrations come first?',
`Customers ask for connections to 25 different tools. Your team can build one a month. What do you do?`,
['Counted demand by money and use, not by who shouted loudest','Looked at what each connection unlocks','Considered a general way: public API, MCP, an integration platform','Included the cost of keeping them alive','Shared the plan with customers'],
`I'd sort the 25 by three questions. How many paying customers or open deals need it? What can people do once it exists? And how painful is the other side's API?

Usually a few cover most of the demand. I'd build those well, with proper login, updates and error messages.

For the long tail, building one by one never ends. So I would invest in a general way: a clear public API with webhooks, and an MCP server so that AI tools can connect. Then customers and partners can build the small ones.

Every connection is also a promise. The other side changes, and ours breaks on a Sunday. I plan part of the team's time for that, and count it before saying yes to number six.`,
'What does each one cost after launch?'],
['forecast-tool','Medium',CASES,'aipm ana cons','Forecasting, Machine learning, Metrics, Product management','Should we trust the new forecast?',
`A vendor says its AI predicts sales 20% better than your current method. How do you check before you buy?`,
['Asked "20% better than what, measured how?"','Tested on your own past data, with the future hidden','Compared with a simple baseline','Looked at the errors that cost money','Checked whether planners would act on it'],
`I'd ask what was measured, on whose data, and against what. "20% better" often means better than a weak method.

Then our own test. We give the vendor sales up to June, they predict July to September, and we compare with what happened. In the same test: our current method, and "same week last year". That simple one is surprisingly hard to beat.

I don't only look at the average error. Running out of our best seller costs more than having too many of a slow one. So I weigh errors by money, and look at promotions, holidays and new products, where forecasts usually break.

Last, will the planners use it? If they overrule it half of the time, a better number changes nothing. I'd buy only if it wins on money, and the team has tried it for a month next to their own plan.`,
'What does the simplest method score?'],
['project-review','Medium',CASES,'cons ana aipm','Stakeholder management, Cross-functional, Analytics, Dashboards','Did the AI project deliver?',
`Six months after an AI project went live, the board asks what it brought. The project team says it's a great success. How do you find out?`,
['Went back to the original goal and starting point','Compared with a group without the tool','Separated use, saved time and money','Counted all the costs','Reported what did not work too'],
`I'd look for the goal and the numbers from before the start. If nobody measured, I rebuild a baseline from old system data, and say how sure I am.

Then three levels, which often get mixed up:

- Use: who uses it every week, for what
- Effect: do those tasks take less time or have fewer errors, compared with teams that don't have it yet?
- Money: did the saved time turn into something, such as less overtime, more cases or fewer hires?

A comparison group matters. If all teams got 5% faster, it may be the season and not the tool.

On the cost side: licences, running costs, training, and the hours of the people who keep it alive.

To the board I'd give one page: "It saves about 4 hours per person per month in two of five teams. That covers its cost. In the other three it's barely used, and here is why." That helps them more than a success story.`,
'What would have happened without it?'],
['lift-pitch','Easy',CASES,'cons ana aipm','Communication, Consulting, Leadership, Analytics','Present your finding in the lift',
`You spent three weeks on an analysis. You meet the client's CEO in the lift and they ask: "So, what did you find?"`,
['Gave the answer first','Used one or two numbers','Said what to do next','Was open about the main uncertainty','Stopped, and let them ask'],
`Answer, reason, action. No method.

"You're losing about $2 million a year on late deliveries, and two thirds of it comes from one warehouse. The cause is the night shift plan, not the carriers. We suggest a four-week trial with a new plan. It costs little, and we would know by the end of next month. What I'm not sure about is how much staff turnover plays into it. I'm checking that now."

That's 30 seconds. Then I stop. If they ask how we know, I have the next layer ready: three facts. If they want more, there's the appendix.

What goes wrong is telling the story in the order you lived it: first the data, then the cleaning, then the problems. The CEO needs it the other way round.

I practise this sentence before I build any slides. If I can't say it, the analysis isn't finished.`,
'What is your first sentence?'],

/* ---------------- Analytics and BI ---------------- */
['report-vs-dashboard','Easy',BI,'ana cons','Dashboards, Analytics, Stakeholder management','Design a dashboard people will use',
`The sales director asks for "a dashboard with everything". How do you handle it?`,
['Asked which decisions it should support','Cut it down to a few numbers with targets','Put the answer first and details one click away','Defined each number in writing','Checked after a month who uses it'],
`"Everything" usually means "I'm afraid of missing something". So I ask: which decisions do you take each week, and what do you look at today?

From that I sketch one page on paper: four numbers with target and trend, one chart that shows where the gap is, and a filter for region. Details sit one click away. I show the sketch before building, because changing paper is free.

Every number gets a written definition. "Sales" may mean ordered, invoiced or paid, and that argument is better now than in the board meeting.

A month later, I check who opens it. Pages nobody visits go. If the director still exports it to Excel, I ask what is missing. That tells me what the real dashboard should be.`,
'What will they do on Monday when they see it?'],
['star-schema','Medium',BI,'ana','Data modeling, SQL, Dashboards','What is a star schema?',
`Explain what a star schema is and why it helps in Power BI or any other reporting tool.`,
['Explained facts and dimensions with an example','Said that filters flow from dimension to fact','Named the benefits: simpler, faster, one definition','Mentioned a common problem, such as many-to-many links','Knew when it is not needed'],
`A star schema has one table of events in the middle, and tables that describe them around it.

For a shop: the fact table has one row per order line, with quantity, amount and keys. Around it sit customer, product, store and date. You filter by a dimension, such as "region = South", and add up the facts.

It helps because each thing is described once, formulas stay short, and the engine is fast with a few simple links. A dates table also makes "same month last year" easy.

The trouble starts when two fact tables are linked directly, for example orders and budgets. One order matches many budget rows, and the totals grow. Link both to shared dimensions instead.

For a one-off analysis of a single file, one flat table is fine.`,
'Give the example before the definition.',POWER],
['measure-vs-column','Medium',BI,'ana','Dashboards, Data modeling, Analytics','Measure or calculated column?',
`In Power BI, what is the difference between a measure and a calculated column? When do you use each, and what does CALCULATE do?`,
['Column: worked out per row and stored at refresh','Measure: worked out when shown, following the filters','Gave a case where the wrong choice gives a wrong number','Explained CALCULATE as changing the filters','Mentioned size and speed'],
`A calculated column is worked out for each row when the data refreshes, and is stored. Use it to group or filter, such as a price band.

A measure is worked out when the chart is drawn, for whatever is selected. Use it for anything you add up or divide.

The classic mistake is margin %. As a column, you get a percentage per row, and the total becomes a sum or an average of percentages. As a measure, it is total profit divided by total sales, and it is right at each level.

CALCULATE runs a measure under changed filters: CALCULATE([Sales], Region[Name] = "South") shows South, whatever else is selected for region. It is how you build a share of the total or a comparison with last year.

When both would work, choose the measure. It keeps the model smaller.`,
'What happens in the total row?',POWER],
['slow-report','Medium',BI,'ana','Dashboards, Data modeling, Data pipelines','The report takes a minute to open',
`A Power BI report has become so slow that people have stopped using it. How do you speed it up?`,
['Measured which part is slow before changing things','Removed columns and rows nobody needs','Fixed the model: star schema, fewer two-way links','Cut the number of visuals on a page','Knew the options: import, DirectQuery, incremental refresh'],
`First I measure. The performance analyzer shows, for each visual, whether the time goes into the query, the drawing or waiting. Then I fix the largest.

- Data: drop columns nobody uses, above all long text and exact timestamps, and sum up old detail
- Model: a star schema, no unneeded two-way links, and calculations done in the source where possible
- Page: every visual sends its own queries. Show five instead of 25, and put the rest on a detail page
- Formulas: look for measures that go through a big table row by row

If it uses DirectQuery, clicks ask the source database. Importing the data is usually faster, and incremental refresh loads only the new days. DirectQuery makes sense when data must be fresh to the minute or is too big to import.

Then I measure again, and tell people it is fast. They have stopped checking.`,
'Is it the data, the model or the page?',POWER],
['excel-lookup','Easy',BI,'ana cons','Analytics, Data modeling','VLOOKUP, INDEX-MATCH or XLOOKUP?',
`When would you use INDEX-MATCH or XLOOKUP instead of VLOOKUP? What can go wrong with any of them?`,
['Knew that VLOOKUP looks only to the right and counts columns','Asked for an exact match on purpose','Mentioned that XLOOKUP is simpler but needs a recent Excel','Named duplicates and mismatched keys','Said when to leave Excel'],
`VLOOKUP finds a value in the first column and returns one further to the right, by counting columns. If someone inserts a column, it can quietly return the wrong one. It also uses an approximate match unless you tell it not to.

INDEX-MATCH looks in any direction and survives new columns. XLOOKUP does the same with a simpler formula, matches exactly by default, and lets you say what to show when nothing is found. It needs Excel 2021 or later, or Microsoft 365, so ask who will open the file.

By default, each returns only one match. If a customer is listed twice, you won't notice. So I check for duplicate keys first, and for the same key stored as text in one sheet and as a number in the other.

With several large tables, I'd use Power Query or SQL instead.`,
'What happens if the key appears twice?',DA],
['p-value','Easy',BI,'ana aipm mle','A/B testing, Statistics, Communication','What does p = 0.04 mean?',
`Your A/B test has a p-value of 0.04. Explain it to a product manager, and say whether you would ship.`,
['Explained it correctly, without "96% sure"','Looked at the size of the effect and its range','Checked how the test was run','Weighed the cost and the risk','Gave a recommendation'],
`"If the change did nothing at all, we would see a difference this large, or larger, about 4 times in 100." It does not mean a 96% chance that the change works.

Before shipping, I look at three things:

- How big is it? The range might be +0.1% to +4%. If +0.1% isn't worth the upkeep, "significant" does not help
- Was it run properly? A fixed length, no stopping on the first good day, the planned split between groups, and not the best of 20 metrics
- Did anything get worse, such as returns or complaints?

If the test was clean, the change is cheap and nothing else moved, I would ship and keep watching. If it was one of many metrics, I would run it again. 0.04 is a reason to look closer, not a green light.`,
'What if the change had no effect at all?',DA],
['signups-up-active-flat','Hard',BI,'ana aipm','Analytics, Metrics, Product management','One number goes up, the other stays flat',
`Your dashboard shows new sign-ups rising 30% while weekly active users stay flat. The team is celebrating. What do you check?`,
['Checked the data and definitions first','Named explanations that fit both numbers','Split by source, country, device and age of account','Looked at old users as well as new ones','Turned it into a recommendation'],
`Both can be true: we fill the bucket faster, and it leaks.

First the data. Did a definition change, did a tracking event fire twice, are there bots?

Then I split active users into new, returning and lost. Three stories fit:

- The new people don't stay. A campaign may bring in the wrong visitors. I compare how many come back in week 2, by source
- Old users are leaving, and new ones hide it. That is the most serious, because it gets worse when the campaign ends
- The same people sign up again, for example for a second free trial

A retention chart by sign-up week usually shows which one it is.

What I'd tell the team, if it is the first: "Sign-ups are up 30%, mostly from one campaign, and 9 in 10 of those people never return. I suggest we pause it and fix the first session."`,
'Who joined, and who left?'],
['trust-this-data','Medium',BI,'ana mle','Data pipelines, Statistics, Pandas, Testing','Can we trust this data?',
`Tomorrow's decision depends on a dataset you have never seen. You have two hours. How do you check it?`,
['Asked where it comes from and what one row means','Checked counts, duplicates, gaps, ranges and dates','Compared a total with a trusted number','Looked for what is missing on purpose','Reported how sure you are, and why'],
`I'd start with one question to the owner: what is one row, and what is left out?

Then the quick checks:

- Rows per day. A sudden drop or a double day points to a failed or repeated load
- Duplicates on the key
- Empty values per column, and whether they cluster in one region or month
- Smallest and largest values: negative prices, birth years like 1900
- One known total. If finance says 4.2 million and I get 5.1, I stop there

Empty is not always random. If only unhappy customers skip the survey question, filling in the average hides the very thing we look for.

After two hours I give the answer with a label: "Safe for comparing regions. Not safe for the exact total, because March is missing two days." That is more useful than a number without a warning.`,
'What does one row stand for?'],
['cohort-churn','Medium',BI,'ana aipm cons','Analytics, Metrics, Customer-facing, Forecasting','Why are customers leaving?',
`A subscription business loses 6% of its customers a month. The founder wants to know why, and what to do. How do you work on it?`,
['Defined churn, and separated leaving from failed payments','Used groups by start month','Compared those who left with those who stayed','Combined numbers with real conversations','Sized the prize for each fix'],
`I'd split the 6% first. Some customers decide to leave, and others just have a card that expired. The second kind is fixed with reminders and retries, not with a better product.

Next, groups by start month. If most leave in the first 60 days, the problem is the start or the wrong customers. If they leave at month 12, look at the renewal.

Then I compare: what did those who stayed do in week one? Maybe people who invite a colleague stay twice as often. It's a clue and not proof, because keen people do both. A test has to show it.

I would also call ten people who left. They give reasons that no table has.

For the founder, a short list with money: "Payment retries: about 1 point. A better first week: maybe 1 to 2, and we can test it in a month."`,
'Did they choose to leave?'],
['analyst-ai-checks','Medium',BI,'ana cons','LLMs, SQL, Guardrails, Testing','AI wrote the query. Do you trust it?',
`Your team now uses an AI assistant to write SQL and summaries. How do you make sure the numbers are right?`,
['Kept a person responsible for each number','Listed typical mistakes: joins, dates, filters, definitions','Used tested definitions instead of raw tables','Kept a set of questions with known answers','Was careful with private data'],
`The query usually runs. That is the danger, because a wrong join gives a clean-looking number.

What I check each time: did a join multiply rows, is the date filter in the right time zone, are cancelled orders in or out, and does the total match one I already trust?

To help the whole team:

- Point the assistant at a few approved tables or a semantic layer, where "revenue" is defined once
- Keep 30 questions with known answers, and run them when the prompt or model changes
- Show the query beside every answer, and give the tool a read-only account
- For summaries, check that each number in the text is in the table

And a rule: whoever sends the number owns it. "The AI said so" is not a source. Customer names stay out of any tool that hasn't been approved.`,
'What mistake would still look right?'],
['pipeline-late','Medium',BI,'ana','Data pipelines, CI/CD, Observability, Testing','The numbers were wrong this morning',
`The morning report showed half the usual sales. At 9:30, the sales chief is on the phone. What do you do now, and what do you change afterwards?`,
['Told people quickly not to use the number','Found the cause by walking back along the data','Fixed and checked before saying it is fixed','Added tests that stop bad data before it is published','Wrote down what happened without blame'],
`Now: "Please don't use this morning's number. We think part of the load is missing. I'll update you at 10:15." Then I put the same note on the report.

I walk backwards: report, table, load job, source. Row counts per hour often show it at once, for example that one of two shop systems sent nothing after midnight. I load the missing part, compare with the source, and only then say it is fixed.

Afterwards, checks that run before publishing:

- Rows within the normal range for that weekday
- Data from every source, no older than a few hours
- No duplicate keys, no empty amounts

If one fails, the report keeps yesterday's data with a clear label, and I get a message at 6:00, not a call at 9:30. The checks live next to the code and also run on each change to the pipeline.`,
'Who needs to know in the first five minutes?'],
['etl-design','Medium',BI,'ana fde','Data pipelines, AWS, Azure, GCP, Data modeling','Bring five sources into one place',
`A company has data in a shop system, a sales tool, ads, spreadsheets and support tickets. Design how it gets to one place where analysts can use it.`,
['Loaded raw data first, then cleaned it in steps','Chose how often each source is needed','Handled updates, deletions and re-runs','Kept personal data under control','Named tools without depending on one'],
`I would copy raw data into a warehouse, and clean it there with SQL. Then I can fix a mistake and run it again without asking the source.

- Raw: exactly as it arrived, with the load time
- Clean: right types, no duplicates, same names for the same thing
- Ready: tables by topic, such as orders and customers, which reports use

Sales every hour, ads once a day. Hardly anyone needs live data once you ask what they would do with it.

Each load can run twice without doubling rows, and takes only what changed. Deleted customers must disappear here too, and personal fields sit in separate tables that few can read.

The warehouse may be Redshift on AWS, BigQuery on Google Cloud, or Fabric on Azure, with Snowflake or Databricks on any of them. I would take what the company already runs. The hard part is matching a customer across five systems, and no tool does that for you.`,
'What happens if a load runs twice?'],
['ticket-topics','Medium',BI,'ana aie','NLP, LLMs, Embeddings, Analytics','Find out what 50,000 tickets are about',
`You have 50,000 support tickets as text. The head of support asks what customers complain about, and if it is changing. How do you do it?`,
['Read a sample by hand before using a model','Built a short list of topics with the support team','Measured how often the labels are right','Counted trends per customer, not only totals','Controlled cost and personal data'],
`I'd read 100 tickets myself. It takes an hour and tells me which topics exist.

To find topics I did not expect, I turn the tickets into embeddings, group them, and look at examples from each group. With the support team I make a list of about 12 topics, each with a definition and an example, plus "other".

Then a language model labels every ticket. Before trusting it, two people label the same 200 tickets by hand. That shows how often people agree with each other, and how often the model agrees with them. If "billing" and "refund" get mixed up, I fix the definition.

For the report I show tickets per 1,000 customers for each topic, by week. Otherwise growth looks like a problem.

Names and card numbers are removed first. If "other" grows, a new topic is appearing.`,
'How would you know the labels are right?'],
['row-level-security','Medium',BI,'ana cons','Security, Dashboards, Enterprise, Data modeling','One report, different people, different data',
`Regional managers may see only their own region. HR numbers must stay private. How do you set up reporting for this?`,
['Used rules in the data model, not hidden pages or separate files','Tied access to groups, not to single people','Stopped people from guessing from small numbers','Tested as a real user from each group','Reviewed access and exports regularly'],
`One report, with the rule in the data. In Power BI this is row-level security: a table says which group sees which region, and the model filters every chart. Most warehouses have something similar.

Hiding a page is not protection, because the data is still in the model. Twelve copies of the report are not a good answer either: they soon drift apart.

- Access through the company's groups, so people who change jobs lose it automatically
- HR data in its own workspace, with averages shown only for groups of, say, ten or more. "Average salary in a team of two" gives it away
- Test with an account from each group, including someone with no region
- Decide who may export, because a download leaves all of this behind

I'd go through the access list with the owner every quarter.`,
'Can someone work it out from the totals?',POWER],
['experiment-few-users','Hard',BI,'ana aipm mle','A/B testing, Statistics, Evals, Research','Test a change that has few users',
`You want to know whether a new AI reply feature saves time. Only 60 support agents use the tool. How do you test it?`,
['Saw that a simple split of 60 people is weak','Used each person as their own comparison, or a stepwise rollout','Chose a measure close to the change','Handled learning and colleagues influencing each other','Said what size of effect you could detect'],
`With 30 against 30, differences between people hide the effect, because one agent may simply be twice as fast as another.

So I compare each agent with themselves. Every ticket is randomly given the feature or not. That gives thousands of tickets to compare. In the analysis I still group by agent, because tickets from the same person are not independent.

If switching back and forth confuses people, I would roll out team by team in random order, and compare weeks before and after.

Main measure: minutes from opening a ticket to sending the reply. Next to it: tickets opened again and customer ratings, because fast and wrong isn't a win. I leave out the first week, while people learn.

Before starting, I work out what we can see. If only a change above 8% would show, and we hope for 5%, then we need more weeks, not more hope.`,
'What varies more: the feature or the people?'],
['trust-the-score','Medium',BI,'ana cons aipm','Machine learning, MLOps, Communication, Solutions architecture','Get people to use your model',
`You built a model that scores which customers may leave. The account managers don't trust it. How do you explain it, and how do you get it used?`,
['Showed what it gets right and wrong in their own terms','Gave reasons for single customers','Compared it with what they do today','Fitted it into the tool they work in','Planned checks after launch'],
`I skip the algorithm. I'd say: "Of every 10 customers on this list, about 4 leave within three months. If you pick 10 at random, it's 1."

Then we go through five customers they know. For each I show the main reasons, such as "logins down by half" or "two open complaints". They will find one that is wrong, and that is good. They see where to trust it, and they may know a signal I am missing.

To get it used: ten names each Monday inside their sales tool, with the reasons and a button for "already handled" or "wrong". A score in a separate file won't be opened.

After launch I check each month whether the list is still right, because customers change. And I keep a small group without calls, if the business allows it. Otherwise nobody can tell whether calling helps.`,
'What will they do with the score?'],
['warehouse-bill','Medium',BI,'ana fde','AWS, Azure, GCP, SQL, Pricing','The warehouse bill doubled',
`Your cloud data warehouse costs twice as much as three months ago. How do you find out why and bring it down?`,
['Split the bill by query, user, table and schedule','Looked for a few expensive queries first','Fixed how data is read: partitions, columns, filters','Matched refresh times to real use','Set budgets and alerts'],
`I start with the query history. The big cloud warehouses keep one, and often a handful of queries make up most of the cost.

Typical finds: a dashboard that refreshes every five minutes and is opened twice a day. A query that reads five years to show yesterday. Someone's test job that still runs.

Fixes, in order:

- Turn off what nobody uses, and refresh the rest only as often as it's read
- Split large tables by date, and always filter on it
- Select only the needed columns, because these warehouses store data by column
- Build a small daily summary table for the popular dashboards
- Let compute pause when idle, if you pay for running time

Then a budget per team with an alert at 80%, so we hear about it in week one and not in month three. I'd show the team the savings, because habits caused most of this.`,
'Which ten queries cost the most?'],
['script-to-schedule','Easy',BI,'ana cons','Docker, APIs, Python, Integrations','Your script runs only on your laptop',
`You wrote a Python script that pulls data from an API and sends a report. It works on your laptop. Your manager wants it every morning, even when you are on holiday. What do you do?`,
['Moved passwords out of the code','Fixed the versions so it runs the same anywhere','Ran it on a schedule somewhere shared','Handled failures: retries, a message, no double sending','Left notes so a colleague can fix it'],
`Four steps, from my laptop to something people can rely on.

- Put it in Git, and move the API key into a secret store
- Fix the library versions, and pack it in a Docker image. An image holds Python, the libraries and the script, so it runs the same everywhere
- Run it on a schedule: GitHub Actions, a cloud scheduler, or whatever the data team already uses
- Make it fail loudly: retry when the API is down, then send a message. If it runs twice, the report still goes out once

A page of notes: what it does, where the logs are, how to run it for a past day, and who to ask.

For something this small I would not build more. If ten such scripts appear, it's time for a proper scheduler such as Airflow.`,
'Who fixes it when you are away?'],
['channel-value','Medium',BI,'ana aipm','Go-to-market, Analytics, Metrics, SQL','Which marketing channel is worth the money?',
`You get spend, new customers and revenue for five marketing channels. The head of marketing wants to put the whole budget into the cheapest one. What do you say?`,
['Looked past cost per customer to what customers bring in','Checked how sales are assigned to channels','Knew that the next dollar may do less than the last one','Split by customer group and time','Suggested a test, not a full switch'],
`Cheapest per customer is not the same as best. I put next to it what a customer brings in after costs, how many stay, and how long until the money is back.

Example: channel A costs $20 per customer, who brings $30 on average. Channel B costs $60, and the customer brings $200. A looks cheap, B earns more.

Then I ask how a sale gets its channel. If the last click gets all the credit, search ads for our own name look brilliant, although many of those people were coming anyway.

And channels fill up. The first $10,000 reach the keenest people. The next $50,000 reach people who care less, so today's average doesn't hold.

My advice: move 20% of the budget from the weakest to the strongest channel for six weeks. Better still, switch a channel off in a few regions and compare. That shows what it really adds.`,
'What does a customer from each channel bring in?'],
['why-they-stop','Easy',BI,'ana aipm','User research, Analytics, Communication','The data says what. How do you find out why?',
`Half of the users stop at step 3 of your sign-up. The numbers don't say why. What do you do?`,
['Checked for technical causes first','Watched real people do it','Asked open questions about what they did','Combined it with the numbers','Turned it into a change you can test'],
`First I rule out a fault: errors, one browser, one country, slow loading. If all the drop is on older phones, it's a bug and not a mystery.

Then I watch five to eight people go through it and think out loud. I don't help. A few people are often enough to see the big problems, because the same ones keep coming up.

I ask "What did you expect here?" and not "Would you like fewer fields?" People are kind and say yes to anything.

Say three of them stopped because we ask for a phone number and they fear calls. I go back to the data: do people who leave touch the phone field last? If so, both sources agree.

The change is to make it optional and say why we ask. Then an A/B test shows whether it helped, and by how much.`,
'What would you see if you sat next to them?']
];
