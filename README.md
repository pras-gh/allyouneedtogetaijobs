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
- **Learn:** curated free resources by topic, with search and a format / topic filter
- **Build:** portfolio projects from starter to advanced, each listing what it proves
- **Apply:** job boards (global + India), resume and portfolio checklists, outreach templates with one-click copy
- **Interview:** typical rounds per role and a randomised question drill with answers
- **Tracker:** application tracker with a funnel view and CSV export (stored in your browser only)
- **Go Pro ($9/month or $29 lifetime, ₹399 / ₹1,499 in India):** a weekly job feed with a "why you fit" score, a resume review, scored mock interviews, proof-of-work rubrics with a shareable badge, and a private community. Free users get a taste of each feature.

## Turning on payments

Everything Pro is configured in the `CONFIG` block at the top of the script in `index.html`:

1. Create two products (monthly and lifetime) in Lemon Squeezy (or Gumroad, or Razorpay payment pages for India) and paste the checkout links into `CONFIG.checkout`. Until you do, the buy buttons send people to the waitlist.
2. Licenses: with Lemon Squeezy, turn on license keys for both products. The site checks keys against Lemon Squeezy's public license API. For other providers, put keys you issue into `CONFIG.manualKeys`.
3. Waitlist: create a free Formspree or Tally form and paste its endpoint into `CONFIG.waitlistEndpoint`.
4. Community: paste your Discord, WhatsApp or Slack invite into `CONFIG.communityUrl`. Only Pro users see it.
5. Every week, replace the example listings in `JOBS` with real roles, each linked to the original post.

To preview everything as a Pro user, open `index.html?pro=preview`.

Pro checks run in the browser, so a determined user can get around them. That's fine for testing demand. Move the checks to a small server before the paid features grow.

## Deploy

GitHub Pages: Settings → Pages → Deploy from branch → `main` / root.

## Contribute

Add a resource, playbook, project or interview question by editing the arrays near the bottom of `index.html` (`RES`, `PB`, `PJ`, `QB`, `JOBS`) and opening a pull request. Please link to the original source.
