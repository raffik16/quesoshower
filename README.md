# Queso Shower

quesoshower.com: a static site built with [Hugo](https://gohugo.io) and hosted on Vercel.

## Run it

```sh
brew install hugo   # once
hugo server         # http://localhost:1313, reloads as you edit
```

Push to `main` and Vercel builds and deploys it (`build.sh` installs the Hugo version pinned there).

## Where things live

| To change… | Edit |
| --- | --- |
| Page title, description, tagline | `content/_index.md` |
| The link buttons (SoundCloud, Instagram, …) | `data/links.yaml` |
| A release: title, blurb, cover, tracklist, preview timings and sky colours | `content/releases/<name>/index.md` (its cover and preview clip sit next to it) |
| Footer text, social-card text, theme colour | `hugo.yaml` (`params`) |
| Colours, spacing, type, animation | `assets/css/main.css` |
| Logo, mirror ball, drip edge | `assets/svg/` |
| Link icons | `assets/icons/` (refer to them by file name in `data/links.yaml`) |
| The lights, the ball you can poke, the preview player | `assets/js/main.js` |
| Page structure | `layouts/` (`baseof.html` wraps every page, `home.html` is the home page, `releases/page.html` is a release's page, pieces in `_partials/`) |
| The link-preview image | `tools/og/og.html`, then run `tools/og/render.sh` (writes `static/og.jpg`) |

## Adding a release

1. Copy `content/releases/never-looked-better/` to a new folder, e.g. `content/releases/next-thing/`. The folder name becomes its address: `quesoshower.com/releases/next-thing/`.
2. Swap in `cover.jpg` (square) and, if you have one, `preview.mp3`. Edit `index.md`: title, `kicker` (e.g. "New single"), `date`, the blurb under the `---`, the `listen` link and the tracklist.
3. Set `featured: true` on the new release and `featured: false` on the old one. The featured release gets the player and the full album block on the home page; every other release shows under **More releases**, newest first, and each has its own page.
4. Update the description in `content/_index.md` and `ogDescription` in `hugo.yaml` if they mention the old release.

**The preview clip is optional.** Without `preview` in the front matter there's no player, and the tracklist is plain. With one, every track needs `preview: [start, end]` (seconds into the clip, where its hook starts and ends); the build stops and says which track is missing them. Tapping a track plays its hook.

**Dates in the future stay hidden.** A release dated after today isn't built until that date *and* a new deploy (push a commit, or redeploy in Vercel). Use today's date to publish right away.

## Motion

- On load the cheese pours, the ball drops in on its string and the name lands (about a second, once).
- Pressing play lights the room: the sky follows the tracklist, the ball throws rays of light, and the lights, the ball, the play button's ring and the playing track's equalizer all move with the music.
- The ball swings when you poke it.
- Everything decorative stops for visitors who've asked their device for reduced motion.
