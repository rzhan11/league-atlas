# Toplane Atlas

- [Website and Riot Match-V5 collector](site/README.md)
- [Matchup model and evaluation](model/README.md)

Serve site/dist as the static root. Run the model from model/ and copy its generated dist/model.js to site/dist/model.js after validating the patch. Keep Riot credentials and the match cache outside the static root.

## Early game lab

The five playable blue roles share one game clock. Explore a top gank, mid reset or bot-side ward, compare the next minute and undo decisions. This is a rules-based teaching model, separate from the matchup regression. See [the site notes](site/README.md) for test commands, assumptions and coverage through minute 40.

## Deployment

- Current site [Toplane Atlas](https://toplane-atlas-9aa15.honeywalrus33.chatgpt.site/#Sim)
- GitHub Pages target [rzhan11.github.io/toplane-atlas](https://rzhan11.github.io/toplane-atlas/)
- [Pages settings](https://github.com/rzhan11/toplane-atlas/settings/pages) should use Deploy from a branch, gh-pages, /(root). A private personal repository requires an eligible GitHub plan.
- Run bash publish-pages.sh from a clone of main after merging a release. It tests and mirrors the committed site/dist tree without force-pushing. The original host deploys independently.
- Check the root page, #Sim and riot.txt on the target before changing the Riot product URL. If Riot generates a new verification string for the new domain, replace the public ownership proof on that host. Keep production API keys out of Git and static files.
