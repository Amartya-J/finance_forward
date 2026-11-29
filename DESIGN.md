# Finance Forward interface system

## Direction

Use a Duolingo-style participant experience with a winding lesson path, raised rounded controls, short quiz steps, and responsive navigation. Keep the existing dashboard and every tool available. These are task interfaces: participant tools and an administrative workspace. Clarity, familiar controls, and accessibility take priority over decoration. Apply Impeccable's Operate and Polish guidance while preserving this identity.

## Color and spacing

- Magenta (`#C6358D`) carries learning actions and selected navigation; plum (`#662044`) carries primary text and supporting emphasis.
- Gold (`#C9A34D`, `#EED578`) marks achievements and progress.
- The default night theme uses a deep plum canvas with magenta actions, gold achievements, and soft borders; existing theme choices remain available.
- Use the official Finance Forward logo. Keep all existing tools, content, account controls, and saved data.
- Learning progress reads existing course records. Daily XP and streak activity are stored per account on this device; course progress retains its existing synchronization. A seven-day calendar uses local dates and refreshes while the app is open. Only the earliest unfinished unit is highlighted as the next suggested step; all content remains accessible.


## Type and controls

Use a readable sans family with a stronger dashboard heading scale, readable body copy and tabular numeric values. The home screen separates the welcome panel from the monthly money summary, and its key amounts sit in a clear hierarchy. Native platform text conventions are appropriate for the mobile app. Touch controls have generous targets and text labels. Use one consistent icon family per surface, not arbitrary Unicode glyphs. Provide visible keyboard focus, disabled/loading/error/success feedback, and clear empty states.

## Responsive behavior

The participant app uses a compact floating top bar with primary links and a More dropdown. Phones use the same top bar with an expandable menu. The Learn page retains its winding lesson path and right column for XP, progress, quests, and streaks. The admin sidebar collapses on narrow screens; data tables scroll inside their container rather than forcing page overflow. Check desktop and phone layouts with realistic text and Spanish expansion.

## Verification

Use a bounded visual pass alongside functional browser tests. Verify actual rendered screens, not only tokens or static code. Clearly identify remaining native-device and live-service testing limits.

Design reference: [Impeccable](https://github.com/pbakaus/impeccable), reviewed at commit `f2c7051853848826aac2f4646581d62a732155ad`; `impeccable` skill with `polish`, `craft-floor`, and `operate` references. Guidance was read directly after its optional context launcher could not initialize its local cache.
