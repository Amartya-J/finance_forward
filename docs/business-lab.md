# Business Lab: The Little Lemon

The game has three phases: plan, serve, and review. It uses simulated money and fictional daily conditions.

## Module boundaries

- `apps/mobile/src/features/business/catalog.ts`: seven repeating weather/event scenarios and three recipes.
- `engine.ts`: pure state transitions, costs, customer arrivals, inventory, mixing, settlement, and saved-state restoration.
- `StandScene.tsx`: layered React Native street, illustrated stand, animated passersby, queue, weather, pitcher, and upgrades.
- `LemonadeGame.tsx`: planning controls, timer lifecycle, pause/resume, serving/refilling, upgrades, and reports.
- `features/practice/PracticeScreen.tsx`: existing AsyncStorage key shared with investing; reads older saves and persists current shifts.

## Rules

Start with $60. The opening cost is prepared cups multiplied by per-cup recipe cost, plus marketing. A cooler reduces each cup's cost by $0.12 (minimum $0.48), raises capacity from 60 to 80, and shortens refill time. A sign permanently increases the chance that passing people notice the stand. Both upgrades appear in the street scene.

Every two simulated seconds, a passerby has a seeded chance to notice the stand. Weather, daily events, marketing, and the sign change that chance. Their willingness to pay varies with their seeded budget, heat, recipe fit, and reputation. The purchase and traffic rolls are separate: more people on the street does not guarantee more sales.

At most five customers queue. Patience decreases once per simulated second; customers leave at zero. Serving removes the first customer, consumes a cup from the pitcher, and adds the advertised price to cash and daily revenue. There are six servings in a pitcher. An empty pitcher takes three seconds to refill, or two with a cooler. Prepared cups and pitcher servings are separate: mixing does not create additional ingredients.

A shift ends after 60 ticks or on the tick after the last prepared cup sells. Day revenue and opening cost are recorded in the ledger. Revenue has already entered cash and costs were already deducted, so settlement never applies them again. Unsold cups are discarded. Reputation improves with at least 12 sales and no more than three missed customers; it drops with at least eight missed customers. The target is $250 in cash over seven days, followed by free play.

Clouds and rain clear after the 30-second midpoint on their respective scenarios, increasing afternoon traffic. Hot days favor tart lemonade; family events favor sweet. Conditions are game scenarios, not a weather API.

## Persistence and lifecycle

The existing `finance-forward-practice-v1` key is retained. Older cash, recipes, upgrades, and reports remain usable. The new optional `shift` snapshot stores the clock, queue, pitcher, refill progress, costs, and revenue. Reload restores a valid shift paused; resuming continues without charging setup again. Leaving the business screen, hiding the browser tab, or backgrounding the native app pauses the shift. It does not simulate offline time.

Rendering respects reduced-motion preferences by stopping decorative walkers. The game remains playable with standard labeled buttons and keyboard controls. The scene's serve target provides an additional shortcut; the button and visible queue expose the same action. Native-device acceptance testing remains separate from browser verification.
