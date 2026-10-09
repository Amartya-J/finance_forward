# Finance Forward interface system

## Direction

Keep the participant app grounded in forest green, with a fresh editorial dashboard layout. These are task interfaces: participant tools and an administrative workspace. Clarity, familiar controls, and accessibility take priority over decoration. Apply Impeccable's Operate and Polish guidance while preserving this identity.

## Color and spacing

- Forest green (`#173F35`) carries primary actions, navigation, and text emphasis.
- Pale sage (`#F3F5EE`) is the canvas; white distinguishes tools and grouped information.
- Light lime (`#DDF0B8`) marks selected controls and featured content.
- Dark green text (`#203B34`) and muted text (`#526257`) must retain sufficient contrast; avoid tiny or faint data labels.
- Use semantic color roles across native screens, following daisyUI's theme guidance. Warm apricot (`#F3C797`) is reserved for supporting emphasis.
- Use consistent spacing steps and group related fields. Avoid nested card borders and repeated equal-weight containers.

## Type and controls

Use a readable sans family with a stronger dashboard heading scale, readable body copy and tabular numeric values. The home screen separates the welcome panel from the monthly money summary, and its key amounts sit in a clear hierarchy. Native platform text conventions are appropriate for the mobile app. Touch controls have generous targets and text labels. Use one consistent icon family per surface, not arbitrary Unicode glyphs. Provide visible keyboard focus, disabled/loading/error/success feedback, and clear empty states.

## Responsive behavior

The mobile app uses a centered reading width on web and bottom navigation on phones. The admin sidebar collapses on narrow screens; data tables scroll inside their container rather than forcing page overflow. Check desktop and phone layouts with realistic text and Spanish expansion.

## Verification

Use a bounded visual pass alongside functional browser tests. Verify actual rendered screens, not only tokens or static code. Clearly identify remaining native-device and live-service testing limits.

Design reference: [Impeccable](https://github.com/pbakaus/impeccable), reviewed at commit `f2c7051853848826aac2f4646581d62a732155ad`; `impeccable` skill with `polish`, `craft-floor`, and `operate` references. Guidance was read directly after its optional context launcher could not initialize its local cache.
