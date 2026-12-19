# All you need to get AI jobs

One place to pick an AI role, learn the right skills in order, study how the best AI teams build, ship proof, find openings, prepare for interviews and track applications.

Open `index.html` in a browser. It's a single self-contained page, so there's no build step.

## What's inside

- **Role picker:** AI engineer, ML engineer, AI product manager, forward-deployed / solutions engineer, AI consultant, data / AI analyst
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
- **Learn:** curated free resources by topic, with search and a format / topic filter
- **Build:** portfolio projects from starter to advanced, each listing what it proves
- **Apply:** job boards (global + India), resume and portfolio checklists, outreach templates with one-click copy
- **Interview:** typical rounds per role and a randomised question drill with answers
- **Tracker:** application tracker with a funnel view and CSV export (stored in your browser only)
- **Go Pro ($9/month or $29/year, ₹399/month or ₹1,799/year in India):** a weekly job feed with a "why you fit" score, a resume review, scored mock interviews, proof-of-work rubrics with a shareable badge, and a private community. Free users get a taste of each feature.

## Turning on payments

Everything Pro is configured in the `CONFIG` block at the top of the script in `index.html`:

1. Create two subscription products (monthly and yearly) in Lemon Squeezy (or Gumroad, or Razorpay payment pages for India) and paste the checkout links into `CONFIG.checkout`. Until you do, the buy buttons send people to the waitlist.
2. Licenses: with Lemon Squeezy, turn on license keys for both products. The site checks keys against Lemon Squeezy's public license API. For other providers, put keys you issue into `CONFIG.manualKeys`.
3. Waitlist: create a free Formspree or Tally form and paste its endpoint into `CONFIG.waitlistEndpoint`.
4. Community: paste your Discord, WhatsApp or Slack invite into `CONFIG.communityUrl`. Only Pro users see it.
5. Every week, replace the example listings in `JOBS` with real roles, each linked to the original post.

To preview everything as a Pro user, open `index.html?pro=preview`.

Pro checks run in the browser, so a determined user can get around them. That's fine for testing demand. Move the checks to a small server before the paid features grow.

## Deploy

GitHub Pages: Settings → Pages → Deploy from branch → `main` / root.

## Accounts and The Inference Club

Without any setup, progress is saved in the visitor's browser. To let people log in and sync progress across devices, and to collect members for **The Inference Club** (the invite-only group signed-in users are invited to), connect a free Supabase project:

1. Create a project at [supabase.com](https://supabase.com).
2. In the **SQL Editor**, run [`supabase/schema.sql`](supabase/schema.sql). It creates the `progress` table with row-level security, so each user can only read their own data.
3. Go to **Project Settings → API**, copy the Project URL and the `anon` public key, and paste them into `CONFIG.supabaseUrl` and `CONFIG.supabaseAnonKey` in `index.html`. The anon key is meant to be public.
4. Go to **Authentication → URL Configuration**, set **Site URL** to your live site (for example your Vercel domain), and add it under **Redirect URLs**.
5. Email magic links work out of the box. For **Google**, enable it under **Authentication → Providers** with a Google OAuth client ID and secret. If you skip that, remove `'google'` from `CONFIG.authProviders`.
6. Put your group invite link (WhatsApp, Discord or Slack) in `CONFIG.clubInviteUrl`. Signed-in users see it. To rename the club, change `CONFIG.clubName`.

To see who signed up (for example to send invites by hand), open the `club_members` view in the Supabase table editor.

When someone logs in on a new device, their saved and local progress are merged: roadmap ticks, tracker entries, project checklists and skills from both are kept.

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

### `JOBS`: a job listing (for the Pro feed)

`[title, company, location, salary, posted date, role, skills, url, sample]`. Link to the original posting, and set the last value to `false` for real listings.

```js
['AI engineer, RAG platform','Acme AI','Bengaluru · hybrid','₹35–55 LPA','2026-12-15','aie',['Python','RAG','Evals'],'https://example.com/jobs/123',false],
```
