# Toplane Atlas

Public site in dist. Serve the directory as static files. Start with index.html.
Run checks with Node 20+ and Python 3.11+.

    node test_frontend.cjs
    python test_collector.py
    python test_lanes.py

## Statistics

The build combines the original 16.24 pool snapshot with a reference matrix of 46 top laners and 280 published ally pairings. To normalize a new matching export use python normalize.py EXPORT_DIR. It expects patch-specific Data Dragon files named like Garen.json, OP.GG counter pages under stats/garen-counter and synergy pages under stats/garen-duo. Update patch checks and the original JS dataset together. The independent toplane-model repository fits research/snapshot.json and generates dist/model.js. Publish both data files together. The ranking uses raw rates unless Smoothed is selected.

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
