# 01 — Research

Research done on 2026-11-28. It covers two areas: the target institution (USTHB Faculty of Computer Science) and the earlier brainstorming notes.

## 1. USTHB Faculty of Computer Science

Official sources:

- Main site: <https://www.usthb.dz/> → Faculties → Faculty of Computer Science → <https://finfo.usthb.dz/>
- Programs: `finfo.usthb.dz/formation/licence`, `/master`, `/ingéniorat`, `/offre-de-formation`
- Departments: `finfo.usthb.dz/faculté/departments`
- Timetables (the most current listing of all active tracks): `finfo.usthb.dz/etudes/emploi-du-temps`
- Official curricula (PDF): engineering common core *Arrêté n° 060 du 15 janvier 2023*; *Licence Informatique* program page; L1 MI program (2013, historical).

### Organization

- **Faculty:** Faculté d'Informatique (formerly part of FEI, the Faculty of Electronics and Computer Science).
- **Departments:**
  - Département des Systèmes Informatiques (**DSINF**, called "SIQ" in some notices): ISIL, SSI, RSD, BIGDATA, HPC, ING Software, ING Security.
  - Département d'Intelligence Artificielle et Sciences des Données (**DIASD**, called "IA"): ACAD, BIOINFO, IV (MIV), SII, ING IA.
  - Source: the 2026 PFE notice lists *"L3 ISIL, M2 SSI RSD BIGDATA HPC, ING5 SOFT et SECURITE au département SIQ"* and *"L3 ACAD, M2 BIOINFO MIV et SII au département IA"*.
- **Study system:** LMD (Licence 3 years / Master 2 years) plus a 5-year engineering degree (*Ingéniorat*) restarted in 2022-2023. Semesters are numbered continuously: Licence S1–S6, Master S1–S4 (shown as M1 S1–S2, M2 S3–S4), Engineering S1–S10.
- **Teaching units:** UEF (fundamental), UEM (methodology), UED (discovery), UET (transversal). Each module has credits and a coefficient. Assessment: usually 40 % continuous assessment and 60 % exam.
- **L1:** the timetables now list *"L1 Informatique LMD"* (the historical program was the MI common core, Mathématiques et Informatique). Students are oriented to an L2 specialty according to ranking and wishes.
- **PFE:** the end-of-studies project is in S6 (Licence), S4 (Master) and S10 (Engineering).

### Active tracks, 2026-2027 (from the timetable page)

- **Licence:** L1 Informatique LMD; L1–L3 SIGL (distance learning); L2–L3 ACAD; L2–L3 ISIL. L2–L3 GTR appears only in older deliberation results, so it is treated as legacy.
- **Engineering:** ING1–ING2 Informatique (common core); ING3–ING5 Informatique Software Engineering; ING3–ING5 Informatique Security; ING IA (1st year opened in 2026-2027; 3rd and 4th years running).
- **Master:** M1 and M2 for HPC, BIOINFO, RSD, IV, SII, SSI, IL, BIGDATA. MIND (Master 1 Mathématique et Informatique Décisionnelle) is listed on the program page but has no current timetable, so it is legacy.

### Module data

Module lists come from three source types, in decreasing reliability:

1. Official curricula (engineering common core S1–S4; Licence Informatique S3–S6).
2. Current timetables (2026-2027 S1 and 2025-2026 S2). They give the module abbreviation actually used in classes today.
3. Inference from abbreviations, where no full name is published.

Each module in [02-academic-taxonomy.md](02-academic-taxonomy.md) carries a confidence level. Raw timetable extractions are reproducible: download the PDFs linked on the timetable page and run `pdftotext -layout`.

### Brand

- Logo: `https://www.usthb.dz/storage/logos/usthb.svg` (emblem with wordmark, single color) and `usthb-en.svg` (English wordmark). Saved in `public/brand/`.
- Brand color: **`#00A1E3`** (the only fill used in the official logo).
- The USTHB logo is used only to identify the university the catalog serves. The app must say clearly that it is a student project, not an official USTHB service (footer and About page).

## 2. Earlier brainstorming (author's vault)

Notes from `Projects/Ideas/USTHB-Library`, and how each was used:

| Idea | Decision |
|---|---|
| Hierarchy: Academic Year → Department → Program → Specialty → Drive (by creation year) | Kept as the **browse** path, reordered to Program → Specialty → Year → Semester → Module to match how USTHB names tracks ("L2 ACAD"). The drive creation year becomes `academicYear`. |
| "No search bar, only dropdowns" | Replaced. Search is the fastest path, and students already refer to modules by code (`THL`, `ALGO2`). Dropdown-style browsing remains. |
| Google Form fields: title, description, field, year, semester, academic year, links, shared across fields, contributor, notes | Reused almost as-is (see [05-contribution-pipeline.md](05-contribution-pipeline.md)). "Several links in one submission" is dropped: one submission = one link keeps moderation and dedup simple. |
| DTO `Resource` with `links[]`, `tags`, `isShared` | Evolved into the schema in [04-data-model.md](04-data-model.md): one URL per resource; sharing across tracks is modeled on the module, not on the resource. |
| Design templates: Mass (best), AcademyHub, education diagrams | Mass is the main design reference ([08-design-system.md](08-design-system.md)). |
| "Zero complexity, no logins, no ratings" | Kept as product principles. |
