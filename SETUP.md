# Make this profile for anyone (one file to edit)

Everything lives in **`profile.config.mjs`**: name, role, links, hero text, About, jobs, projects,
toolkit, ID badge, "Connect" banner, resume block, **photos** and the accent colour. The scripts
contain nothing personal.

## For a new person

1. Create a GitHub repo named exactly like the username: `<username>/<username>` and copy this repo into it.
2. Open `profile.config.mjs` and change `person.github` to the new username, then edit every section
   (each has a comment explaining it). Leave a link as `""` to hide that button.
3. Put photos in `assets/` and screenshots in `assets/shots/`; set the file names in the
   **PHOTOS** and **projectScreenshots** sections of the config.
4. Publish:

   ```bash
   npm run ship            # rebuild SVGs + README, commit, pin images, push
   ```

   (`npm run build` only rebuilds locally; `npm run data` refreshes GitHub numbers.)
5. In the repo: *Settings → Actions → General → Workflow permissions → Read and write*, so the
   scheduled workflow can refresh the contribution snake, stats, languages and ID badge.

## Notes

- Do not edit `README.md` or anything in `assets/*.svg` by hand: they are generated.
- Long names: the hero prints first/last name in huge type; names over ~11 letters per line may overflow.
- Real data (contributions, languages, PRs) comes from the GitHub API for `person.github`, public repos only.
- Keep `projectCards` at 9 or fewer entries for an even 2-column grid (a "full case studies" card is added automatically when `links.portfolio` is set).
- Toolkit: keep 8 tiles; `art` picks the mini animation (`ui, ease, code, api, rows, ping, git, ai`).
