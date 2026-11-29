<p align="center">
  <a href="https://library.microclub.info"><img src="docs/assets/banner.png" alt="USTHB Library: find your courses, ace your exams" width="100%"></a>
</p>

<p align="center">
  <a href="https://library.microclub.info"><strong>library.microclub.info</strong></a>
  ·
  <a href="https://library.microclub.info/en/contribute/">Share a resource</a>
  ·
  <a href="https://github.com/Adel2411/usthb-library/issues">Report a problem</a>
</p>

---

Every course, tutorial, lab and past exam of your year, in one place. **USTHB Library** gathers the Google Drives that students already share and sorts them by year, specialty and module, starting with the Faculty of Computer Science.

## Why students use it

- 🔎 **Search by module code.** Type `THL`, `ALGO2` or `sys exp 1` and open the Drive.
- 🎓 **Your year first.** L1 to L3, ING1 to ING5, M1 and M2, then your specialty.
- 📶 **Works offline.** Install it on your phone; the catalog, search and favorites keep working without data.
- 🔓 **No account.** No login, no ads, no tracking. Your favorites stay on your device.
- 🤝 **Built by students.** Anyone can add a Drive link through a short form; moderators check every link.

## Share a resource

Got a useful Drive? Open [the contribution page](https://library.microclub.info/en/contribute/), paste the link and pick the module. It goes live after a quick check.

## Run it locally

Requires Node.js 26+ and pnpm.

```bash
pnpm install
pnpm dev:fixtures   # http://localhost:3000 with sample resources
```

`pnpm build` exports a static site to `out/`. Code contributions: see [CONTRIBUTING.md](CONTRIBUTING.md).

## Tech stack

Next.js 16 (static export) · React 19 · TypeScript · Tailwind CSS 4 · MiniSearch · Serwist (PWA) · GitHub Actions and GitHub Pages. No backend, no database: content lives in this repository and resources sync from a moderated Google Sheet. Details in [docs/](docs/README.md).

---

<p align="center"><sub>Independent student project, not affiliated with USTHB.</sub></p>
