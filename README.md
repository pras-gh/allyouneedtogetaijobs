# All you need to get AI jobs

One place to pick an AI role, learn the right skills in order, study how the best AI teams build, ship proof, find openings, prepare for interviews and track applications.

Open `index.html` in a browser. It's a single self-contained page, so there's no build step.

## What's inside

- **Role first:** visitors tap the job they want (AI engineer, ML engineer, AI product manager, forward-deployed / solutions engineer, AI consultant, data / AI analyst). Home then takes them to their own page: next step, progress, and one tap to learn, build, practise or apply. Playbooks, Learn and Build show only what's picked for that role, with **Show all** next to it. The role can be changed from the header on any page and is remembered on the next visit. The logo and the **Home** tab always open the welcome page
- **Intro video:** a 34-second tour that opens once for someone new, with a **Skip intro** button. It starts silent, because browsers block sound until a tap, and the main points are written on screen. **Watch the intro** on Home plays it again. It doesn't open for people who follow a link to a section, are logged in, or already have progress. The videos are `intro/intro-wide.mp4` and `intro/intro-phone.mp4`; replace those files to change it. Voice: Piper TTS / LibriTTS (CC BY 4.0)
- **Roadmap:** four stages per role, with checkboxes and saved progress
- **Playbooks:** learn from the builders, with primary sources and what to take away from each:
  - Anthropic's context engineering
  - OpenAI's eval-driven development
  - Cursor's AI coding agents
  - Perplexity's RAG architecture
  - Vercel's AI SDK
  - LangChain's agent orchestration
  - ElevenLabs' voice agents
  - DeepMind's AlphaEvolve
  - Stripe's AI-powered fraud detection
  - Hugging Face's open-source ecosystem
  - Microsoft's AutoGen and multi-agent systems
  - NVIDIA's inference optimization
  - Anthropic's Model Context Protocol (MCP)
  - Meta's open-weight Llama models
  - Google's Gemini long context and multimodal
- **Concept diagrams:** at the top of Learn, open to everyone without a login. One for every playbook, every role and the other ideas taught in the roadmaps (LLM basics, fine-tuning, guardrails, SQL, A/B testing and more), sorted by topic. Each is stepped through box by box with an example and a common mistake. Playbooks and roadmap steps have a **See the diagram** link, and the Roadmap has **See this job as a diagram**. Picking a role diagram also switches the site to that role
- **Learn:** curated free resources by topic, with search and a format / topic filter
- **Data analytics:** the Data / AI analyst path opens with an 8-week beginner start (Excel, SQL, Power BI or Tableau, Python, pandas, notebooks, GitHub), backed by free courses, tools and practice datasets in Learn. The links come from Abhisek Sahu's [Free Data Analytics Tools Guide](https://amsterdamdataletter.substack.com/p/877)
- **Build:** portfolio projects from starter to advanced, each listing what it proves
- **Free login for the full lists:** logged-out visitors see the first 7 roadmap steps, 7 Learn resources and 7 Build projects for their role (`CONFIG.previewItems`), then a **Log in free** card. Logging in opens everything. If accounts aren't set up, or the login service can't load, everything stays open. The check runs in the browser, so the full lists are still in the page source.
- **Apply:** job boards (global + India), resume and portfolio checklists, outreach templates with one-click copy
- **Interview practice:** problems by concept (RAG, LLM internals, evals, agents, systems coding, SQL, system design) with a solution workboard that runs Python, NumPy and SQL in the browser and has a whiteboard for design questions. Also a searchable list of questions asked in interviews, a ranking, and the rounds and question drill per role. See [Interview practice](#interview-practice)
- **Resume vs job match:** upload a resume (PDF, Word or text, read in the browser and never uploaded) and score it against any job in the feed or a pasted job description. It shows the match %, the keywords found and missing (grouped, with the ones the job stresses most marked), and fixes such as metrics, section headings, links and years. Free users see the score and the top 3 missing keywords; Pro sees everything. Every job card has a **Check my match** button.
- **Jobs for you:** with a resume uploaded, every job in the feed is ranked by match. Jobs without a description get their skills from the job title (`TITLE_HINTS`) and are marked as estimates. A "Learn these next" box lists the skills missing across your top 30 jobs. Each missing skill links to where to learn it on the site (your roadmap step, a company playbook or a free resource, set in `SKILL_LEARN`), and **Add to my plan** puts it in **My learning plan** at the top of the Roadmap, which syncs with login. Free users see their top 3 jobs and 3 gaps; Pro sees all.
- **Referral Wizards:** people working at companies put up a card saying who they'd refer, and job seekers ask them for a referral. Wizards earn karma, level up from Apprentice to Archmage, and unlock a mystery surprise with their first referral. Emails are never shown publicly.
- **Bounties (Pro only):** challenges with a prize, posted from the Admin tab. Pro members enter, you pick winners, and a bounty can have a job attached.
- **Tracker:** application tracker with a funnel view and CSV export (stored in your browser only)
- **Access control:** an Admin tab to give people Pro or beta features by email, see paying users, and run A/B tests with results. Payments switch Pro on and off automatically through a webhook.
- **Go Pro ($9/month or $29/year, ₹399/month or ₹1,799/year in India):** a daily feed of real AI jobs (India and remote) with a "why you fit" score, a resume review, scored mock interviews, proof-of-work rubrics with a shareable badge, and a private community. Free users get a taste of each feature.

## Turning on payments

Everything Pro is configured in the `CONFIG` block at the top of the script in `index.html`:

1. **Rupee plans (Razorpay):** follow [Razorpay setup](#razorpay-setup) below. **Dollar plans:** create monthly and yearly subscription products in Lemon Squeezy (or Gumroad) and paste the checkout links into `CONFIG.checkout.usd`. Until a plan is set up, its buy button sends people to the waitlist.
2. Licenses: with Lemon Squeezy, turn on license keys for both products. The site checks keys against Lemon Squeezy's public license API. For other providers, put keys you issue into `CONFIG.manualKeys`.
3. Waitlist: once accounts are connected (see below), sign-ups are saved in Supabase (`public.waitlist`) and listed in **Admin → Waitlist**, with a CSV download. If you'd rather use a Formspree or Tally form, paste its endpoint into `CONFIG.waitlistEndpoint`. If neither is set up, the waitlist form stays hidden.
4. Community: paste your Discord, WhatsApp or Slack invite into `CONFIG.communityUrl`. Only Pro users see it.

License keys only work once your Lemon Squeezy store ID is in `CONFIG.lemonSqueezyStoreId`. Keys from any other store are refused.

To preview everything as a Pro user, log in as an admin (see [Access](#access-paid-users-granted-pro-beta-testers-and-ab-tests)) and add `?pro=preview` to the address.

Pro checks run in the browser, so a determined user can get around them. That's fine for testing demand. Move the checks to a small server before the paid features grow.

### Razorpay setup

People pay in Razorpay's own window on the site. Two Supabase functions do the rest: `razorpay-checkout` starts and cancels subscriptions, and `payments-webhook` turns Pro on and off. Do everything once in Razorpay's **Test mode**, then again in **Live mode**.

1. **Plans.** In Razorpay, open **Subscriptions → Plans** and create two: ₹399 every 1 month, and ₹1,799 every 1 year. Copy both plan IDs (`plan_...`). If Subscriptions isn't enabled on your account, turn it on or ask Razorpay support.
2. **API keys.** In **Account & Settings → API Keys**, generate a key ID and secret.
3. **Functions.** From this repo, run:
   ```
   npx supabase login
   npx supabase functions deploy razorpay-checkout payments-webhook --use-api --remote=fadlmxxoqltvfmauvluj
   ```
4. **Secrets.** In Supabase, open **Edge Functions → Secrets** and add these. They belong only there, never in this repo or a chat.

   | Name | Value |
   | --- | --- |
   | `RAZORPAY_KEY_ID` | the key ID |
   | `RAZORPAY_KEY_SECRET` | the key secret |
   | `RAZORPAY_PLAN_MONTHLY` | the ₹399 plan ID |
   | `RAZORPAY_PLAN_YEARLY` | the ₹1,799 plan ID |
   | `RAZORPAY_WEBHOOK_SECRET` | a long random string you make up |

5. **Webhook.** In Razorpay's webhook settings, add `https://fadlmxxoqltvfmauvluj.supabase.co/functions/v1/payments-webhook` with the same webhook secret. Select `subscription.activated`, `subscription.charged`, `subscription.resumed`, `subscription.cancelled`, `subscription.completed`, `subscription.halted`, `subscription.paused` and `refund.processed`.
6. **Test.** With test keys, only people in `public.admins` can check out, and everyone else still gets the waitlist. Log in as an admin, switch prices to INR, buy with a [Razorpay test card](https://razorpay.com/docs/payments/subscriptions/test), and check that Pro turns on. Then try **Account → Cancel renewal**.
7. **Go live.** Replace the four Razorpay values with the live key and live plan IDs, and add the webhook again in Live mode. Checkout opens to everyone right away. Remove your own test purchase in the **Admin** tab before you buy for real.

Good to know: cancelling stops future charges and keeps Pro until the paid period ends. If a renewal fails, Pro stays on for 4 extra days while Razorpay retries. A full refund ends Pro, but it doesn't stop the subscription, so cancel that in Razorpay too. One-off payment links don't turn Pro on. Use **Admin → Give someone access** for those.

## Deploy

GitHub Pages: Settings → Pages → Deploy from branch → `main` / root.

## Accounts and The Inference Club

Without any setup, progress is saved in the visitor's browser. To let people log in and sync progress across devices, and to collect members for **The Inference Club** (the invite-only group signed-in users are invited to), connect a free Supabase project:

1. Create a project at [supabase.com](https://supabase.com).
2. In the **SQL Editor**, run [`supabase/schema.sql`](supabase/schema.sql). It creates every table the site uses, with row-level security and the Data API grants Supabase now requires. It is safe to run again after an update: it never drops a table or deletes data.
3. Go to **Project Settings → API**, copy the Project URL and the `anon` public key, and paste them into `CONFIG.supabaseUrl` and `CONFIG.supabaseAnonKey` in `index.html`. The anon key is meant to be public.
4. Go to **Authentication → URL Configuration**, set **Site URL** to your live site (for example your Vercel domain), and add it under **Redirect URLs**.
5. Email magic links work out of the box. **Continue with Google** appears on its own once you turn Google on (until then the site hides it):
   1. In the [Google Auth Platform](https://console.cloud.google.com/auth/overview), create a project, fill in the app name and support email, and choose **External** as the audience. Publish the app so anyone can sign in, not only test users.
   2. Under **Clients**, create an OAuth client of type **Web application**. Add your live site as an **Authorized JavaScript origin** and `https://<project>.supabase.co/auth/v1/callback` as an **Authorized redirect URI**.
   3. In Supabase, open **Authentication → Sign In / Providers → Google**, turn it on, paste the client ID and secret, and save. The secret belongs only there, never in this repo.
6. Put your group invite link (WhatsApp, Discord or Slack) in `CONFIG.clubInviteUrl`. Signed-in users see it. To rename the club, change `CONFIG.clubName`.

To see who signed up (for example to send invites by hand), open the `club_members` view in the Supabase table editor.

When someone logs in on a new device, their saved and local progress are merged: roadmap ticks, tracker entries, project checklists and skills from both are kept. After that, something deleted or unticked on one device is removed on the others too, the next time they sync.

If someone else logs in on the same browser, they start with their own progress. The previous person's progress, resume and code drafts are put aside in that browser and come back when they log in again.

### Profiles and onboarding

Everyone who logs in has a profile: name, photo, current status, target role, experience level, skills, GitHub, LinkedIn and college or organisation. After the first login, a two-step welcome asks for the required fields (name and status, then target role and level). Closing it is fine: it comes back on the next visit, and **Account → Finish profile** opens it any time. The full profile is at `#profile`, or **Account → My profile**.

**Turning it on.** Run the latest [`supabase/schema.sql`](supabase/schema.sql) again. It adds the `profiles` table, gives existing accounts a profile, and creates the `avatars` storage bucket. Until then onboarding stays hidden and the profile page says profiles are being set up (admins see what to run).

**How it's protected.**

- The database creates the row when someone signs up. The browser can't create or delete profiles, or change whose profile it is.
- Row-level security lets people read and update only their own row, whatever user id the browser sends.
- The email isn't copied into `profiles`. It's read from the login.
- Photos are cropped to 320px in the browser. Each person can upload only to their own folder. A photo opens for anyone who has its exact link.

The account window and the profile page also show **My learning**: roadmaps in progress with the next step, completed ones, and the learning plan. It reads the ticks on the Roadmap tab, so it works even before the `profiles` table exists.

The target role also arranges the site for that job, and onboarding starts with the role already picked on the site, if there is one. That mapping is `TARGET_ROADMAP` in `index.html`.

## Access: paid users, granted Pro, beta testers and A/B tests

Needs accounts (see above). Run the latest [`supabase/schema.sql`](supabase/schema.sql), then:

1. **Make yourself admin.** In the Supabase SQL editor, run `insert into public.admins (email) values ('you@example.com');` with the email you log in with. An **Admin** tab appears on the site for you only.
2. **Paid users get Pro automatically.** Deploy the webhook in [`supabase/functions/payments-webhook`](supabase/functions/payments-webhook/index.ts):
   ```
   supabase functions deploy payments-webhook --no-verify-jwt
   supabase secrets set LEMONSQUEEZY_SIGNING_SECRET=...
   ```
   Then add `https://<project>.supabase.co/functions/v1/payments-webhook` as a webhook in the provider:
   - In Lemon Squeezy, use the same signing secret and select the `subscription_*` and `order_refunded` events.
   - For Razorpay, follow [Razorpay setup](#razorpay-setup).

   The function checks the signature and writes the buyer's row in `entitlements`. Renewals keep Pro on. A cancellation keeps it until the paid period ends. Expiry or a refund turns it off.
   The site asks people to log in before checkout and passes their email to Lemon Squeezy, so Pro turns on for the right account. Razorpay subscriptions carry the same email in their notes.
3. **Give access by hand.** In **Admin → Give someone access**, paste emails (one or many). Choose Pro, Pro plus beta features, or only beta flags or a forced test variant, with an optional end date. It works before they sign up. The list shows who paid, who was granted access and who is testing, and lets you remove Pro or clear flags.
4. **Beta features.** Wrap anything in an element with `data-flag="name"` and only people with that flag see it. In code, use `hasFlag('name')`.
5. **A/B tests.** In **Admin → A/B tests**, start a test with a key, 2 to 4 variants and a % of signed-in users.
   - Each person is assigned by a stable hash of their account, so they always see the same variant.
   - The results table shows people per variant and how many of them clicked the Pro button, viewed pricing, clicked buy or paid.
   - `hero_cta` is already wired to the hero's Pro button. To test something else, read `variant('your_key')` in code and call `track('your_event')` when it matters.

Pro from a license key still works as before.

## Referral Wizards

The **Referrals** tab has three parts:

- **Find a wizard:** a public board of people who can refer, filtered by role and searchable by company or city. Seekers log in and send an ask with the job link, a resume or LinkedIn link and three lines on why they fit. Free accounts get 1 ask every 30 days and Pro gets 5. The database also caps everyone at 5, so the limit holds even if someone edits the page.
- **Become a wizard:** a form for people inside companies, with the blessings they get: a glowing badge, karma for each referral (`CONFIG.karmaPerReferral`, 108 by default), the referral bonus most companies pay, a fast track into the club and a mystery surprise.
- **My desk:** a wizard's asks with Refer or Pass buttons and a reply-by-email link, their karma and level, a pause switch for their card, and the status of every ask the user has sent.

**Privacy.** Wizards' emails are never shown to anyone. A seeker's email is visible only to the wizard they asked, and the form tells them so. The public board is the `referral_board` view, which shows only the card fields and a referral count.

**Turning it on.** It uses the same Supabase project as accounts. The tables are already in [`supabase/schema.sql`](supabase/schema.sql); if you ran an older copy, run the file again. Until accounts are connected, the board invites people to become the first wizard, and the wizard form posts to `CONFIG.waitlistEndpoint`.

**Setting the surprise.** `CONFIG.wizardSurprise` is the text a wizard sees after their first referral. It promises a shout-out, a year of Pro and a thank-you by default. Change it to whatever you will actually send. To see who has earned it, query `referral_requests` where `status = 'referred'` in Supabase.

**Getting told about new asks.** Wizards see a "new asks" note when they log in. To email them as asks arrive, add a Supabase **Database Webhook** on inserts into `referral_requests` that calls your email tool (Resend, Zapier or Make).

## Bounties

Everyone can read the **Bounties** tab. Only people with Pro on their account can enter, once per bounty, and they can edit their entry until the deadline. The database checks Pro and the deadline, so the rule holds even if someone edits the page.

**Turning it on.** Run the latest [`supabase/schema.sql`](supabase/schema.sql) again. It adds the `bounties` and `bounty_entries` tables. Until then the tab shows that no bounties are open.

**Running one.** In **Admin → Bounties**, add the title, prize, challenge and last day. Add a company and role only if someone is really hiring. Entries appear under the bounty with the person's link, note and email. **Pick as winner** and **Mark as hired** show on the public page right away. The site doesn't send prizes or emails, so contact winners yourself.

**Privacy.** The public page shows only the name and project link of people who won or got hired. If a role is attached, each person chooses whether you may share their entry and email with the company; the choice shows next to their entry.

A Pro license key works on one browser and isn't tied to an account. To let that person enter bounties, give their email Pro in the Admin tab.

## Interview practice

The **Interview** tab has four parts: Problems, Questions asked, Ranking, and Rounds and drill.

**Workboard.** Opening a problem loads the tool it needs from jsDelivr: [Pyodide](https://pyodide.org) for Python and NumPy, [sql.js](https://sql.js.org) for SQL, [CodeMirror](https://codemirror.net/5/) for the editor, [Excalidraw](https://excalidraw.com) for the whiteboard. Code runs in the visitor's browser and is never uploaded. Answers in progress stay on the device; which problems are solved syncs with login. Opened from a file (`file://`) the problems can't load, so use a local server such as `python3 -m http.server`.

**Who can use it.** Anyone can open 3 problems or solutions for free (`CONFIG.freePractice` in `index.html`), with or without a login, and those stay open for them. The rest need Pro. Hints, solutions and the ranking come with each problem. Like the other limits on the site, this runs in the browser.

The page doesn't show how many problems or questions there are, because the lists keep growing.

**Top questions to expect.** The yellow box at the top lists up to 5 problems for the chosen role that were reported at two or more companies. It's worked out from the company links in the problems and in `practice/reported.mjs`, so it updates when you add reports.

**Questions for every role.** Each role has at least 50 problems. Besides Python, SQL and whiteboard problems there are spoken ones: people speak or type an answer, see which keywords of our solution it has, and open a strong answer. They live in `practice/talk-people.mjs` and `practice/talk-tech.mjs`, and the row format is in `practice/problems-talk.mjs`. The check script fails if a role drops below 50, and lists skills that a tenth of a role's jobs in the feed ask for but no problem covers. Spoken and whiteboard problems give no ranking points, because nothing can check them.

**Answering by voice.** The Speak button on spoken questions, whiteboard notes and scored mock interviews uses the speech recognition built into the browser, so there is nothing to pay for or set up. It works in Chrome and Safari; browsers without it (such as Firefox) get a message instead. The browser may send the sound to its maker's service, and the page says so while it listens. The site itself never gets the audio.

**Review by keywords.** `practice/keywords.mjs` lists the important keywords for every point of every checklist, with other ways to say them. The review shows which ones an answer has and which are missing, and ticks a point when at least half are there. It compares words and not meaning, so people can change a tick. Add a line there for each new spoken or whiteboard question: the check script fails if one is missing or isn't in the solution.

**Turning on the ranking.** Run the latest [`supabase/schema.sql`](supabase/schema.sql) again. Until then the tab says the ranking opens soon, and points are kept. People appear only after they pick a public name. Answers are checked in the browser, so someone determined could fake a solve: don't give prizes based on this ranking.

**Adding a problem.** Problems live in `practice/problems-*.mjs`, and the fields are explained in [`practice/problems.mjs`](practice/problems.mjs). Write your own wording and data, and link to the report if you say a company asked it. Add its id and points to `practice_problems` in `supabase/schema.sql`, then run `node scripts/check-practice.mjs` (needs Python 3 with NumPy), which runs every solution against its tests.

**Questions asked.** Three sources:

- `practice/reported.mjs`: questions reported for a named company, each with a link. Added by hand.
- `practice/rag-round.mjs`: the RAG round, with a written solution for each question. Opening a solution uses one of the 3 free questions. Model names and prices in it were checked in December 2026 and need a look now and then.
- `questions.json`: questions from open-licensed lists on GitHub. `.github/workflows/questions.yml` runs `scripts/fetch-questions.mjs` every Monday, tags them by role and skill, and marks additions as New for two weeks. Only add a list whose license allows reuse.

## Contribute

Every resource, playbook, project and interview question lives in an array near the top of the script in `index.html`. To add one, copy the matching example below, paste it into the array, fill it in, and open a pull request. Please:

- Link to the **original source** (the company's own blog, docs or repo), not a summary of it.
- Only add things that are **free** to read or use.
- Use role ids from this list: `aie` (AI engineer), `mle` (ML engineer), `aipm` (AI product manager), `fde` (forward-deployed / solutions engineer), `cons` (AI consultant), `ana` (data / AI analyst).
- Open `index.html` in a browser and check that your entry shows up before you open the PR.

### `RES`: a learning resource

`[title, url, topic, format, roles, one-line note]`. An empty roles list `[]` means it's for every role. Reuse an existing topic if one fits. Format is one of `Course`, `Docs`, `Article`, `Video`, `Book`, `Podcast` or `Repo`.

```js
['Building effective agents','https://www.anthropic.com/engineering/building-effective-agents','Agents','Article',['aie','fde'],'Workflows vs agents, and when to use each.'],
```

### `PB`: a company playbook

One card in the Playbooks tab. `mono` is the 1 to 2 letter badge, `c` is its background colour, and `tag` is the filter it appears under.

```js
{co:'Company', topic:'What they are known for', mono:'C', c:'#e6eedb', roles:['aie','mle'], tag:'Agents',
 why:'Two sentences on why this matters for getting hired.',
 learn:['Concept one','Concept two','Concept three','Concept four'],
 links:[['Primary source title','https://company.com/blog/post'],['Docs or repo','https://github.com/company/repo']]},
```

### `CONCEPTS`: a diagram

The boxes and arrows are drawn for you. Pick a `shape`, then write one line per box: `[label, what happens, example, common mistake]`. A `|` in the label breaks the line.

| Shape | Boxes | What it looks like |
| :--- | :--- | :--- |
| `line` | 6 | One step after another |
| `loop` | 6 | Boxes 2 to 5 repeat, and box 3 leads out to box 6 |
| `cycle` | 6 | The last box leads back to the first |
| `fork` | 6 | Box 2 splits into 3 and 4, which meet again at 5 |
| `join` | 6 | Boxes 1 and 2 both lead into 3 |
| `back1`, `back2` | 7 | Box 4 goes on to 6, or through 5 back to box 2 (`back1`) or 3 (`back2`) |

`g` is the topic it's listed under (one of `CV_GROUPS`), `steps` lists the titles of the roadmap steps that link to it, `pb` is the `topic` of a playbook to link to, and `lb` puts words on arrows, counted from 0 in the order of `CV_SHAPES`.

```js
{name:'Short name', g:'Data', shape:'line', title:'Diagram title', steps:['SQL fluency'], intro:'One line on the idea.', lb:{0:'yes'}, n:[
  ['First|box','What happens here.','A concrete example.','What people get wrong.'],
  // ...one line per box
]},
```

For a layout of your own, leave out `shape` and give `nodes` and `edges` like the RAG diagram does.

### `PJ`: a portfolio project

`[title, level, roles, what you build, what it proves, stack]`. Level is `Starter`, `Intermediate` or `Advanced`.

```js
['Eval suite in CI','Intermediate',['aie','aipm'],'Add LLM tests to an app so every pull request shows a pass rate.','You ship changes with evidence.','promptfoo or DeepEval, GitHub Actions'],
```

### `QB`: an interview question

`[role, round, question, model answer]`. Use `'all'` for questions any role might get. Keep the answer to 2 to 4 sentences: the key ideas a strong candidate would say.

```js
['aie','System design','When would you use an agent instead of a fixed workflow?','When steps can\'t be predicted in advance and the task benefits from tool choice. Prefer workflows for predictable tasks: they are cheaper, faster and easier to test.'],
```

### Job feed: add a company

The job feed is not edited by hand. Every day at 06:00 IST, [`.github/workflows/jobs.yml`](.github/workflows/jobs.yml) runs [`scripts/fetch-jobs.mjs`](scripts/fetch-jobs.mjs). The script reads the public job boards that companies use for their own careers pages (Greenhouse, Lever and Ashby). It keeps roles in India or open to remote that fit one of the six roles, and commits `jobs.json`. Every listing links straight to the company's own posting.

To add a company, find its careers page and add one line to `COMPANIES` in the script:

```js
['Acme AI', 'greenhouse', 'acmeai'],   // boards.greenhouse.io/acmeai, jobs.lever.co/acmeai or jobs.ashbyhq.com/acmeai
```

The same run also reads the published **Bengaluru jobs Google Sheet** (`SHEET_URL` in the script) and adds every row whose Domain is in `SHEET_DOMAINS` (software, data & AI, cloud/DevOps/IT, enterprise apps, hardware, analytics, product). Those rows link to the sheet's Apply link. The sheet has no job descriptions, so the script reads each job's description from its blrjobs.in page (same job ids as the myjobb.ai links) for the skill chips, fit score and match keywords, and drops jobs that page says have closed. To take more domains, add the Domain name exactly as it appears in the sheet. To use a different sheet, publish it (File → Share → Publish to web) with the same columns: Company, Role, Domain, Experience, Apply, Added.

So the feed stays full without anyone adding sheet rows, the run also finds **new Bangalore IT jobs on its own**: it reads blrjobs.in's sitemap (its newest ~3,000 jobs; robots.txt allows everything except `/api/`), keeps titles that look like IT (`IT_RX` / `NOT_IT_RX` in the script), reads each job's page for its description, and adds the newest `BLR_MAX` (400). Jobs already in the sheet are skipped.

You can also run it by hand from **Actions → Refresh job feed → Run workflow**. A board that fails or has moved is skipped, and the run log says so. If a run finds far fewer jobs than before, it keeps the old file.
