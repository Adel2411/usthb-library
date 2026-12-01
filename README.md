<p align="center">
  <a href="https://library.microclub.info"><img src="docs/assets/banner.png" alt="USTHB Library: find your courses, ace your exams" width="100%"></a>
</p>

<p align="center">
  <a href="https://library.microclub.info"><strong>library.microclub.info</strong></a>
  ·
  <a href="https://library.microclub.info/en/contribute/">Share a drive</a>
  ·
  <a href="https://github.com/MicroClub-USTHB/usthb-library/issues">Report a problem</a>
</p>

---

Every course, tutorial, lab and past exam of your year, in one place. **USTHB Library** gathers the Google Drives that students already share and sorts them by year, specialty and module, starting with the Faculty of Computer Science.

<p align="center">
  <img src="docs/assets/screens/desktop-dark-en.png" alt="Desktop home in dark mode: sidebar, glass hero with the U object, your modules" width="68%">
  <img src="docs/assets/screens/phone-light-fr.png" alt="Phone home in light mode and French, with the floating tab bar" width="23%">
</p>

## Why students use it

- **Search by module code.** Type `THL`, `ALGO2` or `sys exp 1` and open the Drive.
- **Your year first.** L1 to L3, ING1 to ING5, M1 and M2, then your specialty.
- **Works offline.** Install it on your phone; the catalog, search and favorites keep working without data.
- **No account.** No login, no ads, no tracking. Your favorites stay on your device.
- **Built by students.** Anyone can add a Drive link through a short form; moderators check every link.

## Share a drive

Got a useful Drive? Open [the contribution page](https://library.microclub.info/en/contribute/), paste the link and pick the module. It goes live after a quick check.

### Lots of Drives and no time to sort them?

Let your AI coding agent do it. The `add-drive` skill reads public Drive links, works out the year, specialty, module and content (lectures, TD, exams…), shows you what it found, and submits only the entries it is sure about once you approve.

```bash
npx skills add MicroClub-USTHB/usthb-library --skill add-drive
```

Then, in Claude Code, Codex, Cursor or any agent that supports skills:

```text
/add-drive here are my M2 MIV drives from 2025-2026: https://drive.google.com/drive/folders/... and https://drive.google.com/drive/folders/... (the second one is only exams)
```

Paste the links any way you like. Text around them is optional context (year, specialty, what a link holds). Private folders are skipped and unclear ones are filed at semester or year level, never guessed.

---

<p align="center"><sub>Independent student project, not affiliated with USTHB. Made by <a href="https://github.com/Adel2411">Adel HB</a>.</sub></p>
