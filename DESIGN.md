# Design System: EduPulse 12
Single visual source of truth for Google Stitch and Next.js. Proposed until team approval. Read SYSTEM.md and docs/REQUIREMENTS.md for functionality.

## 1. Visual theme & atmosphere
An editorial research atlas meets a modern planning workspace: confident, precise, calm, and usable under time pressure. Daily-app balanced density 6/10 (tables and analysis up to 8); layout variance 6/10; motion 3/10 for analytical trust. Deliberate asymmetric overview, clear ruled sections and compact data tables. White space establishes relationships, not decoration. Think institutional data publication with a practical decision engine, not a generic SaaS template. The planner is the focal product interaction.

## 2. Color palette & roles
Use consistent cool zinc neutrals, with one restrained accent; no competing brand hues.
- Paper Canvas `#FAFAFA` — page background.
- Pure Surface `#FFFFFF` — chart and form surfaces.
- Charcoal Ink `#18181B` — primary text; never pure black.
- Secondary Ink `#52525B` — captions and metadata; avoid low-contrast gray on white.
- Whisper Rule `#E4E4E7` — 1px boundaries; Strong Rule `#A1A1AA` for necessary control outlines.
- Forest Signal `#276749` — singular brand accent, primary action, active navigation, focus. White text on accent; hover `#20543C`; pale selected background `#EAF3EE`. Accent saturation below 80%.
- Semantic status only (not brand accents): critical `#9F2929`, caution `#92400E`, complete `#276749`, unavailable `#52525B`. Pair color with text or icon; never color alone.
- Charts: accent for selected series; zinc gray for comparator, dash and point shapes for additional series. Diverging color only when the metric meaning warrants it; provide legend and accessible numeric table. No neon, gradient text or decorative chart colors. For choropleths use a single sequential forest scale and distinct hatched/unavailable state.

## 3. Typography rules
Geist sans for display and body; Geist Mono for tabular statistics, dense tables, units and timestamps. No Inter or serif in software UI. Font fallback: system sans/monospace for availability. Headlines weight 600–650, track -0.035em, 32–44px desktop for landing hero, 26–32px dashboard titles; use clamp(1.625rem, 3vw, 2.75rem). Section headings 18–22px weight 600. Body 15–16px, line-height 1.55; maximum prose 65ch. Labels 14px medium, metadata 12–13px only for supplemental text. KPI numbers 28–34px, tabular-nums; tables 14px, mono numeric alignment. Avoid tiny axis labels and all-caps headings; use short sentence case.

## 4. Layout principles
Desktop 1440px reference: 232px sidebar, 64px top bar, content max 1400px, gutters 32px; use CSS grid, 12 columns, 24px gaps. Sidebar groups Overview, Explore, Priorities, Learning, Planner, Methodology; active state text + 2px inset accent. Sidebar has no fake user avatar. Global overview: 2-column metric strip with asymmetric 8/4 evidence panel, no generic equal three-card feature row. Planner desktop 5/7 input/result split, results sticky only if it does not hide content. Country profile: main trends plus compact provenance rail. Use 4/8/12/16/24/32/48/64px spacing, restrained 6–10px radius, borders rather than shadow-heavy card grids. No overlapping elements or absolute-positioned content stacking. Full-height sections use min-height:100dvh, not h-screen.

Landing hero: left-aligned asymmetric editorial split, short headline (e.g. 'Find the gap. Plan the response.'). A small contextual learning-material image or original line illustration at type-height may punctuate the headline if it preserves reading order and accessibility; no overlap, stock-photo collage or decorative map posing as data. One primary CTA, 'Explore education data'; planner reachable via plain nav link. Supporting visual should be a truthful product preview, not invented KPI claims. No scroll arrows, filler copy or fake testimonials.

Responsive: at <768px collapse all multi-column content to one column in semantic order, sidebar becomes a keyboard-accessible menu, form precedes results; mobile 390px and 320px checks. No page-level horizontal overflow. Tables use stacked rows or explicitly labelled contained scroll region only where unavoidable. Interactive targets >=44px. Body >=14px, 16px form text. Inline hero image moves beneath headline on mobile. Use clamp for heading scale and gaps. Charts keep labels readable or switch to compact list; no clipped tooltips.

## 5. Component styling & behavior
- Buttons: forest fill, white type, 8px radius, 44px min height, outline or text secondary; hover darker, active translateY(1px), focus visible 2px forest ring with 2px offset, disabled clearly distinct. No glow/custom cursor.
- Cards: only when grouping evidence or form sections; 8–10px radius, 1px rule, no ornamental shadows. Dense rows use rules and whitespace. KPIs have value, unit, year and scope; no fabricated change arrows.
- Form: label above, unit next to field, helper text then inline error. Valid numeric limits, keyboard access, no floating labels. Show budget and stock constraints explicitly; do not hide assumptions. Selection chips use text plus state.
- Tables: sticky header where practical, aligned numeric columns, sortable header buttons with direction, clear row link, missing `—` with accessible 'not available'; not 0. Show years and coverage. Separate provisional assessments.
- Charts: concise question-oriented title, labelled units/axes, year and source caption, baseline if meaningful; no 3D, unnecessary gauges or dual axes. Tooltip does not replace readable labels. Observed and estimated series distinct; no trend interpolation over missing years without disclosure.
- Loading: dimension-matched skeletons with subtle shimmer only while pending. Empty: explicit cause and useful next action (clear filters, select year); error: inline message and retry or correction. Do not fake async activity for static data.
- Navigation: clear current page, skip link, keyboard focus, Escape closes menu; avoid disabled unexplained routes.
- Planner results: compare scenarios at same budget or same reach (explicit); show costs, supplied learners, unmet demand, reused books, remaining budget and purchases avoided at equal reach. No emissions claim without evidence.

## 6. Motion & interaction
Restrained CSS transitions 120–200ms; when useful use spring stiffness 100 damping 20 for menus/panels. Animate transform/opacity only; no width/height/top/left layout animations. Subtle stagger 30–50ms for first reveal only, no delays on data-critical views. Perpetual micro-loop allowed only for active loading skeleton or genuinely pending state; never pulse static KPIs or distract from research. Stop animation when resolved; respect prefers-reduced-motion, disable shimmer and motion when requested. Avoid CPU-heavy client animation and noise filters; no autoplay.

## 7. Anti-patterns — never do
No emojis, Inter, generic serif dashboard typography, pure black, neon/purple glow, gradients on headings, oversaturated accents, excessive shadows, glassmorphism, overlapping content, centered hero, three equal feature cards, meaningless round-number claims, invented country values, fake customers, generic placeholder people/brands, AI marketing clichés, filler 'scroll to explore', bouncing chevrons, custom cursors, broken remote images, or unlabeled chart axes. Never treat missing data as zero or model residuals as measured waste. Never design a feature outside scope. Prefer local original SVG or licensed imagery; no random remote placeholders in release.
