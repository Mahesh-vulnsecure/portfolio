# Portfolio redesign notes (branch `redesign`)

The live site on `main` is unchanged. Nothing goes live until `redesign` is merged into `main`.

## How it deploys

GitHub Pages is set to **legacy build from `main`, folder `/`** (checked with `gh api repos/Mahesh-vulnsecure/portfolio/pages`). The new site is still plain static files with no build step, so the same setting keeps working. No Pages settings change and no Actions workflow is needed. A `.nojekyll` file is added so Pages serves the files as they are, without a Jekyll pass.

## Go live

Run this once you approve:

```sh
cd C:\Users\mahes\Documents\Zavton\Career\portfolio
git checkout main && git pull && git merge --ff-only redesign && git push origin main
```

Pages rebuilds in about a minute. Check https://mahesh-vulnsecure.github.io/portfolio/ afterwards. To roll back, revert the merge on `main` and push.

## Preview locally

There is no Python or Node on this machine, so the preview uses a small PowerShell static server (any static server works):

```powershell
$l=New-Object Net.HttpListener; $l.Prefixes.Add('http://127.0.0.1:8765/'); $l.Start(); $r=(Get-Location).Path; while($l.IsListening){$c=$l.GetContext(); $p=$c.Request.Url.AbsolutePath.TrimStart('/'); if(!$p){$p='index.html'}; $f=Join-Path $r $p; if(Test-Path $f -PathType Leaf){$c.Response.ContentType=@{'.html'='text/html';'.css'='text/css';'.js'='text/javascript';'.json'='application/json';'.svg'='image/svg+xml';'.png'='image/png';'.jpg'='image/jpeg';'.pdf'='application/pdf'}[[IO.Path]::GetExtension($f)]; $b=[IO.File]::ReadAllBytes($f); $c.Response.OutputStream.Write($b,0,$b.Length)}else{$c.Response.StatusCode=404}; $c.Response.Close()}
```

Run it from the repo root and open http://127.0.0.1:8765/. Opening `index.html` straight from disk also works, but the Open source cards do not load from `file://`, because browsers block `fetch` there.

## Design decisions

- **One direction:** quiet, editorial and technical. System font stack only, so there are no web-font requests and no layout shift. Monospace is used for labels, dates and tags.
- **Tokens** (all in `assets/site.css` `:root`):
  - Type: major-third scale (14 / 16 / 20 / 25 / 28–31 / 36–54 px). Only the display sizes are fluid.
  - Space: 4 px base (4, 8, 12, 16, 24, 32, 48, 64, 96).
  - Colour: one accent, teal (`#0f766e` light, `#2dd4bf` dark). Light and dark themes share the same token names.
- **Themes:** the site follows the OS setting by default. The header button overrides it, and the choice is saved in `localStorage`. A tiny inline script in `<head>` applies the theme before first paint, so there is no flash of the wrong theme.
- **Layout grid:** one shared container (max 1152 px plus fluid gutters). From 768 px it is a 12-column grid; below that it is a single column, because 12 gutters do not fit on a phone. From 1024 px every section uses the same split: the heading sits in columns 1–3 (and stays in view while you scroll), and the content takes columns 4–12. Every section has the same vertical rhythm (`--section-space`) and a hairline divider. I checked by script that no element crosses the content edges at 375, 768, 1024, 1280 and 1920 px.
- **Navigation:** a sticky header. Below 900 px the section links become a scrollable row, so there is no hamburger script.
- **Icons:** inline SVG. The Font Awesome CDN (about 100 KB of CSS plus fonts) is gone.
- **JavaScript:** about 5 KB, deferred. It runs the theme toggle and builds the Open source cards from `data/open-source.json`. Everything else is static HTML.
- **SEO and sharing:** meta description, canonical URL, Open Graph and Twitter card tags, a 1200×630 OG image (`assets/og.png`), an SVG favicon plus an apple-touch icon, and schema.org `Person` JSON-LD. Semantic landmarks: `header`, `nav`, `main`, labelled `section`s and `footer`. Includes a skip link.

## Updating the Open source section

Edit `data/open-source.json` and nothing else:

- When a repo goes public, set `"published": true`. The repo link then becomes clickable. Until then the card shows the repo name with "repo opening soon" instead of a link that would 404. All three repos returned 404 when I checked.
- For a demo GIF, put it in `assets/demos/` and set `"demo": {"type": "gif", "url": "assets/demos/x.gif", "alt": "...", "width": 1280, "height": 720}`.
- For a hosted video or Loom link, use `{"type": "link", "url": "https://..."}`. For an `.mp4` or `.webm` file, use `"type": "video"`.
- Summaries and stack tags come from each project's own README and `package.json` (read-only).
  - cloud-cost-audit: Node.js/JavaScript CLI using the Azure and AWS SDKs, 14 rules.
  - guarded-ops-agent: TypeScript, Claude Agent SDK, in-process MCP, Zod. It is still being built, so recheck its summary when it is done.
  - k8s-preview-environments: Kubernetes, Helm, GitHub Actions, kind.
- The cloud-cost-audit card image `assets/demos/cloud-cost-audit-report.png` is the top 1100×619 of that repo's `docs/report-screenshot.png`, scaled to 880×495 (126 KB instead of 298 KB). Its alt text and caption say the data is synthetic and the company fictional, so the dollar figures cannot be read as a client result.
- k8s-preview-environments keeps the placeholder. Its only image, `docs/demo-kind-flow.svg`, is an animated terminal replay at 860×532 with 15 px text. At card width the text shrinks to about 5 px, and a still frame shows only part of the lines. A short GIF or video link would work better (`"type": "link"`).

## Content removed or changed, and why

| Removed / changed | Why |
|---|---|
| Phone number (contact box) | Rule: no phone number on the site. |
| Phone number in the resume PDF | `Resume.pdf` was regenerated from the current resume HTML with the phone removed (headless Edge). The file name stays `Resume.pdf`, so existing links to it keep working. The old PDF was an older resume version. |
| "I'm actively looking for roles…" | Replaced with "Open to interesting cloud and AI infrastructure work". |
| Project "Berrystudio — CI/CD Pipeline & Deployment" | Named an employer product. Now "Two-minute build, scan and deploy pipeline", described as a pattern. |
| Service-by-service private-endpoint layout (MySQL, Storage, ACR, Private DNS, jump server, Jenkins) | Too much detail about an employer's architecture. Now "Private Kubernetes platform behind a WAF", at pattern level. |
| "Reduced environment setup time by ~90%" and "< 10 mins" | Kept. These figures are on the current resume. |
| Projects "GitHub → GCP Deployment Automation", "XenServer Backup Script", "ETL Application & Tableau Server (Banking)" | Not on the current resume. The banking one hinted at a customer. Replaced by the current resume's projects (AI SRE platform, guarded LLM security agent, RAG memory). |
| Old experience bullets ("99.9% uptime", "Nura Analytix LLP") | Replaced with the current resume's wording. "99.9% uptime" is not on the current resume, so I did not carry it over. |
| `profile_image.JPG` (162 KB) and `profle_ico.png` | The portrait is now `assets/portrait.jpg` (288 px wide, 15 KB). The old favicon link pointed to a misspelled file and never loaded; it is replaced by an SVG monogram. |
| Font Awesome CDN, reveal-on-scroll animation | Third-party request and hidden-until-scrolled content. Both hurt performance and accessibility. |

Not added, on purpose: anything about Zavton or the audit offer, prices, a services section, clients or testimonials. The brief asked for neutral wording, and there are no clients yet.

## Wording to confirm

- In **Selected work**, the "Problem" lines and the "Result" lines without numbers are my pattern-level paraphrases of the resume bullets. They make no new claims or metrics, but please read them once.
- The location line says "Chennai, India · works remotely". It shows the city only, no address.
- The hero portrait is the photo from the old site. Remove the `<figure class="hero__portrait">` block if you would rather not show it.

## What I could not verify

- **Lighthouse scores were not measured.** There is no Node on this machine, so I could not run the Lighthouse CLI. I designed for the target instead (no render-blocking third parties, 18 KB of CSS, deferred JS, sized images, contrast-checked tokens, labelled landmarks, meta and OG tags). To measure: open the local preview in Edge or Chrome, then DevTools → Lighthouse. Or, after go-live, run https://pagespeed.web.dev/ against the live URL.
- **LinkedIn link:** curl gets status 999 (LinkedIn's bot block). In a browser the URL redirects logged-out visitors to LinkedIn's sign-in wall, which is normal. The profile URL is the one given in the brief.
- **Open-source repo links** return 404 until those repos are created and public. They stay unlinked until `published` is set to true.
- **OG preview:** the image URL points at the live site, so link previews only work after go-live.

## Checks done

- Visual check at 375, 768, 1280 and 1920 px in light and dark. Screenshots are in `.preview/` (git-ignored).
- Scripted check that no element crosses the content column at 375, 768, 1024, 1280 and 1920 px.
- All in-page anchors resolve. All local files return 200. The GitHub profile returns 200.
- Rendered the resume PDF and confirmed the phone number is gone (2 pages).
- Content scan: no phone number and no employer product names. OrthoBerry appears once, as the employer in the experience timeline.
