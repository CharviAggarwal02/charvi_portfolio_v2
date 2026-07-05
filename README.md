# Charvi Aggarwal — Portfolio v2

A dependency-free (HTML5 / CSS3 / vanilla JS) freelance-conversion portfolio.

## Structure

```
portfolio-v2/
├── index.html
├── css/
│   ├── style.css          # tokens, reset, layout, components
│   ├── animations.css     # all motion, isolated from layout
│   └── responsive.css     # breakpoint overrides
├── js/
│   ├── app.js             # nav, marquee, FAQ, GitHub API, back-to-top
│   ├── animations.js       # scroll reveal, typing, glow, tilt, magnetic btns
│   └── contact.js          # form validation + EmailJS submission
├── assets/
│   ├── icons/favicon.svg
│   └── resume.pdf
├── robots.txt
├── sitemap.xml
└── README.md
```

## Running locally

No build step required.

```bash
python3 -m http.server 8000
# visit http://localhost:8000
```

## Configuring the contact form

The form works out of the box via a `mailto:` fallback. To send messages
directly without opening the visitor's mail client, connect a free
[EmailJS](https://www.emailjs.com) account and fill in the three values
at the top of `js/contact.js`:

```js
const EMAILJS_CONFIG = {
  serviceId: "YOUR_EMAILJS_SERVICE_ID",
  templateId: "YOUR_EMAILJS_TEMPLATE_ID",
  publicKey: "YOUR_EMAILJS_PUBLIC_KEY",
};
```

## Before deploying

- Replace `https://charviaggarwal.dev/` in `index.html`, `sitemap.xml`,
  and `robots.txt` with your real domain.
- Add a real Open Graph image at `assets/images/og-cover.jpg` (1200×630).
- Swap the initials-based hero/about visuals for a real photo if desired.
- Update the GitHub username in `js/app.js` (`initGithub`) if it changes.

## Accessibility & performance notes

- All interactive elements are keyboard reachable with visible focus rings.
- `prefers-reduced-motion` disables all decorative animation.
- Fonts load `display=swap` and are not render-blocking.
- GitHub API calls degrade gracefully to a status message on failure.
- No external UI framework — total JS payload is three small, unminified
  files with no runtime dependency.