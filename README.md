# GLaDiOS website

[www.gladios.org](https://www.gladios.org/) is a bilingual Vue 3 and TypeScript site for [GLaDiOS](https://github.com/GeekerwanLab/GLaDiOS). A local AI coding agent is the recommended way to install the app. Direct downloads and file verification are available in a collapsed manual guide. The iPad uses sample artwork. The landscape iPhone 17 image is a screenshot of the GLaDiOS game library. Installed games are not a compatibility list.

## Develop and review

Use Node.js 22 and npm. Run these commands from the website checkout.

```sh
npm ci
npm run dev
```

`npm run build` checks TypeScript and generates the static site in `dist/`. `npm run preview` serves that build on localhost. Pushing to the main branch deploys the website using GitHub Pages. Keep review changes on a separate branch until approved.

### Browser tests

```sh
npx playwright install chromium --only-shell
npm test
```

To run the same suite with WebKit, install it with `npx playwright install webkit` and run `BROWSER=webkit npm test` in a POSIX shell. Tests use a local Vite preview, mocked release metadata and small file fixtures. They never install an app or require a connected device.

Check both languages, both themes, small phone widths, clipboard failure, keyboard navigation and the direct links below. New visitors use the browser language and operating system appearance. Explicit preferences are stored locally.

## Device images

The hero uses separate, unframed landscape images in `src/screens/`. The device frames are part of `src/components/DevicePreview.vue`. To update the samples, replace `ipad-zh.webp` and `ipad-en.webp` (1280 × 880) and `iphone.webp` (1311 × 603). One iPad image can serve both locales by using a single import. Keep the original aspect ratio, update the corresponding dimensions and alt text, and review the overlap on desktop and mobile. Remove account-specific details such as the library total and strip image metadata before publishing a screenshot.

## Entry points

| Address | Purpose |
| --- | --- |
| [#install](https://www.gladios.org/#install) | Copy a prompt for a personal account, a paid team, a renewal or an update. |
| [#develop](https://www.gladios.org/#develop) | Compose a development or performance request locally. |
| [#agent-skill](https://www.gladios.org/#agent-skill) | Install the optional performance diagnostics skill. |
| [#architecture](https://www.gladios.org/#architecture) | Find the source repositories and dependency commands. |
| [#faq](https://www.gladios.org/#faq) | Get help, including direct links to [JIT](https://www.gladios.org/#jit) and [memory permissions](https://www.gladios.org/#memory). |
| [#manual](https://www.gladios.org/#manual) | Download and verify the Mac IPA or Windows kit. |

The files in `public/` are served unchanged. [AGENTS.md](public/AGENTS.md) guides an agent running on the visitor's computer. [DEVELOPMENT.md](public/DEVELOPMENT.md) covers app development, the website and performance work. [llms.txt](public/llms.txt) indexes both guides without requiring JavaScript. Keep these documents consistent with the prompts in `src/i18n/` and the app's own deployment instructions.

## Release maintenance

- `src/release.ts` checks GitHub's latest stable release. Only a matching pair of GLaDiOS packages with sizes, SHA-256 digests and a SHA256SUMS asset can replace the tagged fallback. An unavailable API leaves the labelled fallback and the complete releases link available.
- To refresh the fallback, verify both package sizes and digests against the release metadata and its SHA256SUMS. Update the tag and both file records together. Check the minimum OS requirements for the app and the JIT helper against that build.
- `src/fileCheck.worker.ts` reads a selected file in chunks and compares its SHA-256 locally. It uses [@noble/hashes](public/noble-hashes-license.txt). No file is sent to a server.
- Keep `public/CNAME`, app attribution and published download paths intact. When updating the performance archive, update its SHA-256 in `src/site.ts`, `public/DEVELOPMENT.md` and the GitHub Actions check together.

## GitHub statistics

The page requests the public releases and contributors of `GeekerwanLab/GLaDiOS`. It counts downloads of published GLaDiOS IPA and Windows packages across stable releases. Repeat downloads and verification requests can increase this total. GitHub does not identify individual downloaders. The contributor total counts distinct GitHub user IDs in the contributors endpoint and excludes bots and anonymous records.

Each counter is independent. The browser caches only successful totals and timestamps for 15 minutes. The download count appears as plain text. If any page is unavailable, the incomplete count is omitted and the installation controls remain available. No token or visitor tracking service is required.
