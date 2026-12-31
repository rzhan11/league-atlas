# League Atlas Model

A standalone research repository for League Atlas. It includes the normalized 16.24 snapshot, a query CLI, a reproducible latent matchup model, and an experimental top plus jungle model. No credentials or player IDs are included.

## Run locally

Use Python 3.11 or newer. From this directory run

    python -m venv .venv
    source .venv/bin/activate
    pip install -r requirements.txt
    export OPENBLAS_NUM_THREADS=1
    python matchup.py --list
    python matchup.py Garen Darius
    python test_model.py
    python test_context.py
    python research/fit.py

The CLI fits the small matrix on demand. The last command writes the web export dist/model.js. Only use trusted inputs. The snapshot has 1,035 unordered champion pairs, 2,288,827 reported games summed across those cells, and 70 allied jungle combinations. It uses December 30, 2026 OP.GG top counter and synergy tables, Emerald+, all servers, ranked solo/duo. Pair percentages were published rounded. One side per pair avoids double-counting mirrors. The count sum is not independently deduplicated match data. The snapshot also includes base attributes from Riot Data Dragon 16.24.1. Rates are historical associations.

## Matchup function

For champions a and b, the game-win log odds are

    s[a] - s[b] + u[a] · v[b] - v[a] · u[b]

Reversing champions flips the sign. The first term captures general strength within the 46-top pool. The two factor vectors encode non-transitive interactions. Their coordinates can rotate, so assigning a name like sustain to an axis without additional evidence would be misleading. Similarity compares the model's interaction terms across the whole opponent pool. Neutral strength uses the logistic transform of s. Spread is the unweighted standard deviation of observed win percentages. Base traits are for reference and do not enter the fit.

The fitter minimizes a regularized binomial loss weighted by games. The seed and edge order fix the split. One sixth of pairs are reserved for evaluation. Five folds on the remainder choose the factor count and penalty by weighted RMSE. The final 173 test pairs yield weighted MAE of 1.655 percentage points versus 2.000 for strength alone. Weighted log loss was 0.692780 versus 0.693078. The gain is modest. This is a single-patch comparison. Validate on future patches before interpreting it as prospective performance.

For release, refit the profiles on all pairs. Expected is the cross-fitted estimate with the pair removed from the coefficient fit. Smoothed adds a partially pooled pair residual on the log-odds scale. The empirical prior variance is the game-weighted mean squared residual less approximate binomial noise, floored at zero. Special is smoothed minus expected in percentage points. Residuals may reflect player selection, rank, patch, sampling, or genuine mechanics. They do not identify causes. The reported holdout scores evaluate the factor function, not the smoothed in-sample figures.

## Top plus jungle

The published duo tables have no enemy-pair dimension. Never multiply or add their win rates to estimate a particular 2v2. The separate context model reads a private SQLite file produced by the Atlas Match-V5 collector. No live match data is distributed.

    python research/context.py /path/to/stats.db NA1 16.24 Garen Darius LeeSin Vi --side blue

Expected database columns are games(id,patch,a,b,won) and details(id,draft,lane) joined on a unique match ID. A draft JSON value has start in Unix milliseconds and sides in a,b order, each with team (100 or 200) and jungle (champion ID). Lane JSON stores points mapping minute strings to signed [gold, cs, xp] differences for a minus b. Use platform-prefixed IDs. Missing checkpoints stay absent.

Targets are differences at 3, 5, 8, 10, 15, 20, 25, 30, 35 and 40 minutes. Features include map side, top and jungle strength, top pair, jungle pair, ally interactions, opponent interactions and the complete four-champion interaction. Ridge regularization shrinks sparse terms most. Only pregame picks and side enter as features. The oldest 80% fit a candidate and a top-only baseline. Only targets with lower MAE on the later split use jungle features. This split selects a model and is not an independent performance estimate. At least 1,000 records per minute and 30 observations of the top pair and each ally pairing are required. Always check exact support. Zero exact games means extrapolation. Synthetic tests check implementation only. An independent temporal evaluation and representative seed sampling remain necessary. This predicts top-lane economy given draft, not fight outcomes or causal gank value.

## Sources
- https://developer.riotgames.com/apis#match-v5
- https://developer.riotgames.com/docs/lol
- https://op.gg/lol/champions/garen/counters/top
- https://op.gg/lol/champions/garen/synergies/top
