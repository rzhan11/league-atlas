# League Atlas

[Explore League Atlas](https://rzhan11.github.io/toplane-atlas/) across all five roles. Compare champions, builds and bot duos, or open the original top lane guides.

- [Website and Riot Match-V5 collector](site/README.md)
- [Matchup model and evaluation](model/README.md)

Serve site/dist as the static root. Run the model from model/ and copy its generated dist/model.js to site/dist/model.js after validating the patch. Keep Riot credentials and the match cache outside the static root.

## Early game lab

The five playable blue roles share one game clock. Explore a top gank, mid reset or bot-side ward, compare the next minute and undo decisions. This is a rules-based teaching model, separate from the matchup regression. See [the site notes](site/README.md) for test commands, assumptions and coverage through minute 40.

## Deployment

- Alternate site [League Atlas](https://toplane-atlas-9aa15.honeywalrus33.chatgpt.site/)
- GitHub Pages [rzhan11.github.io/toplane-atlas](https://rzhan11.github.io/toplane-atlas/)
- In [Pages settings](https://github.com/rzhan11/toplane-atlas/settings/pages), set Source to **GitHub Actions**.
- [Publish League Atlas](https://github.com/rzhan11/toplane-atlas/actions/workflows/pages.yml) runs the site and model tests on pushes to main and publishes only the committed site/dist files. No Riot credentials are needed. The original host deploys independently.
- For the first deployment or a retry, choose **Run workflow** on main. The legacy publish-pages.sh script only updates the old gh-pages branch and is unnecessary for Actions deployments.
- Check the root page, #Sim and riot.txt on the target before changing the Riot product URL. If Riot generates a new verification string for the new domain, replace the public ownership proof on that host. Keep production API keys out of Git and static files.
