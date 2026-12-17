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
| Page title, description, tagline, and the About text | `content/_index.md` |
| The link buttons (SoundCloud, Instagram, …) | `data/links.yaml` |
| A release: title, blurb, cover, tracklist, preview timings and sky colours | `content/releases/<name>/index.md` (its cover and preview clip sit next to it) |
| Shows | `content/shows/` (one file per show; the format is in `content/shows/_index.md`) |
| Footer text, social-card text and alt text, theme colour | `hugo.yaml` (`params`) |
| Colours, spacing, type, animation | `assets/css/main.css` |
| Logo, mirror ball, drip edge | `assets/svg/` |
| Link icons | `assets/icons/` (refer to them by file name in `data/links.yaml`) |
| The lights, the ball on its string, the preview player | `assets/js/main.js` |
| Page structure | `layouts/` (`baseof.html` wraps every page, `home.html` is the home page, `releases/page.html` a release's page, `404.html` the not-found page, pieces in `_partials/`) |
| The link-preview image | `tools/og/og.html`, then run `tools/og/render.sh` (writes `static/og.jpg`) |

## Adding a release

1. Copy `content/releases/never-looked-better/` to a new folder, e.g. `content/releases/next-thing/`. The folder name becomes its address: `quesoshower.com/releases/next-thing/`.
2. Swap in `cover.jpg` (square) and, if you have one, `preview.mp3`. Edit `index.md`:
   - `title`, `kicker` (e.g. "New single"), `format` (`album`, `ep` or `single`) and `date`
   - the blurb under the closing `---`
   - the `listen` link, and under `elsewhere` its pages on other sites (SoundCloud album page, Spotify, Apple Music). Search engines use those to connect the release across sites.
   - the tracklist: `title`, `style`, `length` (e.g. `"2:56"`), and the optional `when` label
3. Set `featured: true` on the new release and `featured: false` on the old one. The featured release gets the player and the full album block on the home page; every other release shows under **More releases**, newest first, and each has its own page.
4. Update the description and About text in `content/_index.md`, and `ogDescription` in `hugo.yaml`, if they mention the old release.

**The preview clip is optional.** Without `preview` in the front matter there's no player, and the tracklist is plain. With one, every track needs `preview: [start, end]` (seconds into the clip, where its hook starts and ends); the build stops and says which track is missing them. Tapping a track plays its hook.

**Dates in the future stay hidden.** A release dated after today isn't built until that date *and* a new deploy (push a commit, or redeploy in Vercel). Use today's date to publish right away.

## Adding a show

Add a file to `content/shows/`, e.g. `2027-01-club-name.md`, with `venue`, `city`, `starts` (date, time and the venue's UTC offset) and optionally `address`, `ends`, `tickets` and `title`. The full format is in `content/shows/_index.md`. Upcoming shows appear on the home page with a date chip and a tickets button, and are listed for search engines as events. Past shows drop off the page by themselves; redeploy now and then so they also leave the search data.

## Search engines and AI assistants

All generated from the content above, so it stays in sync:

- **Structured data** (schema.org) on every page: the artist, each release with its tracks, lengths and genres, and upcoming shows as events, all linked to one artist ID.
- **`/llms.txt`**: the whole site as plain text for AI assistants: about, releases with tracklists, shows, links.
- **`/robots.txt`**: lets every crawler in, names the AI ones explicitly, and points to the sitemap.
- **`/sitemap.xml`**, canonical URLs, share cards with alt text, and a 404 page that search engines skip.

Things to do outside the code:

- In Vercel's domain settings, make the `www` → `quesoshower.com` redirect **permanent (308)**. It's currently temporary (307).
- Verify the domain in **Google Search Console** and **Bing Webmaster Tools**, and submit `https://quesoshower.com/sitemap.xml` to both. Bing's index also feeds ChatGPT search.
- Create **MusicBrainz** and **Wikidata** entries for the artist and album, then add their URLs to `data/links.yaml` (with `me: true`) or a release's `elsewhere`. Answer engines trust facts that match across sources.

## Motion

- On load the cheese pours, the ball drops in on its string and the name lands (about a second, once).
- Pressing play lights the room: the sky follows the tracklist, the ball throws rays of light, and the lights, the ball, the play button's ring and the playing track's equalizer all move with the music.
- The ball hangs on a springy string: pull it by the string or the ball and let go, and it bounces back and swings. Tap it and it swings away from your finger. On phones the string is the handle, so swiping over the ball still scrolls the page.
- Everything decorative stops for visitors who've asked their device for reduced motion; the ball still follows a drag but settles without bouncing.
