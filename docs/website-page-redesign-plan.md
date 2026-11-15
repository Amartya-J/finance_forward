# Finance Forward website redesign plan

Updated: November 14, 2026

## Scope and direction

Keep the original public landing page (`/`) as it is. Redesign the public About page, the browser demo and its feature screens, and the separate admin workspace. The current landing page's plum, cream, magenta, and gold provide the shared brand language. Use its expressive typography for introductions, then simpler type and calmer surfaces for forms, numbers, and reading. Preserve the floating glass navigation recently added to the demo.

This is a design and implementation plan. Keep the demo's sample/local data boundaries, free workshops, English/Spanish support, existing permissions, and existing working flows. The Practice redesign adds new local game choices without using real money or an account. New public claims about partnerships, results, reviews, or privacy need evidence before publication.

## Reference components to adapt

| Reference | Useful part | Adaptation rule |
| --- | --- | --- |
| [Graphical UI](https://www.graphicalui.com/) | A coordinated language for colors, type, spacing, icons, effects, states, and motion | Create Finance Forward tokens once; keep the existing brand instead of applying a preset theme. |
| [Watermelon hero 22](https://ui.watermelon.sh/block/hero-22) | Editorial paper layout, restrained serif accent, compact chips | Use the composition for the About introduction only; do not change the original landing hero. |
| [Watermelon team blocks](https://ui.watermelon.sh/blocks/team) | Clear people and role layout | Use real team names and approved photos only. |
| [Watermelon FAQ blocks](https://ui.watermelon.sh/blocks/faq) | Scannable question/answer pattern | Use for demo-data, privacy, and workshop questions where answers are verified. |
| [Watermelon widget blocks](https://ui.watermelon.sh/blocks/widget) | Small dashboard summaries | Adapt the structure for budget, workshop, and admin summary cards. |
| [Watermelon contact blocks](https://ui.watermelon.sh/blocks/contact) | Plain support and contact layout | Use only when a verified contact route exists. |
| [21st component catalog](https://21st.dev/community/components) | Search, tabs, calendars, maps, progress, modals, empty states, and forms | Select focused interaction patterns; rebuild in React Native for the Expo demo. |
| [21st dashboard collection](https://21st.dev/community/components/explore/dashboard-component) | Sidebar, metrics, activity, and calendar compositions | Adapt for admin information density and participant home summaries. |
| [21st table collection](https://21st.dev/community/components/explore/table-component) | Sort, filters, pagination, and responsive table patterns | Use for admin records and ledger-like views, with readable mobile alternatives. |
| [21st stepper](https://21st.dev/%40sudharshanpanidev/components/stepper) | Explicit stages and completed-state feedback | Adapt for quizzes, practice orders, and ambassador check-in; keep financial actions clearly simulated. |
| [21st timeline collection](https://21st.dev/community/components/explore/timeline-ui-component) | Chronological entries and milestones | Adapt for bill dates, learning progress, workshop schedule, and admin activity. |

The linked [Mobbin Graphical preview](https://mobbin.com/sites/graphical-222986fd-2343-4f4d-85fa-bac234e61b9d/fbec688b-678e-4769-80ee-6a9c7aa0e7ef/preview) was inaccessible during review. The provided Collect UI link joins two URLs; its [Framer category](https://collectui.com/designs/framer-ui-design-inspiration) currently has no posts. Graphical UI was reviewed at its separate address above. Neither unavailable page is treated as an inspected design.

## Shared system before page work

1. Define reusable color, type, spacing, radius, border, shadow, focus, and motion tokens for public, demo, and admin surfaces. Preserve the original landing page styling.
2. Build a small set of shared patterns: page header, section header, action card, summary metric, filter row, searchable list, form field, confirmation panel, empty state, toast, and glass navigation. Use one icon family per surface.
3. Make every pattern work with keyboard and touch, large text, narrow screens, Spanish expansion, dark appearance, and reduced motion. Blur is decorative; give glass controls an opaque fallback where backdrop blur is unsupported.

## Page and feature plan

| Page or feature | Design components to adapt | Specific improvement |
| --- | --- | --- |
| Public About (`/about/`) | Watermelon editorial hero, team section, FAQ | Match the landing page's header and footer; explain the project in a short story; show team roles in a clean directory; place the sample-data explanation beside the demo CTA. Remove the current third visual style. |
| Demo entry and sign-in | 21st onboarding, form, and stepper patterns | Show three clear paths: explore sample data, sign in, and ambassador demo/access. Keep the requested topic visible through entry. Explain exactly where demo changes are stored. |
| Demo Home | Watermelon widget blocks; 21st dashboard cards | Put the monthly amount, next useful action, and three main activities above secondary updates. Use a single strong budget summary rather than many equal-weight cards. |
| Money: budget | 21st metric cards, editable table, filters | Make the month summary, income/expense entry, category breakdown, and history easy to scan. Keep edit controls close to each entry and show the resulting amount immediately. |
| Money: savings | 21st progress and milestone cards | Show each goal's current amount, target, and next action; make example numbers explicit and avoid implying a required savings target. |
| Money: debt | 21st comparison cards and timeline | Compare payoff approaches in plain language; show estimated sequence and assumptions before a user changes a plan. |
| Money: bills | 21st timeline and calendar patterns | Group upcoming and paid bills by date, with a clear due-date hierarchy and simple add/edit controls. |
| Learn: library | 21st search bar, list, tabs, progress | Keep the illustrated reading room, but put searchable titles and type filters before the art on small screens. Show lesson length and progress without hiding titles in the shelf. |
| Learn: reader, stories, videos, brochures | 21st reading progress, stepper, content card | Use a comfortable reading column, visible return path, source/type labels, and one next step. Keep external resources and downloads clearly identified. |
| Learn: quiz | 21st stepper, radio choice, result panel | Show question progress, selected answer, feedback, completion, and a calm retry path. Avoid decorative motion during reading or answering. |
| Practice: lemonade stand | 21st stepper, Watermelon widgets, Graphical theme states | Make the market scene and daily forecast the entry point. Let players choose recipes, price, stock, signs, and permanent upgrades; show setup cost before opening, then reveal customer demand, sales, profit, and feedback in a distinct daily report. Save progress and show the seven-day cash goal and past results. |
| Practice: investing | 21st chart, order review, portfolio card | Separate market chart, positions, buying power, and recent orders. Use a review stage before each paper order; repeat “simulated” near the action. |
| Workshops | 21st calendar, filter chips, event cards | Put city/date filters first. Each event shows date, place, free status, and RSVP state together. Make cancel and directions easy to find; show a useful no-results state. |
| Community | 21st tabs, feed cards, composer, moderation states | Strengthen the topic filter, post/reply hierarchy, report/block feedback, and story labeling. Keep safety controls close to content without making the feed feel punitive. |
| Local resources | 21st search, map/list toggle, directory cards | Search and city filters lead. List cards show category, address, phone, and directions; map remains optional and synchronized with the list. |
| More and Settings | 21st grouped list, profile, toggle, form patterns | Separate “Explore,” appearance/language, account, and privacy. Make demo versus live account state obvious. Use clear confirmation for deletion and other high-impact actions. |
| Ambassador | 21st stepper, progress card, check-in list | Put training status before event operations. Give check-in a search-first attendee list, explicit success state, and clear role/access boundaries. |
| Admin sign-in | Watermelon login blocks; 21st form patterns | Match the admin workspace identity, explain demo/live modes, and keep errors and recovery obvious. |
| Admin Overview | 21st dashboard shell, metric cards, activity timeline | Lead with workshop activity, community moderation needs, and content engagement. Label sample analytics and limits prominently. |
| Admin Content library | 21st data table, editor drawer/modal, upload state | Separate courses, videos, brochures, resources, stories, and newsletters with consistent filters. Show draft/published state and preview before save. |
| Admin Workshops | 21st calendar and table patterns | Offer calendar for scheduling plus table for operations; show city, capacity/RSVP, attendance, and edit actions together. |
| Admin People | 21st searchable table and profile detail | Make role, city, status, and relevant activity scan-friendly; keep role changes deliberate and permission-aware. |
| Admin Moderation | 21st review queue, detail panel, status badges | Prioritize flagged items, show context and reason, and make hide/restore decisions traceable. |
| Admin Notifications | 21st composer, audience selector, preview, status | Show recipients, language, content, and send state before action. Differentiate a demo preview from a live notification. |
| Admin Privacy (`/privacy`) | Watermelon FAQ and plain article layout | Use a readable document page with clear headings and verified wording. Link it consistently from admin and participant account surfaces. |

## Delivery order

1. **Foundation:** audit representative desktop and phone screens; define tokens and shared components; align About and demo entry with the landing page.
2. **Participant core:** Home, Money, Learn, and reader/quiz. Verify the existing budget and learning flows after each group.
3. **Participant extensions:** Practice, Workshops, Community, Resources, More/Settings, and Ambassador. Keep all sample/live boundaries intact.
4. **Admin:** sign-in, Overview, Content, Workshops, People, Moderation, Notifications, and Privacy.
5. **Acceptance pass:** inspect every page at phone and desktop widths; test English/Spanish, keyboard, large text, reduced motion, empty/error/loading states, sample-data labels, and complete feature flows. Compare page performance before adding motion or imagery.

Watermelon and 21st examples use React/Tailwind and often shadcn. The participant demo is Expo/React Native, so use their visual and interaction patterns as references rather than pasting their source. The admin is Next.js, where source adaptation is more direct. Keep the existing home page's HTML/CSS implementation unless a later feature requires a framework change.
