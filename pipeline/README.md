# League Atlas timeline importer

This Blood 0.0.28 package accepts local Match-V5 JSON files. Keep the raw files outside the repository and web root. It uses no API key, network access or persistent cache.

From this directory run

```
blood check
blood lint
blood test
blood build -o /tmp/atlas-import
/tmp/atlas-import NA1 16.24 /private/match.json /private/timeline.json
```

Append as many match and timeline path pairs as needed, subject to the OS argument limit. Submit the full batch together. Duplicate match IDs count once within a run. Standard output is a single JSON object containing platform, patch and role tables. Only publish successful runs. No player names, match IDs or raw frames are emitted.

Only queue 420 games lasting at least ten minutes count. Platform, patch and match identity must agree. A role needs one identifiable player per team. The importer emits both perspectives under role → champion-opponent. The role keys are top, jungle, mid, bot and support. Results are grouped by each role’s own matchup. The same game may contribute to multiple roles.

Gold, lane plus jungle CS, XP, damage to champions, percentage ahead and gold quartiles use the closest frame within five seconds of minutes 3, 5, 8, 10, 15, 20, 25, 30, 35 and 40. At 10 and 15, conditional win rates use leads or deficits of at least 500 and 1,000 gold. Each published metric requires at least 100 observations. Empty role tables are normal for small batches.

Level-up times are medians in seconds through level eight. Solo and joint rates measure games with a credited kill on the direct opponent by minute 15. Joint credit requires the allied jungler, or the allied top for jungle comparisons. Plate counts use explicit killer attribution in games with identifiable plate events. These three event metrics require a valid 15-minute checkpoint.

The importer provides offline aggregation only. It does not fetch games, schedule requests, project cross-role outcomes conditioned on a top matchup, or update the public site automatically.
