// Questions answered out loud: ML, LLMs, agents, system design and production. The row format is explained in problems-talk.mjs.
import { ACED, ACED_PM, ACED_ML, ACED_FDE } from './sources.mjs';

const CLIENT = 'Customers and delivery', ML = 'Machine learning', LLM = 'Inside an LLM', EVAL = 'Evals and metrics', AGENT = 'Agents and tools', CLOUD = 'Production and cloud', DESIGN = 'System design';
const FDE = [['FDE interviews', ACED_FDE]], AIE = [['AI engineer interviews', ACED]];

export const TECH_ROWS = [
/* ---------------- Machine learning ---------------- */
['overfitting','Easy',ML,'mle ana','Machine learning, Statistics','Overfitting, and the bias-variance trade-off',
`What is overfitting, how do you notice it, and what do you do about it? Where does the bias-variance trade-off come in?`,
['Defined it as learning the noise in the training data','Compared training and validation results','Named fixes in a sensible order','Linked it to bias and variance','Mentioned leaks as a look-alike'],
`An overfitted model has learned the training examples by heart, including their noise, and does badly on new ones. You see it when training error keeps falling while validation error stops or rises.

What I try, in order: more or better data, a simpler model or fewer features, regularisation such as L2 or dropout, and stopping early. Cross-validation tells me if the gain is real.

High bias means too simple: wrong everywhere, also on the training data. High variance means too sensitive: a slightly different sample gives a very different model. Making a model richer usually lowers bias and raises variance. Very large neural networks don't always follow this neat curve, but the check is the same: look at data it has not seen.

If results look too good, suspect a leak before you celebrate.`,
'What do the two error curves look like?',[['Pinterest',ACED_ML]]],
['linear-logistic','Easy',ML,'mle ana','Machine learning, Statistics, Python','Linear or logistic regression?',
`Explain the difference between linear and logistic regression. When is each the right choice, and what are their limits?`,
['Said what each one predicts','Explained the sigmoid and log loss simply','Read a coefficient correctly','Named the assumptions and limits','Said why it is still a good baseline'],
`Linear regression predicts a number, such as a price. It fits a weighted sum that makes the squared errors small.

Logistic regression predicts a probability for yes or no, such as "will this customer leave?" It uses the same weighted sum, but squeezes it to between 0 and 1 with the sigmoid, and is trained with log loss. You then choose a cut-off, and 0.5 is not always right.

Reading weights: in linear regression, one unit more of x adds w to the result. In logistic regression, it multiplies the odds by e to the power w.

Both assume that effects add up in a straight line (for logistic, on the log-odds scale). They miss combinations unless you add them, and strongly related inputs make the weights unstable.

I still begin with them. They're quick, easy to explain, and show whether a bigger model is worth it.`,
'What comes out: a number or a probability?',[['Google',ACED_ML]]],
['gradient-descent','Easy',ML,'mle','Machine learning, Deep learning, PyTorch','Explain gradient descent',
`Explain gradient descent. What changes between full batch, mini-batch and stochastic, and how do you pick the learning rate?`,
['Gave the idea in one plain sentence','Compared the three versions on noise and speed','Said what too high and too low look like','Mentioned warm-up, schedules or Adam','Knew what to look at when the loss does not fall'],
`It improves a model in small steps: work out which direction makes the error grow fastest, and take a step the other way.

Full batch uses all the data for a step: exact but slow, and often too big for memory. Stochastic uses one example: fast and very noisy. Mini-batch is the usual choice, because GPUs like it and a little noise does no harm.

The learning rate matters most. Too high, and the loss jumps or becomes NaN. Too low, and it crawls. I try a few values on a log scale for a short run, and take one just below where it becomes unstable. Large models use a warm-up and then a slow decrease, often with AdamW.

If the loss doesn't fall at all, I check that the model can learn ten examples by heart. If it can't, there's probably a bug, and tuning won't help.`,
'What do you see when the step is too big?',[['OpenAI',ACED_ML]]],
['cnn','Medium',ML,'mle','Computer vision, Deep learning, PyTorch','How does a CNN work?',
`Explain the architecture of a convolutional network. Why does it suit images, and when would you choose a vision transformer instead?`,
['Explained small filters used across the whole image','Said why this needs fewer weights','Described how later layers see more','Compared with vision transformers fairly','Named a practical choice: start from a trained model'],
`A CNN slides small filters, for example 3 by 3, over the image. Each filter looks for one pattern, and the same weights are used everywhere. So it needs few parameters, and it finds an edge wherever it appears.

Layers stack up: edges, then textures, then parts, then objects. Pooling or strides make the map smaller, so later layers see a larger area. Skip connections, as in ResNet, let deep networks train.

A vision transformer cuts the image into patches and lets each look at every other one. It assumes less about images, so it needs more data or good pretraining, and then it often wins.

With 5,000 labelled photos I would fine-tune a pretrained model of either kind. On a small camera chip, a compact CNN is still a very good choice.`,
'Why share the same filter across the image?',[['NVIDIA',ACED_ML]]],
['imbalanced','Medium',ML,'mle ana','Machine learning, Fraud detection, Metrics','1 fraud in 1,000 payments',
`Only 0.1% of payments are fraud. Your model is 99.9% accurate. Is it good? How do you train and judge it?`,
['Saw that always saying "no fraud" scores the same','Used precision, recall and the PR curve','Set the cut-off by cost','Knew class weights and sampling, and their side effects','Split by time, and handled late labels'],
`99.9% is what you get by never finding any fraud, so accuracy says nothing here.

I look at recall, how much fraud we catch, and precision, how many alarms are real. The precision-recall curve shows the trade. ROC AUC can look great while most alarms are false.

The cut-off comes from money. If a missed fraud costs $200, and checking an alarm costs $4, we can accept many false alarms, up to what the team can review in a day.

For training I start with class weights. If I sample fewer normal payments, I correct the probabilities afterwards, because the model now thinks fraud is common. I change the training set only, never the test set.

I split by time, because fraudsters change. And I leave out the last weeks, since some fraud is reported a month later and still looks fine.`,
'What does the laziest model score?'],
['raise-precision','Hard',ML,'mle','Machine learning, Deep learning, Metrics','Raise precision by 20% within a month',
`Your classifier's precision has to go up by 20% in a month, without losing much recall. What is your plan? Which kinds of regularisation would you consider?`,
['Asked "20% of what" and from where','Began with the errors, not with the model','Used the threshold and the label quality first','Knew L1, L2, dropout, early stopping and augmentation','Planned by week, with a point to stop'],
`I'd pin it down: from 60% to 72%, or to 80%? And which recall is the lowest we accept?

Week 1: look at 200 false alarms and group them. Some will be wrong labels, and often a few patterns explain most of the rest. Also plot precision against recall, because moving the cut-off may already give part of it.

Week 2: fix the labels, add features or examples for the top patterns, and train on hard negatives, the cases that look positive and are not.

Week 3: model changes. If the gap between training and validation is large, regularise: L2 shrinks weights, L1 pushes some to zero, dropout switches off units at random, early stopping and augmentation help too. If there's no gap, more regularisation usually makes it worse.

Week 4: test on new data, and run it silently next to the old one. Another idea is a second, stricter model that checks only the positives.`,
'What do the false alarms have in common?',[['xAI',ACED_PM]]],
['music-recs','Hard',ML,'mle aipm ana','Recommendation systems, Machine learning, Embeddings, System design','Design music recommendations',
`Design the system that recommends songs to 100 million listeners.`,
['Defined success beyond clicks','Split it into finding candidates, ranking and a final mix','Handled new songs and new listeners','Kept training and live features the same','Planned offline checks and an A/B test'],
`Goal first: people keep listening over weeks, and not only click today. A signal like "played more than 30 seconds" or "saved" is better than a click.

- Candidates: from 100 million songs to about 1,000. Embeddings of listener and song, with nearest neighbour search, plus songs from similar playlists
- Ranking: a model scores those 1,000 with richer signals, such as time of day, recent skips and language
- Mix: rules for variety, no artist five times in a row, a few new songs

New song: use the audio, artist and lyrics until it has plays. New listener: ask for three favourites, and adapt within the session.

Features come from one feature store, so training and live values match. Offline I test on later days with recall and nDCG. Then an A/B test on listening time and returns, watching how much goes to small artists. A model that shows only hits makes its own data narrower.`,
'How do you get from millions of songs to ten?',[['Spotify',ACED_ML]]],
['ads-weapons','Hard',ML,'mle','Machine learning, Multimodal, System design, Guardrails','Catch ads that sell weapons',
`Design a system that finds and stops ads selling weapons, before people see them.`,
['Clarified the rule and the hard cases','Used text, image, landing page and account signals','Combined a fast filter, a model and human review','Measured what gets through, not only what is caught','Planned for sellers who adapt'],
`First the rule: are kitchen knives, toy guns and gun safes allowed? Reviewers need the same written examples, or the labels will be noise.

The flow: a cheap check on every ad, such as known images, words and blocked accounts. Then a model over text and image together, plus the page it links to, because the ad may look innocent. A clear yes is blocked, the uncertain middle goes to people, and the rest runs.

There are very few positives, so I collect them on purpose: past removals, reports, and ads that look similar to those.

To measure, I can't only look at what we caught. I send a random sample of approved ads to reviewers each week. That gives an estimate of what gets through, per million views.

Sellers adapt: odd spelling, text inside pictures, a changed page after approval. So check again after launch, retrain often, and link accounts that belong together.`,
'How do you measure what you missed?',[['Meta',ACED_ML]]],
['ads-ranking-eval','Hard',ML,'mle ana aipm','A/B testing, Metrics, Recommendation systems, Statistics','Judge a new ads ranking model',
`Your team has a new model that ranks ads. Design how you decide whether it replaces the old one.`,
['Checked calibration as well as ranking','Knew that logged data favours the old model','Moved from offline to shadow to A/B test','Included users and advertisers, not only revenue','Handled shared budgets between test groups'],
`Offline first: AUC or normalised log loss on later days. Calibration matters as much, because bids are multiplied by the predicted click rate. If the model says 2% and the truth is 1%, the auction values that ad at twice what it is worth.

A catch: the logs only contain ads that the old model chose to show. So good offline numbers are a ticket to the next step and not a decision. A small share of random traffic makes them fairer.

Then shadow mode for speed and errors, then an A/B test.

- Main: revenue per user, together with the value advertisers get
- Limits: ads hidden, time on site, page speed
- Look at small advertisers and new ads separately

Both groups share the same ad budgets, so one can use up money the other needed. Splitting the budgets avoids that. I'd keep a small group on the old model for months, because people slowly learn to ignore bad ads.`,
'Which ads never appear in your logs?',[['Meta',ACED_ML]]],
['experiment-tracking','Medium',ML,'mle aie','MLOps, Python, Data modeling, Dashboards','Design experiment tracking',
`Your team trains hundreds of models a month and can't say which settings made the best one. Design a system to track experiments.`,
['Stored code version, data version, settings, metrics and files','Made logging nearly automatic','Kept training running if the tracker is down','Supported comparing and finding runs','Linked the live model back to its run'],
`One run must answer: can I build this again, and is it better?

For each run I store the commit, the data version, all settings, the random seed, the environment, metrics over time and the files it made. Settings and metrics go in a database, and large files in object storage.

If people have to fill in forms, they won't. So a small Python library: start a run, and it records the commit, settings and machine by itself. Metrics are sent in the background in batches. If the tracker is down, they're written to disk, because a tracker must never stop a two-day training.

The page needs three things: filter runs, lay curves over each other, and show what differs between two runs.

A registry links each live model to its run and to the person who approved it. MLflow and Weights & Biases do most of this, so I would try those before building.`,
'What do you need to repeat a run a year later?',[['Google',ACED_ML]]],
['model-drift','Medium',ML,'mle fde ana','MLOps, Observability, Machine learning, Dashboards','The model got worse and nobody changed it',
`A customer says your model was good in spring and is bad now. How do you find out what happened, and how do you notice it earlier next time?`,
['Confirmed it with examples and numbers','Checked broken inputs before blaming drift','Separated changed inputs from a changed meaning','Chose a fix that fits the cause','Set up monitoring with someone responsible'],
`I ask for ten bad examples, and score recent data the same way as in spring. Sometimes the model is fine and expectations changed.

If it's worse, I look at the plain causes first: a field that is now empty, a unit that changed from dollars to cents, a new app version, a failed update. Those are quick to check and easy to fix.

Then two kinds of drift. The inputs changed, for example many new customers from another country. Or the meaning changed: the same behaviour now leads to another result, as after a price rise. For the first, retraining on recent data usually helps. For the second, older data can even hurt.

To notice it sooner: compare each input with the training data every day, watch the average score, and check real results as soon as they arrive. Every alert goes to a named person. An alert nobody owns is just noise.`,
'What changed around the model?',FDE],
['feature-leak','Medium',ML,'mle ana','Machine learning, Testing, Data pipelines, Python','Too good to be true',
`Your model reaches 0.99 AUC in testing. In production it's barely better than guessing. What happened?`,
['Suspected a leak first','Gave examples of leaks','Checked how the data was split','Compared features in training and live','Suggested tests that prevent it'],
`My first guess is a leak: the model saw something in training that it can't know in real life.

Typical ones:

- A field filled in afterwards, such as "account closed on" when predicting who leaves
- The same customer in training and test
- Scaling or filling gaps with statistics from the whole dataset, before splitting
- A random split where time matters, so it learns from the future

I look at the most important features. If one does nearly all the work, I ask when its value becomes known.

The second suspect is a difference between training and live: other code computes the feature, another time zone, empty values treated differently. I log live inputs and compare them with the training values for the same customers.

To prevent it: one piece of code for both, a time on each feature, splits by time and by customer, and a test that fails when a single feature scores suspiciously well.`,
'When is each value known?'],
['forecast-demand','Medium',ML,'mle ana','Forecasting, Machine learning, Statistics, Pandas','Forecast demand for 10,000 products',
`Predict next week's demand for 10,000 products in 200 shops. Walk me through it.`,
['Began with a simple seasonal baseline','Tested with several cut-off dates','Used one model for many products','Gave a range, not only one number','Treated sold-out days correctly'],
`Baseline first: same week last year, or the average of the last four weeks. Everything must beat this.

That is 2 million pairs of shop and product, so I wouldn't tune them one by one. A single gradient boosting model over all of them learns shared patterns. Inputs: sales of past weeks, price, promotion, holidays, weather, shop and product group.

The trap: sales are not demand. If a shelf was empty, sales were zero, and the model learns that nobody wants it. I mark sold-out days and leave them out.

For testing I walk forward: train up to week 40, predict week 41, then move on. I use an error that works for slow sellers too, such as total error divided by total sales.

Shops need to know how much to order, so I predict a range. For fresh food that goes to waste, order lower in it. For the best seller, higher. The cost of each mistake decides where.`,
'What does a day with zero sales mean?'],
['paper-to-product','Medium',ML,'mle aie aipm','Research, Startup, Product management, Go-to-market','A new paper claims a big jump',
`A new paper claims a method that would make your product much better. Your team has two engineers. Do you use it?`,
['Read for the conditions behind the claim','Compared with a well-tuned baseline','Planned a short test with an end date','Counted the cost of keeping it','Tied it to what customers would notice'],
`I read the tables before the abstract. Which data, which baseline, how large a gain, and does it hold with another seed? A jump over a weak baseline is a common disappointment.

Then: would a customer notice? If they complain about speed, two points more accuracy don't help.

If it still looks good, a test with a limit: one engineer, one week, on our own data, against our current method with the same tuning effort. I look for the authors' code first, and check its licence. Before starting we write down the result that would make us continue.

If it wins, I ask what it costs to live with: more memory, a second model, training that only one person understands. For a team of two, that can cancel the gain.

Sometimes one idea from the paper brings most of the benefit, such as better data filtering. I would take that and leave the rest.`,
'What did they compare it with?'],

['model-on-a-phone','Medium',ML,'mle','TensorFlow, Full stack, Inference optimization, Computer vision','Run a model inside an app',
`You trained an image model in TensorFlow. The product team wants it to work in a mobile app and on the website, also without internet. How do you do it?`,
['Asked for the limits: size, speed, battery, oldest phone','Named a fitting format and runtime','Made the model smaller, and measured what that costs','Kept image preparation the same everywhere','Planned updates and a fallback'],
`First the limits: which phones, how big may the download be, and how fast must it answer?

For a TensorFlow model, LiteRT (formerly TensorFlow Lite) runs on Android and iOS, and TensorFlow.js runs in the browser. If the original is in PyTorch, ONNX Runtime or ExecuTorch are options.

To shrink it: a small architecture such as MobileNet, then 8-bit weights, which makes it about four times smaller than 32-bit. I test accuracy after that step on real phone photos, because blurry pictures suffer first.

A common bug is preparation. If training cropped the image one way and the app does it another way, results get worse and nobody sees an error. So I test the same 50 pictures in Python, on a phone and in the browser, and compare the numbers.

The app downloads new model versions separately, keeps the last good one, and can ask the server when the phone is unsure and online.`,
'What is the slowest phone you must support?'],

/* ---------------- Inside an LLM ---------------- */
['prompt-rag-finetune','Medium',LLM,'aie mle fde aipm cons','Fine-tuning, RAG, Prompt engineering, LLMs','Prompting, RAG or fine-tuning?',
`A customer wants a model that "knows our business". How do you choose between prompting, RAG and fine-tuning?`,
['Asked whether it is a knowledge or a behaviour problem','Started with the cheapest that could work','Said that fine-tuning is poor at storing facts that change','Knew that they can be combined','Used a test set to decide'],
`I ask what is missing: knowledge or behaviour?

- Missing facts, such as prices and policies: RAG. Facts change, and people want to see the source
- Wrong format, tone or steps: first a better prompt with a few examples. If it needs hundreds of examples or a very long prompt, fine-tuning
- Speed or cost: fine-tune a small model to do one narrow job as well as the big one

"Knows our business" is nearly always the first. Training on documents is a poor way to add facts: it's hard to update, hard to delete, and the model can still make things up.

So I begin with a good prompt and 50 test questions, add search, and measure again. Only if the failures that remain are about behaviour do I collect a few hundred good examples and fine-tune. Many products end up with search plus a prompt, and never need the last step.`,
'Does it lack facts, or does it behave wrongly?',FDE],
['lora-project','Hard',LLM,'mle aie','Fine-tuning, PyTorch, Transformers, Evals','Run a fine-tuning project',
`You need to fine-tune an open 8-billion-parameter model so that it writes support replies in the company's style. Walk me through it, from data to launch.`,
['Checked that prompting was not enough','Focused on data quality and leaks','Explained LoRA and why it saves memory','Compared with the untouched model on a fixed test set','Checked that other skills did not get worse'],
`First the comparison: the base model with a good prompt. If that is close, stop there.

Data: about 1,000 to 3,000 real replies that good agents wrote. Remove personal data, duplicates and bad replies, and keep whole customers apart between training and test. Quality beats quantity here.

Training: LoRA freezes the model and learns two small matrices for each layer it touches, often around 1% of the weights or less. So an 8B model fits on one GPU, and with 4-bit QLoRA on a smaller one. I use the exact chat format of the model, a few passes at most, and compute the loss only on the reply.

I watch validation loss, but I decide by reading. Two agents compare 100 pairs without knowing which is which. I also run a general test and safety questions, because fine-tuning can damage both.

Launch with a small share of traffic, and keep the adapter separate, so that going back is quick.`,
'What are you comparing it with?'],
['rlhf-dpo','Hard',LLM,'mle','RLHF, Fine-tuning, LLMs, Research','From raw model to helpful assistant',
`How does a model that only predicts text become a helpful assistant? Explain SFT, RLHF and DPO, and what can go wrong.`,
['Put the stages in order','Explained the reward model and why it exists','Said how DPO skips it','Described reward hacking with an example','Mentioned checks beyond the reward'],
`Pretraining gives a model that continues text. Ask it a question, and it may answer with more questions.

SFT, supervised fine-tuning, shows it good conversations, and it copies the form.

But "good" is easier to compare than to write. In RLHF, people choose the better of two answers. A reward model learns to predict their choice, and the assistant is trained with reinforcement learning, often PPO, to score higher, while a penalty keeps it close to where it started.

DPO uses the same pairs directly. It raises the chance of the chosen answer relative to the rejected one, with no reward model and no sampling loop. It's simpler, but it learns only from the pairs you have. For maths and code, teams also use rewards that can be checked, such as passing tests.

What goes wrong: the model learns what scores well and not what is good. Long, flattering answers are the classic case. So I test length, honesty and refusals separately.`,
'What does the reward really measure?'],
['distributed-training','Hard',LLM,'mle aie','Distributed training, CUDA, PyTorch, Deep learning','Training is too big for one GPU',
`Your model no longer fits on one GPU, or training would take a year. What are your options, and what slows you down?`,
['Asked first: is memory or time the problem?','Explained data, tensor and pipeline parallelism','Knew FSDP or ZeRO and what is spread out','Named cheaper steps such as mixed precision and checkpointing','Looked at communication and waiting for data'],
`Which problem is it?

If it fits but is slow: data parallel. Every GPU has a full copy, takes different examples, and they average gradients.

If it doesn't fit, cheap steps first: mixed precision, gradient checkpointing (recompute instead of store), and smaller batches with gradient accumulation. Then FSDP or ZeRO, which spreads weights, gradients and optimiser state over the GPUs. For very large models, tensor parallelism splits each layer inside a machine with fast links, and pipeline parallelism puts different layers on different machines.

What slows it down is often waiting: for other GPUs, for the network, or for data. I look at GPU utilisation and a profiler trace. If the GPU sits idle between steps, I suspect the data loader before the CUDA code.

With hundreds of GPUs, expect some to fail during a long run. So save checkpoints often, and test that you can start again from one.`,
'Is the problem memory or time?'],
['gpu-memory','Medium',LLM,'mle aie','CUDA, Inference optimization, Transformers, C++','Why is the GPU out of memory?',
`You serve a 70-billion-parameter model. It loads, then crashes with "out of memory" when many people use it. Do the maths, and fix it.`,
['Worked out the memory for the weights','Explained that the KV cache grows with users and length','Gave options with their price','Set limits so it cannot crash','Knew where to look: profiler, memory summary'],
`Weights: 70 billion parameters at 2 bytes is 140 GB, so at least two 80 GB GPUs. At 4-bit, about 35 GB.

It loads, so the weights are not the problem. What grows is the KV cache. For every token of each open conversation, the model keeps keys and values in all layers. With 80 layers and 8 key-value heads of size 128, that is 2 x 80 x 8 x 128 x 2 bytes, about 0.33 MB per token. One chat of 8,000 tokens needs about 2.6 GB. Twenty of those need 52 GB.

Options:

- Limit how many run at once and how long they may be, and let the rest wait
- Use a server such as vLLM, which stores the cache in pages and can share common beginnings
- Use 8-bit weights, or 8-bit cache, and check quality afterwards
- Add GPUs

The memory manager and the fast kernels underneath are C++ and CUDA, but I rarely need to touch them. I would do the first step today, because a queue is better than a crash. The rest follows from measuring.`,
'What grows with each user?'],

/* ---------------- Evals and metrics ---------------- */
['swap-the-model','Medium',EVAL,'aie mle aipm fde','Evals, Testing, CI/CD, Prompt engineering','Swap the model without breaking things',
`Your provider is retiring the model you use. You have six weeks to move to a new one. How do you do it safely?`,
['Had, or built, a test set from real use','Compared old and new on the same cases','Expected prompts and formats to need changes','Rolled out in steps with a way back','Looked at cost and speed too'],
`Week 1: the test set. About 200 real requests across all features, with the hard ones and past bugs. If we have none, building it is the most valuable part of this move.

Week 2: run old and new side by side. Code checks what it can, such as valid JSON and correct numbers. A model judge compares the rest, and people check a sample of the judge.

Weeks 3 and 4: fix the prompts. A prompt tuned for one model carries its habits. The new one may follow instructions more literally, so old tricks can hurt. I change one thing at a time.

Week 5: 5% of traffic, then 25%, then all, with a switch to go back. I watch errors, thumbs down, answer length, speed and cost, because the new model may use more tokens.

Then I keep the tests in CI, and the model name in one setting. The next move should take days.`,
'What would you compare it against?',AIE],
['no-right-answer','Medium',EVAL,'aie mle aipm ana cons','Evals, LLMs, Metrics, Statistics','Test something that has no single right answer',
`How would you evaluate an AI feature that writes summaries, where many answers can be good?`,
['Turned "good" into separate yes or no questions','Checked facts against the source','Compared pairs instead of giving marks out of 10','Measured how much people agree with each other','Tied it to what users do'],
`I split "good" into questions that can be answered. For a meeting summary:

- Is every statement in the transcript? This is the one that matters most
- Are all decisions and owners there?
- Is it short enough?
- Could someone who missed the meeting use it?

For each, two people rate the same 50 summaries. If they agree on only 6 in 10, the question is unclear, and no model can judge it either. I rewrite it until they mostly agree.

Then a model judge does it at scale, checked against those people. To compare two versions, I ask "A or B?" in random order. People are usually more consistent at that than at marks from 1 to 10.

After launch, I watch what users do: do they edit it, share it, or open the recording anyway? If the scores rise and the edits do too, my questions are wrong.`,
'Would two experts agree?',AIE],
['worth-the-compute','Medium',EVAL,'aipm mle cons','Metrics, Inference optimization, Pricing, Dashboards','Is this AI project worth its compute?',
`How would you measure whether an LLM project is efficient, and whether the model is good enough?`,
['Kept efficiency and quality apart, then joined them','Used cost per successful task','Named speed measures users notice','Named GPU measures if you host it','Compared with a simpler option'],
`Two questions. Is it good, and what does good cost?

Quality: the share of real tasks done correctly, on a fixed test set and in a weekly sample of live use.

Efficiency, seen from the outside: cost per successful task. Not per call, because an agent may call ten times, and failed tries cost money too. For users: time to the first word, and time to a finished answer for the slowest 5%.

Seen from the inside, if we host it: tokens per second per GPU at the speed we promise, and how busy the GPUs are over the day. If they are busy 30% of the time, we pay for a lot of nothing.

I'd plot quality against cost for three or four setups. Often a smaller model with a better prompt sits close to the top at a fraction of the price. The best choice is the cheapest one above the quality line we agreed on.`,
'Cost per what?',[['NVIDIA',ACED_PM]]],

/* ---------------- Agents and tools ---------------- */
['agent-or-workflow','Medium',AGENT,'aie fde aipm cons mle ana','Agents, Tool use, System design','Do we need an agent here?',
`A client asks for "an agent" that handles incoming supplier emails. Would you build an agent? How do you decide?`,
['Asked whether the steps are known in advance','Preferred the simplest thing that works','Gave the price of an agent: slower, costlier, harder to test','Found a mix: fixed steps with one flexible part','Set limits on steps and actions'],
`If I can draw the steps, I build the steps. An agent is for work where the next step depends on what you just found.

Supplier emails: say most are invoices, delivery changes or questions. So: sort the email, pull out the fields, check them against the order system, then act or pass it to a person. Code controls the flow, and the model does two jobs inside it, sorting and extracting. It is cheap, fast and easy to test.

For the rest, such as "we can only send half, and the price changed", a small agent may help. It can look up the order, the contract and past emails, and suggest a reply. A person sends it.

Limits for that part: read-only tools, at most eight steps, and a log of what it looked at.

I would tell the client the truth: "You need an outcome, and only a small part of it needs an agent."`,
'Could you draw the steps on paper?'],
['mcp-server','Medium',AGENT,'aie fde','MCP, Tool use, APIs, Security, TypeScript','Give an AI access to your product',
`Your company wants AI assistants to work with its product. Design an MCP server for it. What do you expose, and how do you keep it safe?`,
['Explained MCP in one sentence','Built tools around tasks, not one per API endpoint','Wrote clear names, descriptions and errors','Used the rights of the signed-in user, and split read from write','Tested with real requests to an assistant'],
`MCP is an open standard that lets an AI app discover and use tools from a server, so you build the connection once and not for each assistant.

I wouldn't copy all 80 endpoints. A model chooses badly from a long list. I start with the five things people want: find an order, show its status, list late orders, draft a refund, add a note.

Each tool gets a clear name, a description with an example, and few inputs. Results are short, because they fill the context. Errors say what to do: "No order 123. Try search_orders with the customer's email."

Safety: people sign in with OAuth, and the server acts with their rights, never with an admin key. Reading and changing are separate, and refunds stay a draft until someone confirms. Text from customers comes back marked as data.

I'd write it in TypeScript or Python with the official SDK, and test with 30 real requests to see which tool gets picked.`,
'Which five tasks matter most?'],
['third-party-agent','Hard',AGENT,'aie fde cons','Integrations, Agents, APIs, Enterprise, Observability','An agent on top of someone else\'s systems',
`Design an AI system that works with a customer's own order system and help desk. Their APIs are slow, and sometimes down.`,
['Put a layer between the agent and their APIs','Planned for slow, failing and repeated calls','Made changes safe to retry','Said what the user sees when a system is down','Logged every call, and tested with a fake version'],
`Between the agent and their systems I put a thin service of our own. The agent sees clean tools such as get_order. The service deals with their odd formats, logins and limits.

For slow and broken calls:

- A timeout on each call, and a retry with growing waits for reads
- For changes, a unique key per action, so that a retry can't refund twice
- After several failures, stop calling for a minute, to let their system recover
- Cache what rarely changes, such as product names, and never the refund status

If orders are down, the agent says so: "I can't see your order right now. I'll open a ticket and we'll write to you." It must not guess.

Every call is logged with time, result and conversation. So when they say "your bot is slow", we can show where the time went. I would also build a fake copy of their system that fails on purpose, and run our tests against it.`,
'What happens if the refund call times out?',[['Sierra',ACED]]],

['framework-or-own-code','Easy',AGENT,'aie fde','LangChain, LlamaIndex, Agents, Python','Use a framework, or write it yourself?',
`Your team is starting an AI assistant. One colleague wants LangChain, another wants to call the model API directly. How do you decide?`,
['Asked what the app needs in the next months','Knew what the framework gives you','Knew what it costs: layers, updates, debugging','Kept your own logic apart from the framework','Suggested a small trial'],
`I look at what we need. One prompt, one search and an answer is not much code. Calling the API directly is easier to read and debug.

A framework earns its place when we need what it already has: many connectors, changing between models, or long workflows that save their state, wait for a person and continue. LangGraph, from the LangChain team, is made for that. LlamaIndex is strong at reading and indexing documents.

The price is an extra layer. When an answer is wrong, I want to see the exact text that went to the model. If that takes ten minutes to find, the framework is in the way. Versions also change quickly.

So I'd build the same small feature both ways in two days, and compare. Whatever we choose, our prompts, tools and tests stay in our own files, and only a thin part knows the framework. Then we can still change our mind.`,
'Can you see the exact prompt that was sent?'],

/* ---------------- System design ---------------- */
['multimodal-upload','Hard',DESIGN,'aie','Multimodal, Backend, AWS, React, Frontend, JavaScript','File upload for an AI chat',
`Design file upload for an AI chat app. People drop in PDFs, photos and videos of up to 2 GB and ask questions about them.`,
['Uploaded straight to storage, with resume','Processed in the background and showed progress','Decided what goes into the context and what is searched','Checked type, size and viruses','Handled deletion and cost'],
`The browser asks our API for signed links, and uploads directly to object storage such as S3 in parts. 2 GB never passes through our servers, and a broken connection continues where it stopped. In React I show progress per file, and keep the upload outside the chat component, so it goes on when the user opens another chat.

When the file has landed, an event starts a job: check the real type, scan it, then process. PDFs become text and page images, photos are made smaller, and videos become a transcript plus a few frames.

The user can type at once. The app shows "reading page 40 of 200" and answers from what is ready.

What goes to the model? Short files whole. Long ones are indexed, and only the parts that fit the question are sent.

Files belong to one user, links expire quickly, and deleting a chat deletes the file, text and index. A hash stops us from processing the same file twice.`,
'What does the user see while it works?',[['xAI',ACED]]],
['playground','Hard',DESIGN,'aie fde','Full stack, React, TypeScript, APIs, OpenAI API','Build a playground for a model',
`Design a web page where developers try prompts against a model, change settings, see the answer appear live and share the result.`,
['Streamed the answer, and handled stop and errors','Kept API keys on the server','Saved each run with all its settings','Limited use per person','Thought about sharing and private prompts'],
`Front end: React with TypeScript. A panel for the messages, a panel for settings, and the answer. The state is one object, the full request, so "show code" and "share" come nearly for free.

The browser calls our server, which checks the user, adds the key and passes the request on. The answer streams back with server-sent events, one way, simple and enough here. "Stop" closes the connection, and the server must cancel the call to the model too, or we keep paying.

Each run is stored: messages, settings, model version, answer, tokens and time. That makes compare and history possible.

Limits: requests per minute and money per day for each user, counted in Redis.

Sharing creates a copy that can't change, under a link that's hard to guess, and never includes keys. I'd warn before sharing, because people paste private text into prompts.

First version: one model, streaming, history. Compare and share come next.`,
'What happens when the user presses stop?',[['OpenAI',ACED]]],
['document-pipeline','Hard',DESIGN,'aie fde ana mle','Data pipelines, Scala, System design, Observability','Process ten million documents',
`Design a pipeline that takes in ten million documents of all kinds, and keeps an index for an AI assistant up to date.`,
['Separated steps with queues or tables between them','Made each step safe to repeat','Handled changes and deletions','Watched failures, delay and cost','Planned how to rebuild with a new model'],
`Steps: collect, read out the text, clean, chunk, embed, index. Each step stores its result, so a change in chunking doesn't mean reading ten million PDFs again.

For the first load I'd use a batch engine such as Spark (in Python or Scala), or many workers on a queue. After that, only changes: events from the source where possible, plus a nightly comparison to catch missed ones. Deletions count as changes.

Every document has an ID and a hash. The same version processed twice gives the same result, so a retry does no harm. Files that fail three times go to a separate list with the reason, and someone looks at it weekly.

I watch the age of the oldest waiting document, failures by file type, and cost per 1,000 documents.

For a new embedding model, I build a second index next to the first, test it, switch, and delete the old one. Embedding and scanned pages are the likely bottlenecks, so I plan their rate limits first.`,
'What happens when step 4 changes?',[['Databricks',ACED]]],
['inside-their-cloud','Hard',DESIGN,'fde cons aie','Solutions architecture, AWS, Azure, GCP, Security, Kubernetes','Deploy inside the customer\'s own cloud',
`A hospital group wants your document assistant, but no data may leave its own cloud account. Design the deployment.`,
['Asked which cloud, region and rules apply','Kept models, data and logs inside','Chose a hosted model in their cloud or an open one','Solved updates and support without standing access','Named who is responsible for what'],
`First the facts: which cloud, which country, which health rules, and does "no data leaves" include logs and error reports? It should.

Everything runs in their account, in a private network without public addresses: the app, the search index, the database and file storage, encrypted with their own keys.

The model: the big clouds offer hosted models that can be reached privately, through Bedrock on AWS, Foundry on Azure or Vertex AI on Google Cloud. If their rules accept that, it's the easiest. If not, an open model on GPUs in their account, with more cost and more work.

I ship container images plus Terraform. If they have Kubernetes, it goes there. If not, their managed container service.

Updates: signed images that they pull and approve. Support: no permanent access. They can open a session for us, for a limited time and with a record.

And one page on who does what: backups, patches, users, incidents. When this is missing, everyone assumes it's the other side.`,
'Do logs count as data?',FDE],
['vector-choice','Medium',DESIGN,'aipm fde cons ana mle','Vector databases, Embeddings, RAG, Pricing','Do we need a vector database?',
`The team wants to buy a vector database for a new search feature with 200,000 documents. You have to approve it. What do you ask?`,
['Asked what the current database can do','Put the size in proportion','Checked filters, updates and access rights','Compared price, work and how to leave','Asked for a test with real questions'],
`A vector database finds things by meaning: "money back" finds the refund policy. The question is whether we need a separate one.

200,000 documents may be 2 million chunks. That is a modest size, and Postgres with pgvector can often handle it. If we already run Postgres, that's no new supplier, no second copy of the data, and permissions stay in one place.

What I'd ask:

- What can't we do with what we have? "Everyone uses one" is not an answer
- How fast must it be, with how many searches at once, and with our filters switched on?
- How do we delete a document everywhere?
- What does it cost in two years, at five times the size?

Then a week's test with 100 real questions on both. I'd choose the simpler one unless the difference is clear. The search code should sit behind one small interface, so that we can change our mind.`,
'What can your current database not do?'],

/* ---------------- Production and cloud ---------------- */
['laptop-to-production','Medium',CLOUD,'aie mle fde cons','Docker, Kubernetes, CI/CD, AWS, GCP, Azure','From your laptop to production',
`You have an AI service in Python that works on your laptop. How do you bring it to production on AWS, Google Cloud or Azure? When do you need Kubernetes?`,
['Built a small, repeatable Docker image','Automated tests, build and release','Kept secrets out of the image','Used health checks, scaling and a way back','Did not choose Kubernetes by default'],
`I pack it in a Docker image: fixed versions, small base, not running as root, no secrets inside. The image that was tested is exactly the one that runs.

On each merge, CI runs the tests and evals, builds the image and releases it to staging. After a check, the same image goes to production, a few instances at a time. If the health check fails, the old version stays.

Where? For one or two services, a managed container platform is enough: Fargate on AWS, Cloud Run on Google Cloud, Container Apps on Azure. It scales, and nobody looks after a cluster.

Kubernetes pays off with many services, GPUs to share, or a customer who already runs it. Then I set requests and limits, separate checks for "alive" and "ready", and scale on waiting requests. CPU says little when the service mostly waits for a model.

Secrets come from the cloud's secret store, and errors and costs have alerts from day one.`,
'What do you need, and what can you skip?'],
['terraform','Easy',CLOUD,'aie mle fde','Terraform, AWS, CI/CD, Security','Why infrastructure as code?',
`A colleague clicks everything together in the cloud console. Why would you use Terraform instead, and what can go wrong with it?`,
['Named repeatable, reviewed and recoverable','Explained plan before apply','Handled the state file with care','Mentioned drift from manual changes','Had a sensible way to start'],
`Clicking works once. Then you need the same thing for staging, someone leaves, or it breaks at night, and nobody knows what was set.

With Terraform, the setup is text in Git. Changes are reviewed like code, a second environment is quick to create, and "terraform plan" shows what will change before "apply" does it.

What can go wrong:

- The state file. It maps the code to real resources, and can hold secrets. Keep it in shared, encrypted storage with a lock, never in Git
- Manual changes afterwards. The next plan wants to undo them. Agree that the console is for looking
- A plan that wants to destroy a database and create a new one. Read each plan, and protect such resources against deletion

To start, I wouldn't convert everything. I'd import the parts that hurt most, such as network and permissions, and write new things in Terraform.`,
'What if you had to rebuild it tomorrow?'],
['what-to-log','Medium',CLOUD,'aie mle fde aipm cons','Observability, Agents, Metrics, Dashboards','What do you log for an AI feature?',
`An AI assistant is live. What do you log and watch, and what should wake someone up at night?`,
['Traced one request through every step','Logged versions, tokens, cost and tool calls','Watched quality, not only errors','Kept private text out, or protected','Alerted on few things that need action'],
`For each request, one trace: search, model calls and tools, each with time and result. Plus model and prompt version, tokens, cost, and the IDs of the documents used. Then "why did it say that?" can be answered.

A web service is broken when it returns errors. An AI feature can return a perfect 200 with a wrong answer. So I also sample 100 answers a day, score them automatically, and let a person read some of them. Thumbs down and "talk to a person" are signals too.

Dashboard: requests, slowest 5%, errors, cost per request, quality score, handovers.

Wake someone up only if users are hurt now and a person can act: error rate over 5% for ten minutes, cost at five times the normal, or a safety filter that stopped working. Slowly falling quality is a ticket for the morning.

Prompts may hold private data, so I mask it, limit who can read it, and delete it after 30 days.`,
'How do you notice a wrong answer that caused no error?',FDE],
['outage-2am','Medium',CLOUD,'aie mle fde','Ownership, Observability, Backend, Communication','It is 2 a.m. and the service is down',
`Your phone rings at 2 a.m. The AI assistant fails for every customer. What do you do, in order?`,
['Stopped the damage before looking for the cause','Checked what changed last','Told people early, and regularly','Had a fallback for a failing model provider','Wrote a review without blame, with real follow-ups'],
`- Confirm it and see how large it is: all customers, all features, since when
- Say something. A short status message within ten minutes stops 50 people asking
- Ask what changed. A release at 1:40? Roll back now, and understand it later
- If nothing changed on our side, check what we depend on: the model provider, database, expired certificates, a used-up quota
- If the provider is down, switch to the second model, or show search results without a written answer. Less is better than nothing

If I'm stuck after 20 minutes, I call someone. That isn't weakness, it saves customers time.

The next day, a review: timeline, cause, why we didn't notice sooner, and two or three actions with a name and a date. "Be more careful" isn't an action. "The release stops by itself when errors pass 2%" is one.`,
'Fix the cause first, or stop the pain first?',FDE],
['flaky-api','Medium',CLOUD,'aie fde','APIs, Backend, Observability, Integrations','An API that times out now and then',
`About 2% of calls to a partner's API time out. There is no clear pattern. How do you track it down, and what do you do in the meantime?`,
['Collected facts: when, which calls, from where','Looked at each step: DNS, connect, waiting, reading','Checked your own side too','Protected users with timeouts and safe retries','Brought the partner evidence'],
`I log each call with start time, length, size, server and a request ID. Then I look for what the slow ones share: time of day, large answers, one of our machines, one of their addresses.

Next, where does the time go? If connecting is slow, look at the network. If connected but waiting, look at their server. If calls fail on connections that sat idle for a minute, something in between may be closing them, and we try to use them again. That's a classic.

I check ourselves too: a full connection pool looks just like a slow partner.

In the meantime: a timeout just above their normal slowest time, one retry with a random wait for reads, and for changes only with a unique key. After repeated failures, pause calls and show the last known data.

To the partner I send ten request IDs with exact times. "It's sometimes slow" goes nowhere, and "these ten, all on one address" can be fixed.`,
'What do the slow calls have in common?',FDE],
['microservices-or-not','Medium',CLOUD,'aie fde','Microservices, System design, Backend, Java, Go','One service or many?',
`Your AI product is one Python application. A new colleague wants to split it into microservices, some in Go or Java. What do you think?`,
['Asked which problem this solves','Named the costs: network, releases, debugging','Split along load or ownership','Said when Go or Java makes sense','Suggested a small first step'],
`I'd ask what hurts today. "It isn't modern" is not a reason. "One team blocks the other's releases", or "PDF parsing uses all the memory and chat gets slow", is.

Splitting has a price: calls that used to be instant can now fail, data is spread out, and one bug takes three logs to follow. For a team of five, a well-organised single application is usually faster.

What I would split first is work with a different load. Parsing files is slow and heavy, and chat must be quick. So parsing becomes a worker behind a queue, still in Python because the libraries are there.

Go fits a gateway that holds many open connections with little memory. Java makes sense if the company's systems and people are in Java. A second language also means a second set of tools and habits, so I'd want a measured reason.

Then see how the first split goes before planning the next.`,
'What can you not do today?'],
['many-at-once','Medium',CLOUD,'aie mle','Python, JavaScript, Go, C++, Java','Threads, async or processes?',
`Explain how you would run many things at once in Python: 500 calls to a model API, and then resizing 10,000 images. How do JavaScript, Go, Java and C++ differ?`,
['Separated waiting from computing','Used async for calls, and processes for heavy work','Explained the GIL correctly','Limited how many run at once','Compared one other language fairly'],
`Waiting and computing are two problems.

500 API calls are waiting. One thread with asyncio handles them, as long as I limit it, for example 20 at a time with a semaphore, or the API will block me. One slow normal function in there holds up everything.

10,000 images are computing. In standard Python the GIL lets only one thread run Python code at a time, so I use several processes. Threads can also work if the library releases the GIL while it computes, as many image and NumPy functions do. Newer Python versions also offer a build without the GIL, but check that your libraries support it.

- JavaScript: one main thread with an event loop, great for waiting, and workers for heavy work
- Go: goroutines are cheap and use all cores, with channels between them
- Java: real threads, and virtual threads since version 21, which make waiting cheap
- C++: threads with full control, and you must protect shared data yourself`,
'Is the program waiting, or working?'],
['stream-in-react','Medium',CLOUD,'aie','React, Frontend, JavaScript, TypeScript, Testing','Show an answer as it is written',
`A React chat page shows the model's answer word by word. It gets slow in long chats, jumps around, and sometimes shows broken formatting. Fix it.`,
['Avoided drawing the whole chat for each token','Grouped updates','Handled half-finished Markdown','Kept the scroll position when the user reads above','Cleaned the output, and handled stop and errors'],
`Every token changes the state, and the whole list draws again. So:

- Collect tokens and update about every 50 milliseconds, or once per frame
- Memoise finished messages, so that only the last one changes
- With hundreds of messages, draw only those on screen

Broken formatting comes from half a table or an open code block. I show the last block as plain text until it's complete, or use a parser made for streaming.

Jumping: scroll down only if the user is already at the bottom. If they scrolled up to read, leave them there and show a "new text" button.

Also needed: a stop button that cancels the request, a clear state when the connection drops, with what has arrived kept, and cleaned HTML, because model output can contain a script. For screen readers I announce the finished answer, not each word.

I test with a fake stream that sends odd pieces and breaks off halfway.`,
'How often does the page redraw?'],
['security-review','Hard',CLOUD,'aie mle fde cons ana','Security, Guardrails, Enterprise, LLMs','A security review of your AI app',
`A bank's security team asks how your AI application is protected. What do you show them?`,
['Covered normal web security first','Explained prompt injection, and that no filter stops all of it','Limited what the model can reach and do','Knew where data goes, and for how long','Had logs, tests and a plan for incidents'],
`I start with what they expect of any app: single sign-on, roles, encryption, secrets in a vault, patched libraries, logs.

Then what is special about AI:

- Prompt injection. A document can contain instructions. No filter catches all of it, so I assume the model can be fooled and limit the damage: few tools, the user's own rights, and confirmation before anything is sent or changed
- Leaks through search. Access rights are applied in the search itself, so the model never sees a file the user can't open
- Output. It's treated like user input: cleaned before display, never run as code, and no images loaded from unknown addresses, which can carry data out
- The provider. Which region, how long data is kept, and a contract that settles whether they may train on it

I bring the results of our attack tests, including what we haven't solved. Security people trust a list with open points more than one without.`,
'What is the worst a fooled model could do?'],
['weekly-model-release','Medium',CLOUD,'mle aie ana cons','MLOps, CI/CD, Docker, Testing, AWS, Azure','Release a new model safely',
`Your team retrains a model every week. Design how a new version gets into production, without anyone copying files by hand.`,
['Versioned data, code and model together','Set automatic checks against the live model','Used shadow or canary release','Could go back in minutes','Kept a person for risky changes'],
`A schedule or new data starts the pipeline: check the data, train, evaluate, register, release. SageMaker on AWS, Azure Machine Learning and Vertex AI on Google Cloud offer this, and so do open tools.

The gates matter more than the tool:

- Data: enough rows, no strange jumps, no empty columns. Bad data stops here
- Quality: better than, or equal to, the live model on the same recent test set, and not worse for any important group
- Service: fast enough, and the Docker image starts and answers a sample request

Then shadow mode for a day: the new model gets real requests, but its answers are only logged. Next 5% of the traffic, then all. If errors or scores leave the normal range, it goes back by itself.

The registry shows which version is live, on which data and code it was trained, and who approved it. If the model decides about loans or health, a person signs before release.`,
'What would stop a bad model on its own?'],
['cost-latency','Medium',CLOUD,'aie mle fde aipm cons','Inference optimization, Pricing, LLMs, Claude API','Half the cost, twice the speed',
`Your AI feature costs too much and answers too slowly. Where do you look first?`,
['Measured where time and tokens go','Used caching and shorter prompts','Sent easy requests to a smaller model','Ran steps in parallel, or removed them','Checked quality after each change'],
`I open ten slow requests and see where the time goes. Often it isn't the model: a search that takes two seconds, or three calls one after another that could run together.

Then the options:

- Fewer calls. A step that rephrases the question may bring nothing. Test without it
- Shorter output. Writing is the slow and expensive part, so ask for less
- Prompt caching. Keep the long, fixed part at the start. OpenAI, Anthropic and Google all charge much less for a repeated beginning
- A smaller model for easy requests, with a simple rule for who goes where
- Streaming. It isn't faster, but the first words come sooner, and that's what people feel
- Work that can wait goes in a batch, usually at a lower price

After every step I run the test set again. I report cost per solved request, because a cheap answer that makes people ask twice is not cheap.`,
'Where do the seconds go?',[['OpenAI',ACED_FDE]]],
['ai-written-code','Medium',CLOUD,'aie mle fde','Testing, CI/CD, Python, Ownership','AI wrote the code. Who is responsible?',
`Your team writes much of its code with AI tools. How do you keep quality high?`,
['Said that whoever merges it owns it','Kept changes small and understood','Used tests that check behaviour','Named typical mistakes of generated code','Let AI help with review, but not decide alone'],
`Whoever merges it owns it. If I can't explain a line, it doesn't go in.

The risk is volume. An assistant writes 800 lines in minutes, and nobody reads 800 lines well. So small changes, one purpose each, with a description of why.

I write the tests, or at least the list of cases, before I ask for the code. If the same tool writes both, a wrong idea can pass its own test.

What I look for: made-up library functions, errors that are caught and hidden, missing limits, a second copy of something we already have, and new packages nobody asked for.

CI does the boring checks: types, linting, tests, known holes in packages, secrets. An AI reviewer is a good extra pair of eyes, but a person still approves.

We also keep a short file in the repository with our conventions, so the assistant starts closer to what we want.`,
'Could you explain each line you merge?'],
['java-customer','Medium',CLOUD,'fde aie','Java, Integrations, Enterprise, C++, JavaScript, Full stack, Microservices','The customer runs on Java',
`You built an AI service in Python. The customer's systems are in Java, with an older part in C++, and a JavaScript front end. How do you connect them without rewriting everything?`,
['Kept a clear border between the systems','Wrote down the contract, and generated clients from it','Handled time limits, versions and errors','Respected how the customer releases software','Tested both sides against the same examples'],
`I'd keep the Python service separate, and talk over HTTP with a written contract. FastAPI produces an OpenAPI file, and from that they can generate a Java client and types for the front end. Nobody types field names by hand.

The Java side calls us with a time limit, and has a plan for when we're down, because their order system must not stop with our assistant. For long work we return a job ID at once, and send a message when it's done, through the queue they already use.

I leave the C++ part alone. If I need its data, I ask for an export or a small wrapper that its owners maintain.

Changes only add fields. Anything that breaks gets a new version, and the old one stays until they've moved.

Both teams test against the same example requests in the contract. And I ask early how they release: if it's once a quarter, I plan everything that touches their side first.`,
'Where is the border between your code and theirs?'],
['messy-exports','Medium',CLIENT,'fde mle','Data modeling, Scala, Data pipelines, SQL, Distributed training','Messy data from a new customer',
`On day one, a customer gives you 200 GB of exports: CSV files with different columns, two date formats and duplicate customers. The assistant has to use this next week. What do you do?`,
['Looked at the data before planning','Kept the originals untouched','Wrote rules, and counted what each one changes','Asked the customer to confirm odd cases','Chose tools that fit 200 GB'],
`An hour of looking first: columns per file, row counts, gaps, and samples from the start, middle and end.

I keep the originals as they are, and write cleaning as code, so I can run it again when they send new files. They will.

200 GB doesn't need a cluster. DuckDB or Polars on one large machine can handle it. If they already use Spark, in Python or Scala, I use that, because they'll have to run it after I leave.

Dates: 03/04 can be March or April. In each file I look for a first or second number above 12, which shows the format, and ask when it stays unclear. Guessing here gives quiet errors.

Duplicates: match on tax number or email first, then on similar names, and let the customer check 50 pairs.

At the end I give them one page: rows in, rows out, what was dropped and why. They often find a mistake in it, and that's the point.`,
'What must the customer confirm?',FDE]
];
