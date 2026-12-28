# Open In New Tab - Official Website

This is the official landing page for the Open In New Tab project, showcasing both the Tampermonkey userscript and the browser extension for Chrome and Microsoft Edge.

🌐 **[Live Website](https://open-in-new-tab.vercel.app/)** | **[Chrome Web Store](https://chromewebstore.google.com/detail/dncofijfkmdpjpidepjjicpmojdecgoo)** | **[Microsoft Edge Add-ons](https://microsoftedge.microsoft.com/addons/detail/gjknapeebejebkihdfdckdpngejfpoao)** | 🎯 **[Greasy Fork Script](https://greasyfork.org/en/scripts/551033-open-in-new-tab)** | 🌟 **[GitHub Repository](https://github.com/shiroixw/OpenInNewTab)**

## Design Principles

Restrained, neutral-first aesthetic inspired by Linear / Resend / shadcn.com. Enforced for the agent via [`.cursor/rules/design.mdc`](../.cursor/rules/design.mdc).

- **One accent, many neutrals** — single brand color (teal `#2dd4bf` dark / `#0d9488` light) exposed as `--color-accent*` tokens. No hard-coded hex values anywhere.
- **No gradients, one glow** — purple/blue gradients fully removed; one low-saturation radial glow at the top of the Hero is the only decorative gradient.
- **Token, not literal** — colors, spacing, radius, transitions live in `:root` / `[data-theme='light']`. SVG icons use `stroke="currentColor"` driven by parent `color`. The language menu is ordinary DOM on `--color-bg-elevated` / `--color-border`, so it inherits the theme like every other surface.
- **System first** — system font stack, follows `prefers-color-scheme`, SVG icons only (no emoji in UI chrome). Icons come from [Lucide](https://lucide.dev) with a canonical copy in [`shared/icons/`](../shared/icons/README.md) shared with the extension.
- **Minimal surface** — change one thing at a time; deleting a class must delete its DOM and CSS rule together.

## Features

-   **Modern Design**: Clean, responsive layout with smooth animations
-   **Dark Mode Support**: Auto-detects system theme with manual toggle and persistence
-   **Interactive Elements**: Tab switching, smooth scrolling, copy buttons, theme switcher, a keyboard-accessible language menu covering all six locales, and a mobile nav drawer
-   **Fully Responsive**: Works perfectly on desktop, tablet, and mobile — below 768px the nav collapses into a drawer that keeps the links, the language menu and the theme toggle reachable
-   **Performance Optimized**: Lightweight, fast loading, smooth animations
-   **Crawlable & Shareable**: Canonical URLs, Open Graph / Twitter Card previews, `SoftwareApplication` JSON-LD, `robots.txt` and `sitemap.xml`
-   **Real UI Previews**: Three captured screenshots of the extension popup and settings page — no mockups, no placeholder tiles
-   **FAQ Section**: Six plain-text answers. Intentionally *not* marked up with `FAQPage` — Google restricted FAQ rich results to government and health sites in 2023

## Structure

```
website/
├── index.html          # Main HTML file (includes <meta name="app-version"> synced from extension manifest)
├── privacy-policy.html # Privacy policy page (required by the Chrome Web Store listing)
├── og-image.png        # 1200×630 social share preview (Open Graph / Twitter Card)
├── robots.txt          # Crawler rules + sitemap pointer
├── sitemap.xml         # Indexable URLs (clean URLs, no .html)
├── screenshots/        # 860×800 UI captures shown in the "Beautiful Interface" grid
├── styles.css          # All styles with CSS variables
├── script.js           # Interactive functionality
├── i18n.js             # Translations (AUTO-GENERATED from shared/locales/site/*.json via `npm run i18n:sync`)
└── README.md           # This file
```

### UI screenshots

`website/screenshots/*.png` are 860×800 crops of the store captures in `store/screenshots/`.
The same window (`x: 210–1070, y: 0–800` out of the 1280×800 originals) keeps the popup and
the settings page centred on identical canvases, so the three cards stay in visual register
regardless of how wide the real UI is. Re-run `npm run store:screenshots` after a UI change,
then re-crop (see the one-liner in [`store/README.md`](../store/README.md)). They are
committed rather than generated at build time so deployment stays dependency-free. The
gallery includes the update-notes footer and the Settings → Updates / Release notes UI
from extension 1.8.0.

`website/screenshots/whitelist-demo.gif` (960×600, 24fps, ~750 KB) is the README demo:
it adds `news.ycombinator.com` to the whitelist with one click, then opens a headline in a
new tab while the list stays. It is a screen capture of the real unpacked extension driven
through the DevTools protocol, not a mock. It lives here rather than in `store/` because
`store/` holds listing assets and this one is only referenced by the two READMEs. The
recording script is kept out of the repo, since it needs an X server, a Chrome for Testing
build and `xdotool`; regenerate it by hand if the popup UI changes materially.

## SEO & Social Previews

The site is a two-page static site. Search and sharing metadata is hand-maintained —
there is no generator, so changes are small and explicit.

-   **Canonical URLs** point at the clean URLs (`/`, `/privacy-policy`), matching
    `"cleanUrls": true` in `vercel.json`. Never write `.html` in a canonical.
-   **Open Graph / Twitter Card** tags live in each page's `<head>`. `og:image` must be an
    absolute URL — relative paths are not resolved by Slack, X, or Reddit.
    `og-image.png` is derived from `store/promo/promo-marquee-en.png` (scaled to 1200×480
    and centred on a 1200×630 canvas padded with the source's `#0A0A0A` edge colour).
    Regenerate it with `npm run store:promo` after the English marquee changes.
-   **`SoftwareApplication` JSON-LD** on the landing page describes the free Chrome and
    Edge extension (`softwareVersion` tracks `app-version`). Do not add `hreflang`
    tags: locale is switched client-side on a single URL.
-   **`sitemap.xml`** deliberately omits `lastmod` / `changefreq` / `priority`: the first
    goes stale the moment it is written, and the other two are ignored by Google and Bing.

When adding a page: add a `<link rel="canonical">` plus OG tags to its `<head>`, add a
`<url>` to `sitemap.xml`, and re-submit the sitemap in Search Console.

Locale is switched client-side on a single URL, so crawlers only ever see the English
markup. That is a deliberate trade-off — reach for this tool comes from the Chrome Web
Store and Greasy Fork, not from localized organic search.

Release version shown in the footer is read from `app-version`; bump via `npm run version:bump:ext` (which also syncs the website meta tags). Keep the JSON-LD `softwareVersion` in step with that same value. See main [README.md](../README.md#versioning).

## Local Development

1. **Clone the repository:**

    ```bash
    cd OpenInNewTab/website
    ```

2. **Open in browser:**

    - Simply open `index.html` in your browser
    - Or use a local server:

        ```bash
        # Python 3
        python -m http.server 8000

        # Python 2
        python -m SimpleHTTPServer 8000

        # Node.js (using http-server)
        npx http-server
        ```

3. **View the site:**
    - Open `http://localhost:8000` in your browser

## Deployment

The website is currently deployed on **Vercel** at [https://open-in-new-tab.vercel.app/](https://open-in-new-tab.vercel.app/)

### Deploy Your Own

#### Vercel (Recommended)

1. **Install Vercel CLI:**

    ```bash
    npm install -g vercel
    ```

2. **Deploy:**

    ```bash
    cd website
    vercel --prod
    ```

3. **Or use Vercel Dashboard:**
    - Go to [Vercel](https://vercel.com/)
    - Import your GitHub repository
    - Set root directory to `website`
    - Deploy

> **Where `vercel.json` lives:** the project's Root Directory is `website`,
> so Vercel only reads `website/vercel.json`. A `vercel.json` at the repo
> root is ignored, and the deploy silently falls back to platform defaults.

#### Netlify

1. **Drag and Drop:**

    - Go to [Netlify](https://app.netlify.com/)
    - Drag the `website` folder to deploy

2. **Or use Netlify CLI:**
    ```bash
    npm install -g netlify-cli
    cd website
    netlify deploy --prod
    ```

#### GitHub Pages

1. **Push to GitHub:**

    ```bash
    git add website/
    git commit -m "Add official website"
    git push origin main
    ```

2. **Enable GitHub Pages:**

    - Go to repository Settings → Pages
    - Source: Deploy from a branch
    - Branch: main → /website
    - Save

3. **Access your site:**
    - Visit `https://<username>.github.io/<repository>/`

## Dark Mode Implementation

The website includes a complete dark mode system:

### Features

1. **Auto-Detection**: Follows the system theme on first load
2. **Manual Toggle**: Header button for manual theme switching
3. **Persistence**: Saves user preference in localStorage
4. **Priority System**: `localStorage` → System Preference → Light (default)
5. **Dynamic Updates**: Listens for system theme changes (if no manual preference)

### How It Works

```javascript
// Priority order
1. Check localStorage for saved preference
2. If none, check system preference (prefers-color-scheme)
3. Default to light theme

// User clicks toggle → Save to localStorage
// System theme changes → Auto-apply (only if no manual preference)
```

The inline bootstrap in each page's `<head>` resolves the same order before the
stylesheet paints, so the first frame already matches the resolved theme and
there is no flash of the wrong one. Keep it in sync with `getUserTheme()` in
`script.js` when the order changes.

### Theme Variables

```css
/* Light Theme (Default) */
:root {
    --color-bg: #ffffff;
    --color-text: #333333;
    --color-primary: #4caf50;
}

/* Dark Theme */
[data-theme="dark"] {
    --color-bg: #121212;
    --color-text: #e0e0e0;
    --color-primary: #66bb6a;
}
```

### Usage

-   **Toggle Button**: Click the icon button in the navigation bar to switch themes
    -   **Light mode**: Sun icon shown
    -   **Dark mode**: Moon icon shown
    -   Icons swap automatically via `[data-theme]` CSS selectors — no JS text mutation
-   **Automatic**: Works out of the box with system preferences
-   **Persistent**: Choice remembered across sessions

## Customization

### Colors

Edit CSS variables in `styles.css`:

```css
/* Light Theme */
:root {
    --color-primary: #4caf50;
    --color-primary-dark: #45a049;
    --color-secondary: #2196f3;
}

/* Dark Theme */
[data-theme="dark"] {
    --color-primary: #66bb6a;
    --color-bg: #121212;
    --color-text: #e0e0e0;
}
```

### Content

-   **Hero Section**: Edit the main headline and description
-   **Features**: Add or modify feature cards
-   **Versions**: Update version comparison
-   **Installation**: Update installation steps

### Animations

All animations use CSS transitions and Intersection Observer API for smooth, performant effects.

## Browser Support

-   ✅ Chrome 88+
-   ✅ Firefox 78+
-   ✅ Safari 14+
-   ✅ Edge 88+
-   ✅ Opera 74+

## Performance

-   **Lighthouse Score**: 95+ (Performance, Accessibility, Best Practices, SEO)
-   **Load Time**: < 1s on fast 3G
-   **Bundle Size**: < 50KB total (HTML + CSS + JS)

## Technologies Used

-   **HTML5**: Semantic markup
-   **CSS3**: Modern layouts (Flexbox, Grid), animations, gradients
-   **Vanilla JavaScript**: No frameworks, pure performance
-   **Intersection Observer**: Smooth scroll animations
-   **CSS Variables**: Easy theming

## License

MIT License - see [LICENSE](../LICENSE) file for details

## Related Projects

-   [Main Project](../README.md) - Project root documentation
-   [Userscript Version](../userscript/README.md) - Tampermonkey userscript
-   [Chrome Extension](../extension/README.md) - Chrome extension version
