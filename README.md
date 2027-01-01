# League Atlas

[Public guide](https://rzhan11.github.io/league-atlas/) · [Builds](https://github.com/rzhan11/league-atlas/actions)

This branch ports the application, tests and source policy to Blood 0.0.28. Blood generates the markup and native selectors. The Pages workflow packages the pinned Basecoat 1.5.2 browser component for keyboard search and Alpine 3.14.9 with Persist for declarative pool controls. All first-party code stays in Blood. No Riot credentials are shipped. Use Clang 19 and [Blood](https://github.com/anomalyco/blood/releases/tag/v0.0.28).

## Build and check

From the repository root run the following in Bash.

    set -eo pipefail
    git ls-files -s -z | (cd guard && blood run)
    for package in guard web lab research pipeline viewer; do
      (cd "$package" && blood check && blood test)
    done
    (cd web && blood run)
    (cd lab && blood run) > public/lab.html
    cp site/dist/{abilities.webp,shard*.png,riot.txt} public/
    cp site/dist/portraits.png public/

Open public/index.html to use native selects. For live search and saved pools, run both verified packaging steps from the Pages workflow and serve public/ over HTTP. Type to filter, use Up or Down to move, Enter to commit, and Escape to cancel. CI rejects unrecognized tracked paths, executable files, symlinks, nested code, other language extensions and script markup in generated HTML. Keep workflow and policy changes under review. Select the Blood-only job as a required status check on main before merging.

## Coverage and limitations

- Web covers every role, role-specific setups, both sides of bot lane, ability icons and effects, top guide notes, counters and levels 1–8. Choose a lane and enemy to see ranked counters (100+ games), then select a row to open both builds. Use Edit pool or the + and checkmark controls in the counter list to change a role’s pool. Star champions in My pool to mark mains. Removing a pick also removes its star. Top starts with seven comfort picks and defaults to Garen, Pantheon and Mordekaiser as mains when present. Other pools start empty. Only champion IDs persist in browser local storage under league-atlas.pool.v1.{role} and league-atlas.mains.v1.{role}. Clearing site data resets pools. No cross-device sync. The old draft.html link redirects to Top. Saved matchups, old hash routes, pool matrix, interactive level damage and advanced draft controls still need parity work.
- [Research](research/README.md) fits a latent matchup model. [Pipeline](pipeline/README.md) processes local Match-V5 and timeline pairs offline. Automated network collection and persistent caching are pending. No raw data in public/.
- Lab generates four-turn scenarios with undo for each role. Full ten-minute editing is pending. See lab/rules.blood for sourced values. Combat, travel and AI decisions are approximations.
- In viewer run blood run with the game running. The terminal scoreboard uses local HTTPS via /usr/bin/curl and the public Riot CA through /dev/stdin. Requires compatible POSIX curl. Offline fixtures only, no Windows support yet.

## Snapshot

Riot [Data Dragon 16.24.1](https://ddragon.leagueoflegends.com/cdn/16.24.1/data/en_US/championFull.json) supplies names, descriptions, cooldowns, base stats and art. The final roster field identifies a five-icon strip in abilities.webp. Rebuild those together. Manual effect labels, damage notes and guides require separate patch review. [OP.GG](https://op.gg/lol/champions) 16.24 global Emerald+ ranked snapshots supply 266 builds and 14,256 directional outcomes. Rates are same-role game results. Do not sum opposite samples or infer exact duo results. Blank entries mean missing observations.
