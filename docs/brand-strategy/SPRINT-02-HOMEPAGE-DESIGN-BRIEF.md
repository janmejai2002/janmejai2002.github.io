# janmejai.in — Homepage Design Brief

**Status:** Design brief for review · Sprint 02 · 29 November 2026  
**Design target:** Premium personal brand + central hub for projects and products.  
**Implementation status:** Not authorised. No visual assets, CSS, components or production pages changed.

## 1. The design problem

Create a credible, memorable digital home for a technically capable builder who connects applied AI, research, product development and management thinking. The site must feel personal and high-signal—not like a generic AI agency template, a student résumé, or an overfilled project gallery.

A first-time visitor should understand within a few seconds:
- who the site belongs to;
- what kind of work is done here;
- what evidence they can inspect;
- which path is relevant to them.

## 2. Audience priorities

Primary homepage audience recommendation:
1. founders and operators looking for applied AI implementation or evaluation;
2. technical and business peers evaluating the quality of the work;
3. readers and learners looking for useful writing and educational resources.

Education/institution audiences remain important through the dedicated INFERENCE pathway. The homepage should not attempt to explain every audience segment in the hero.

## 3. Message hierarchy

**Name:** Janmejai Singh Minhas

**Positioning draft:** “I research, evaluate and build applied AI systems—and explain how they create practical value for people and organisations.”

**Supporting thought:** “Research what matters. Test what works. Build what helps.”

These are working copy directions. Do not publish without owner approval.

**Proof line:** Use only 2–3 verified signals (for example, selected shipped projects, open-source work, research contributions or relevant professional experience). Do not insert unverified follower counts, client outcomes, institutional endorsements or Gray Swan claims.

## 4. Recommended page structure

### A. Hero
- Clear name-led headline.
- One concise positioning sentence.
- Two primary actions: Explore projects and Read writing.
- One quiet tertiary route to INFERENCE.
- Distinctive visual detail, but no generic robot/brain/gradient imagery.

### B. Selected work
Three carefully selected cards, not a wall of logos:
- one applied AI system or engineering build;
- one research/evaluation project;
- one education/product project (INFERENCE only with rights-safe, accurate description).

Each card must state status and link to inspectable evidence. Use prototype, research, open source or in development accurately.

### C. Current thinking
A small latest-writing module with dates and topics. Avoid an infinite feed or auto-playing carousel.

### D. Ecosystem pathways
Three simple destinations:
- Writing — analysis, explainers and management/AI coverage.
- Projects — systems, tools and experiments.
- INFERENCE — applied AI learning product.

### E. About / contact
Short personal context, selected credentials and a clear contact pathway. Full biography belongs on About.

### F. Footer
Consistent navigation, social links, RSS and relevant policies. Do not expose unfinished services or collect data without clear consent.

## 5. Visual direction

**Recommended direction:** editorial technology studio—quiet confidence, strong typography, disciplined spacing, tactile details and restrained colour.

Avoid:
- generic SaaS gradients and glowing AI orbs;
- stock-photo hero portraits unless a genuine, high-quality portrait is supplied and approved;
- excessive animation, scroll hijacking, parallax and auto-advancing content;
- dense KPI counters without meaningful definitions;
- decorative dashboards or fake terminal windows;
- a homepage that reads like a CV.

### Existing design system constraint

The current production site uses the wAIbi-sabi Kintsugi design system, Inter/Newsreader typography, theme tokens, light/dark modes and detailed motion/performance rules. The design system says new patterns should follow existing pages unless a new brand design is approved.

Therefore this brief proposes a direction, not a mandate to discard the current design. A later design review must explicitly decide whether to:
1. evolve the existing Kintsugi system into a founder-led identity while preserving useful motifs; or
2. approve a new visual system with a migration plan for existing editorial pages.

Do not mix an unapproved new homepage aesthetic with old interior pages accidentally.

## 6. Interaction and accessibility

- Mobile-first layout; no horizontal overflow at 320px.
- Tap targets at least 44px.
- Strong contrast in light and dark themes.
- Keyboard-visible focus states and semantic heading order.
- Respect reduced-motion preferences.
- No motion that blocks reading or navigation.
- No autoplay video/audio.
- Fast static-first rendering; avoid adding a client framework without a demonstrated need.
- Links should communicate destination; avoid ambiguous “click here”.

## 7. Content and trust requirements

- Every project claim must be traceable to a repository, demo, paper or other evidence.
- Label project status and role.
- Distinguish personal work from collaborative work.
- Do not imply a client relationship, institutional affiliation or endorsement without permission.
- Keep commercial offers and INFERENCE pricing/licensing out of the homepage until approvals are complete.
- Avoid claims that cannot be maintained over time.

## 8. Design deliverables for the next phase

After owner approval, create:
1. low-fidelity desktop and mobile wireframes;
2. one visual direction with type, colour, spacing and component references;
3. content map with approved copy and evidence links;
4. accessibility and responsive checklist;
5. implementation tickets with acceptance criteria.

Only then should a coding agent implement on a feature branch and open a review PR.

## 9. Review questions

- Does the proposed editorial technology-studio direction feel right?
- Should the hero lead with applied AI systems, research, or a broader builder identity?
- Should the current Kintsugi visual identity evolve or be replaced?
- Which three projects are strongest and have public evidence?
- Should services appear on the homepage now, or remain secondary until more case-study proof exists?

**This sprint is documentation-only. Production changes require a separate approval.**
