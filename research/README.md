# League Atlas research

Run these commands inside this directory with Blood 0.0.28 and Clang 19.

    blood check
    blood lint
    blood test
    blood run -- --list
    blood run -- Garen Darius
    blood run -- --export > estimates.json

The CLI reads `../model/research/snapshot.json`. The export is JSON with 2,070 directional cells, champion profiles, duo counts and held-out scores. The query adds the selected champion’s raw traits. Percentages describe historical game outcomes. A positive special value measures the estimated advantage beyond a held-out reference, in percentage points.

The fit uses penalized binomial loss on strength differences and skew-symmetric latent interactions. It assigns unordered pairs to six seeded folds. Five folds select rank and penalty by game-weighted squared error, leaving one untouched for evaluation. Cross-fitted residuals shrink toward zero in small samples. Full-batch Adam with 260 decaying steps and a Park-Miller shuffle replace the earlier L-BFGS and NumPy routines, so coefficients, splits and estimates change. The patch 16.24 snapshot yielded 1.954 percentage points of held-out weighted mean absolute error against 2.276 for the baseline over 173 pairs.

## Jungle context

Use `blood run -- --context sample.json` with a local JSON export containing one platform, patch and minute. The file has a query lineup and chronologically sorted rows. Use +1 for blue, −1 for red or 0 for a side-neutral query. Each row holds a match start timestamp and differences measured from the first champion's perspective.

    {
      "query":{"top":"Garen","opponent":"Darius","ally":"Vi","enemy":"LeeSin","side":0},
      "rows":[
        {"time":1,"draft":{"top":"Garen","opponent":"Darius","ally":"Vi","enemy":"LeeSin","side":1},"gold":80,"cs":3,"xp":12}
      ]
    }

This minimal example illustrates the format and falls below the coverage minimum. Forecasts require at least 1,000 games, 30 examples of the top pairing and 30 of each top-jungle pairing. The ridge model keeps jungle features for a metric only if they lower error in the most recent fifth of matches. This offline command takes JSON instead of querying a database. Keep match-level inputs private.
