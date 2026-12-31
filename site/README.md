# League Atlas

Public site in dist. Serve the directory as static files. Start with index.html.
Run checks with Node 20+ and Python 3.11+.

    node test_frontend.cjs
    python test_live.py
    python test_collector.py
    python test_lanes.py

## Statistics

The build combines the original 16.24 pool snapshot with a reference matrix of 46 top laners and 280 published ally pairings. To normalize a new matching export use python normalize.py EXPORT_DIR. It expects patch-specific Data Dragon files named like Garen.json, OP.GG counter pages under stats/garen-counter and synergy pages under stats/garen-duo. Update patch checks and the original JS dataset together. The League Atlas model fits research/snapshot.json and generates dist/model.js. Publish both data files together. The ranking uses raw rates unless Smoothed is selected.

## Collector

Run collector.py on a private POSIX host. Use an approved production key in RIOT_API_KEY for public data. Set RIOT_BUDGET to limit calls per batch. Feed one match ID per line to python collector.py NA1 16.24 or supply RIOT_SEEDS via a private environment. The rotating match list currently ingests at most the latest 100 games per seed per check. Seed sampling is not representative of all ranks. Do not label these exports Emerald+. No visitor generates a Riot request.

The .collector directory holds the cache, including match IDs, normalized lane data and cooldowns. Never host it. Timeline rows are normalized on ingestion. The renderer requires at least 100 valid 10-minute timelines per matchup. Per-minute coverage, solo and jungle denominators are separately gated. No match IDs or account IDs go in public exports. Exports below threshold clear the public sample tables. The launch snapshot has no production data.

For a prior cache that lacks the details table, backfill old IDs explicitly through ingest or initialize a fresh database. Draft features include spells, runes, shards and final inventory, which should never enter a pregame prediction as a proxy for who got ahead. Timeline participant IDs are game-local. Solo means the top killed the opposing top without credited assists. Joint requires the top and allied jungle to both receive kill or assist credit against the opposing top. Neither measures unsuccessful visits. Missing skill or level events are not inferred.

Implementation references
- https://developer.riotgames.com/apis#match-v5
- https://developer.riotgames.com/docs/portal
- https://developer.riotgames.com/docs/lol
- https://developer.riotgames.com/policies/general

## Early game and role analytics

Open #Sim. The simulator starts at 1:30 and advances in 15-second steps through 10:00. At each decision it forks the current state for each legal action and rolls forward for up to 60 seconds. Other roles follow scripted policies. Gold difference compares total earned per role, including spent gold. Wave position, travel, camp returns, ward effects, recall safety and death delays are approximations. No champion-specific combat prediction or match API call is used in the sandbox.

Run node test_sim.cjs for simulation invariants and scripted scenarios. Use python partners.py EXPORT_DIR to normalize ally pairings from the saved synergy pages.

Pass --all-roles to collector.py to ingest eligible ranked games beyond the seven top picks in a separate SQLite cache. The default remains limited to the selected top matchups. Role samples on Coverage compare opposing picks directly. Role rows on Analysis compare the two teams within the selected top matchup. The 3, 5, 8, 10, 15, 20, 25, 30, 35 and 40 minute rows count only games with valid frames near each checkpoint. Later rows are survivor samples. Damage and event statistics have independent denominators. Plate statistics include only games with at least one identifiable plate credit. The 500 and 1,000 gold thresholds overlap and are descriptive. No live Riot data has been shipped yet.

## All lanes

Select any two champions and a role. Duo picks add partner comparisons. Level prompts are heuristic. Missing measurements appear as dashes. For an in-game scoreboard, download dist/live.py and run python3 live.py on the machine running League. It serves the viewer on loopback only.

### Ranked matchups

The role table comes from [OP.GG](https://op.gg/lol/champions) on December 30, 2026. It uses patch 16.24, global ranked, Emerald+. Riot [Data Dragon 16.24.1](https://ddragon.leagueoflegends.com/cdn/16.24.1/data/en_US/champion.json) supplies the champion IDs. The five role lists include 173 distinct champions and 266 champion-role combinations.

Each `roleRates[role][champion][opponent]` tuple stores the first champion’s game win percentage and number of games from that champion’s own OP.GG counter table. Example source [Garen top](https://op.gg/lol/champions/garen/counters/top). These figures describe game outcomes across all teammates and opponents. They do not measure winning the lane, a specific bot pairing, or a specific two-versus-two matchup.

Some pages refresh at different times. Opposing views can have different sample sizes or percentages. Never sum both directions or infer omitted rows. Missing data and off-role picks have no published estimate in this snapshot. Small samples are noisy.

### Ranked builds

The [OP.GG champion pages](https://op.gg/lol/champions/lux/build/support) supplied patch 16.24, global ranked Emerald+ snapshots for 266 champion-role pairs on December 30, 2026. The selected rune page, summoner spells, starter purchases, boots, core build, support upgrade and skill path reflect separate top entries. They may come from different games. Win, pick and ban rates are champion-role percentages across opponents. They are separate from matchup win rates. The dataset includes no player data.

The lookup is `roleBuilds[role][champion]` with roles top, jungle, mid, adc, support and Data Dragon champion IDs. Each order is up to 15 reported levels. Viktor ADC had no reported order. Champions with unusual leveling, such as Aphelios, may use stat choices or other nonstandard slots. Starter purchases display potion quantities if listed. Some core paths include an early component. The support upgrade is listed separately. The `roleIcons` dictionary resolves display names to [Riot Data Dragon](https://ddragon.leagueoflegends.com/cdn/16.24.1/data/en_US/item.json) items and spells, shared Riot rune artwork, or locally bundled stat-shard images.

