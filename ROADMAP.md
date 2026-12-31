# League Atlas product plan

## Start with the first eight levels

A useful matchup page answers three questions quickly. Which level changes priority? What action makes the opponent vulnerable? What does a failed trade cost in the next two waves? Keep the actual guide usable before a game. Link each assertion to a source, match cohort or testable hypothesis.

1. **Draft.** Enter an uncertain set of enemy champions. Score each comfort pick separately on worst matchup, expected lane lead, late-game performance, sample size and play familiarity. Include composition gaps such as engage, frontline, range and magic damage. Let the player choose how to weigh them. Try [DraftSense](https://github.com/twenT1xxx/draftsense) for comparison. Keep anonymous players anonymous.
2. **Lane.** Start with Garen into Darius, Pantheon into Jax and Mordekaiser into Mundo. For each level show likely spell unlocks, alternate starts, damage ranges, first three waves, recall options and a short-trade example with an exit. A Pantheon guide should explain what changes when Jax still has Counter Strike. Hand-test resets, spell shields, unstoppable effects, tenacity and recasts. Include ally and enemy support in bot plans.
3. **Match review.** For each completed game, show gold, CS and XP at 3, 5, 8, 10 and 15 minutes with median and middle 50% of comparable lanes. Label first death, shopping, level and objective events separately from inferred resets and ganks. Report the first large swing and link to a replay timestamp. A gold drop in relative terms does not establish why the player lost lane.
4. **Personal improvement.** Save champion pools, matchups and review notes locally. Show recurring errors over the last 20 comparable games. Give the player one drill and an explicit success criterion. Add opt-in account history only after the applicable approvals.
5. **Jungle and duos.** Model top plus jungle, mid plus jungle and both bot pairs. Use partial pooling for rare lineups. Compare predictions against simpler role-only estimates on later matches. Expose exact four-champion samples separately. Validate gank and proximity labels with replay clips before using them for training.
6. **Build analysis.** Compare starts, first bases, components, boots and skill orders against common threats. Condition on match time, available gold and earlier advantage. Avoid survivor bias from treating third-item win rate as evidence an item causes wins. Show a situational choice and tradeoff.
7. **Practice lab.** Extend the current simulator with explicit camp availability, clear order, level scaling, wave arrival, tower pressure, vision, HP, gold spent and travel time. Compare a reset, freeze, shove, ward or gank from the same state. Show a plausible range instead of a single invented probability. Test results against labeled games.
8. **Replay research.** Use opt-in video clips and timestamps for trades, exact wave shape, ability use, spacing and vision. Standard timeline samples alone cannot reconstruct every cast or last hit. The [replay dataset project](https://github.com/angelstreet/lol-replay-dataset) offers a useful decision-point format. A first dataset should record state, alternatives, actual action, outcome and uncertainty.
9. **Macro.** Extend review to post-lane side assignments, split versus group, objective arrival, teamfight damage and vision. Compare lead conversion at 15, 20, 25 and 30 minutes only among games still running. Report survivor counts.
10. **Patch changes.** Publish a visible changelog for affected matchups with old and new timers, damage thresholds, item costs and early clears. Flag unreviewed manual notes until they are checked.

## Data and product boundaries

[U.GG](https://u.gg/lol/champions/garen/counter) separates lane gold from game outcomes. [OP.GG](https://op.gg/lol/champions/garen/counters) connects matchup, item, rune, matchup tip and synergy views. Build on both with an explanation and a practice drill. See [Riot's policies and APIs](https://developer.riotgames.com/docs/lol), [production key guidance](https://developer.riotgames.com/docs/portal) and [CommunityDragon](https://github.com/CommunityDragon/Docs/blob/master/assets.md).

Use Account-V1 for Riot ID resolution, Match-V5 and timelines for completed games, and League and Mastery data for context. Keep credentials in a separate private worker. Store match IDs once, share a cache across lookups, honor Retry-After, queue new pages incrementally and publish aggregates only. Treat player-seeded samples as selected samples. Keep patch, region, tier definition, queue, role, timestamp and count with every metric. Suppress unsupported splits and compare matchups against champion baselines. Measure holdout error, calibration and coverage.

Live Client data belongs on the player's machine. Keep the viewer informational and read-only. Avoid hidden-player identification, enemy cooldown tracking, private MMR estimates and real-time prescriptive play calls. Ask Riot to review new integrations before release. Keep game actions under player control.

## Numeric audit, December 30, 2026

| Area | Files in the public implementation | Checks or gaps |
|---|---|---|
| Assets and stats | site/dist/roster.js, opponents.js, champs.js, abilities.webp | Roster matched Data Dragon 16.24.1. Keep the five-icon strips and champion order together. Check new releases and same-version source edits daily. |
| Timers and damage | trade-data.js, trade.js, atlas.js | Verify charges versus recasts for Gangplank E, Rumble E and Teemo R, Singed Q toggle and Tahm Kench R. Review growth, haste, target cooldowns, Pantheon Q refunds and form-specific formulas separately. |
| Effect tags and text | effects.js, extras.js, enemy.js, plans.js, scout.js | Human labels and likely starts can outlive patches. Review against tooltips and practice footage. |
| Builds and rates | builds.js, rates.js, data.js, partners.js, model.js | Patch-specific observations. Recompute per cohort. Do not infer exact 2v2 results by combining two role rates. |
| Economy | site/early.json, site/dist/sim.js, sim-ui.js, sim-compare.js | Wiki level-one camp totals, jungle XP, siege and duo assumptions. Upgrade modifiers, quest bonuses, treats, catch-up XP, timing, HP cost, passive income, wards, recalls and combat remain approximate. See [26.1 notes](https://www.leagueoflegends.com/en-us/news/game-updates/patch-26-1-notes/) and [camp reference](https://wiki.leagueoflegends.com/en-us/Blue_Sentinel). |
| Sample policy | collector.py, lanes.py, timeline.js, analysis.js, draft.js, model/research | Distinguish minimum games, lead cutoffs, confidence intervals, training splits and model parameters from game mechanics. |
| Display pins | index.html, app.js, atlas.js, analysis.js, scout.js, draft.js | Centralize version, tier and scope before changing snapshots. Data Dragon can lag release notes. |

The scheduled check alerts on drift. It does not update published values. Verify patch notes and fixes, regenerate data and sprites, compare every changed field, replay test cases, and update the hash only after review.
