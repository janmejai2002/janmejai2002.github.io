# Sprint 03 — Homepage Experience Specification

**Status:** Design recommendation for review · 29 November 2026  
**Branch:** `docs/janmejai-experience-design-sprint-03`  
**Scope:** Experience, hierarchy, content modules and responsive wireframes.  
**Not authorised:** Production implementation, public copy replacement, route changes, DNS/domain cutover, analytics changes or newsletter-provider setup.

## 1. Design objective

Turn the existing applied-AI journal into a founder-led home for applied intelligence without discarding the working publishing system or the visual equity of Kintsugi.

A first-time visitor should understand within one screen:
1. who Janmejai is;
2. what he builds and evaluates;
3. why his perspective is credible;
4. where to inspect real work.

The homepage is not a conventional resume, agency landing page, generic AI publication or a catalogue of every project. It is the front door to a coherent body of work.

## 2. Positioning hierarchy

**Primary identity:** Janmejai Singh Minhas  
**Primary role:** Builder of applied AI systems  
**Method:** Research, experimentation and evaluation  
**Outcome:** Practical value for people and organisations  
**Editorial territory:** Applied Intelligence

Working message architecture (copy is illustrative, not approved for publication):

- Eyebrow: `Applied intelligence · Research, systems and practice`
- H1 direction: `I build AI systems that stand up to real-world use.`
- Supporting statement: `I research, build and evaluate applied AI systems—and translate what works, what fails and why it matters.`
- Primary action: `Explore selected work`
- Secondary action: `Read the writing`

Do not publish these exact lines without a factual and voice review. The point is to lead with the builder identity, not an abstract slogan.

## 3. Information hierarchy

### Desktop wireframe (1440px reference)

```text
┌─────────────────────────────────────────────────────────────────────┐
│ JANMEJAI                                      Writing Projects About │
│                                               INFERENCE              │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  APPLIED INTELLIGENCE                                                │
│  I build AI systems that stand up to real-world use.                 │
│  Research, evaluation and practical translation across AI.           │
│                                                                     │
│  [ Explore selected work ]   [ Read the writing ]                    │
│                                                                     │
│  Small proof rail: Research · Systems · Evaluation · Management      │
│                                                                     │
├─────────────────────────────────────────────────────────────────────┤
│ SELECTED WORK                                                        │
│ Three evidence-backed projects; unequal cards based on proof depth.  │
│ ┌───────────────────┐ ┌───────────────────┐ ┌─────────────────────┐ │
│ │ Flagship system   │ │ Published research│ │ Business intelligence│ │
│ │ What it does      │ │ What was studied  │ │ What readers can do  │ │
│ │ Evidence / status │ │ Citation / status │ │ Scale / status       │ │
│ └───────────────────┘ └───────────────────┘ └─────────────────────┘ │
│ [ View all projects ]                                                 │
├─────────────────────────────────────────────────────────────────────┤
│ WRITING · APPLIED INTELLIGENCE                                       │
│ One strong editorial lead + latest useful pieces                    │
│ Signals | Explainers | Business & Management | Build Notes           │
│ [ Explore writing ]                                                   │
├─────────────────────────────────────────────────────────────────────┤
│ MANAGEMENT & CAREERS                                                 │
│ B-school and interview intelligence, framed as a distinct vertical   │
│ [ Explore the archive ]                                               │
├─────────────────────────────────────────────────────────────────────┤
│ INFERENCE                                                            │
│ Separate learning product. Clear description and access route.       │
│ No paid claims or checkout until rights gate is cleared.             │
├─────────────────────────────────────────────────────────────────────┤
│ ABOUT / CONTACT                                                      │
│ Short biography, selected credentials, contact pathway               │
└─────────────────────────────────────────────────────────────────────┘
```

### Mobile wireframe (390px reference)

```text
┌──────────────────────────────┐
│ JANMEJAI                 [≡] │
├──────────────────────────────┤
│ APPLIED INTELLIGENCE         │
│                              │
│ I build AI systems that      │
│ stand up to real-world use.  │
│                              │
│ Research, evaluation and     │
│ practical translation.       │
│                              │
│ [ Explore selected work ]    │
│ [ Read the writing ]         │
│                              │
│ Research · Systems · Eval.   │
├──────────────────────────────┤
│ SELECTED WORK                │
│ ┌──────────────────────────┐ │
│ │ Flagship system          │ │
│ │ Evidence-led summary     │ │
│ │ [ Explore ]              │ │
│ └──────────────────────────┘ │
│ ┌──────────────────────────┐ │
│ │ Published research      │ │
│ └──────────────────────────┘ │
│ ┌──────────────────────────┐ │
│ │ Management intelligence │ │
│ └──────────────────────────┘ │
│ [ View all projects ]        │
├──────────────────────────────┤
│ WRITING                      │
│ One featured piece           │
│ Latest useful writing        │
│ [ Explore writing ]          │
├──────────────────────────────┤
│ MANAGEMENT & CAREERS         │
│ [ Explore archive ]          │
├──────────────────────────────┤
│ INFERENCE                    │
│ [ Explore product ]          │
├──────────────────────────────┤
│ ABOUT · CONTACT              │
└──────────────────────────────┘
```

Mobile is a deliberate single-column editorial experience, not a compressed desktop grid. No horizontal carousels for core proof. Cards stack in reading order.

## 4. Section specifications

### A. Header
- Wordmark/text identity: `JANMEJAI` or full name, subject to visual exploration.
- Navigation: Writing, Projects, INFERENCE, About.
- Keep Contact as a quiet About/footer action.
- Header should be compact, legible and keyboard accessible.
- Do not introduce a separate Applied Intelligence masthead.

### B. Hero
- Founder identity and builder positioning are dominant.
- Supporting line clarifies research/evaluation and practical outcomes.
- Two clear actions only: selected work and writing.
- Avoid invented client logos, employer logos, testimonial quotes, animated dashboards or abstract AI stock imagery.
- Retain a restrained Kintsugi seam/repair motif; the gold should be a material accent, not a decorative gold-gradient theme.

### C. Selected work
- Three projects maximum in the homepage first pass.
- Each card must state the project type/status, the problem, what was built or studied, and one verifiable proof point.
- Avoid mixing prototype, research, live archive and production work as if they have the same maturity.
- Use direct links to detailed project pages or canonical evidence.
- No numeric metric without a source, date and definition.

### D. Writing
- Label the editorial umbrella `Applied Intelligence`; navigation label remains `Writing`.
- Feature one genuinely strong piece, then show a compact latest/recommended list.
- Categories should be browseable without six separate brand identities.
- Do not make the homepage depend on an automated article feed alone; editorial curation should be possible.

### E. Management & Careers
- Keep B-school/news value discoverable without elevating it above the primary applied-AI positioning.
- Retain current `/news/*` routes and archive URLs.
- Present this as a focused vertical within Writing.

### F. INFERENCE
- Separate product card with its own identity and explanation.
- Do not use paid CTA, pricing, checkout or commercial language until co-author/IP and source-licence clearance is documented.
- Existing product routes remain unchanged.

### G. About/contact
- Concise founder biography, selected education/research context, and clear contact route.
- Detailed chronology belongs on About, not in the hero.
- Employment and client-specific claims require permission and exact scope.

## 5. Visual direction: Kintsugi, evolved

Preserve:
- semantic tokens in `site/src/styles/global.css`;
- Inter for headings/interface and Newsreader for prose/questions;
- light-first and dark-theme parity;
- gold as the single repair/seam material;
- responsive breakpoints, 44px touch targets and 320px no-horizontal-scroll rule;
- reduced-motion states and on-demand rendering.

Evolve:
- make the founder's name and work the main visual subject;
- use the Kintsugi plate/seam as a restrained framing device, not the whole homepage narrative;
- reduce crew-character presence outside existing article/archive contexts (existing design system limits to one character per screenful outside the homepage hero);
- use project-specific diagrams/screenshots only when they are genuine and cleared for publication;
- use more editorial whitespace and evidence labels.

Do not introduce:
- generic purple/blue AI gradients, glowing orbs, fake terminal panels;
- new fonts, colour values or motion systems;
- decorative animation that competes with the content;
- unlicensed third-party logos or confidential product screenshots.

## 6. Content requirements before implementation

- Final hero copy approved.
- Three projects selected and each claim/evidence audited.
- About biography reconciled with current CV and permission boundaries.
- One featured article selected from currently published content.
- Newsletter provider and consent/privacy requirements decided before any subscription form appears.
- INFERENCE copy checked against rights gate.

## 7. Accessibility and responsive acceptance

- Semantic landmarks and exactly one descriptive H1.
- Visible focus indicators; all navigation and actions keyboard operable.
- Text contrast meets WCAG 2.2 AA.
- Minimum 44px touch targets.
- No horizontal page scroll at 320px.
- Test 320, 390, 768, 1024 and 1440px widths.
- Test light/dark themes and OS-preference/theme-toggle combinations.
- Respect `prefers-reduced-motion`.
- No essential content hidden behind hover, animation or client-side JS.
- Performance budget: no new heavy client runtime; lazy-load below-fold media; avoid layout shift.

## 8. Non-goals and guardrails

- No domain cutover or canonical URL change in this sprint.
- No route rename, redirect, sitemap, robots or RSS changes.
- No changes to Notion/Sheets publishing schemas or scheduled workflows.
- No public rebrand until final copy and design are approved.
- No invented metrics, affiliations, testimonials or case-study outcomes.

## 9. Decision checklist

- [ ] Hero hierarchy communicates builder identity in five seconds.
- [ ] Selected projects have evidence and maturity labels.
- [ ] Writing and Management & Careers are clearly related.
- [ ] INFERENCE remains separate and rights-gated.
- [ ] Kintsugi is recognisable but no longer overwhelms founder identity.
- [ ] Mobile hierarchy is intentional and usable.
- [ ] Existing publishing system and all routes remain untouched.
