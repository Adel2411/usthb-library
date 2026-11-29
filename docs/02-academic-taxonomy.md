# 02 — Academic taxonomy (Faculty of Computer Science)

This document is the research seed for `content/faculties/informatique/`. Phase work turns it into YAML (see [04-data-model.md](04-data-model.md)). When the YAML exists, **the YAML is the source of truth** and this document is history.

## 0. Source of truth: FINFO timetables

The faculty's class timetables are the best record of what is really taught. `pnpm finfo:timetables` collects them from <https://finfo.usthb.dz/etudes/emploi-du-temps> and from Wayback Machine captures of earlier versions (2023-2024 S2 onwards), reads every PDF page with `pdftotext` (poppler), and writes `content/sources/finfo-timetables.json`: per academic year, track, year and semester, the modules seen (full names from 2024-2025, codes before). `pnpm taxonomy:report` then compares the catalog with them (missing modules, modules not seen in the latest timetable, changes from one year to the next). Apply only what the timetables show clearly; Drives and student reports fill the gaps.

## 1. Hierarchy

```
Faculty            informatique
└─ Program         licence | ingenieur | master
   └─ Track        e.g. licence-acad, ing-soft, master-sii
      └─ Year      L1..L3 | ING1..ING5 | M1..M2
         └─ Semester  S1..S10 (continuous numbering inside a program)
            └─ Module   e.g. acad-thl  (code "THL", "Théorie des langages")
```

- A **track** is what students call their specialty plus program: "L2 ACAD", "ING3 Software", "M1 SII".
- A track can **inherit** years from another track. ACAD and ISIL both start with the L1 common year (`licence-l1`). Software Engineering and Security both start with the engineering common core (`ing-tc`, ING1–ING2).
- A **module** belongs to one curriculum slot (track + year + semester) or to several, when it is a shared common-core module.

## 2. Module ID convention

- Format: `{track-prefix}-{code}`, lowercase kebab-case, ASCII only. Examples: `l1-algo1`, `acad-thl`, `isil-bd1`, `ing-sfsd`, `soft-compil2`, `sec-crypto`, `ia-ml`, `sii-tal`.
- IDs are **permanent** (they are in URLs, favorites and resource data). If a module is renamed, change its `name`, never its `id`. If it is removed from the curriculum, set `status: archived`.
- Same-named modules in different programs get different IDs (L1 `ALGO1` ≠ ING1 `ALGO1`: different programs, exams and teachers). Search lists both, each labelled with its track.
- Prefixes: `l1` (L1 Informatique), `acad`, `isil`, `sigl`, `gtr`, `ing` (engineering common core), `soft`, `sec`, `ia`, `il`, `rsd`, `sii`, `ssi`, `hpc`, `bio`, `iv`, `bd` (BIGDATA), `mind`.

## 3. Confidence levels

Each module will carry a `confidence` field:

| Level | Meaning | Source |
|---|---|---|
| `confirmed` | Name and semester from an official curriculum or official program page | Arrêté 060/2023, finfo program pages |
| `inferred` | Code from a current official timetable; full name is the obvious expansion | 2026-27 S1 / 2025-26 S2 timetables |
| `unknown` | Code from a timetable; full name not certain | Needs confirmation by students or teachers |

Before launch, every `unknown` must be confirmed (open question 4 in the PRD). The UI shows the code alone when the name is unknown.

Notes on the sources:

- The timetables are the most current data (active academic year), but they show abbreviations only.
- Semester parity: 2026-27 timetables give odd semesters (S1, S3, S5…), 2025-26 S2 timetables give even semesters.
- *Anglais* (English) appears in most tracks; it is listed once per semester as a transversal module.

---

## 4. Licence (LMD)

### 4.1 `licence-l1` — L1 Informatique (common year)

Shared by `licence-acad` and `licence-isil` (and historically `licence-gtr`). Department: faculty-level.

**S1**

| Code | ID | Name | Confidence |
|---|---|---|---|
| ALGO1 | `l1-algo1` | Algorithmique et structures de données 1 | confirmed |
| ANALY1 | `l1-analyse1` | Analyse 1 | confirmed |
| ALG1 | `l1-algebre1` | Algèbre 1 | confirmed |
| STR M1 | `l1-strm1` | Structure machine 1 | inferred |
| MP | `l1-mp` | Mécanique du point (Physique 1) | inferred |
| TCE1 | `l1-tce1` | Terminologie et techniques de communication et d'expression 1 | unknown |

**S2**

| Code | ID | Name | Confidence |
|---|---|---|---|
| ALGO2 | `l1-algo2` | Algorithmique et structures de données 2 | confirmed |
| ANALY2 | `l1-analyse2` | Analyse 2 | confirmed |
| ALG2 | `l1-algebre2` | Algèbre 2 | confirmed |
| STR M2 | `l1-strm2` | Structure machine 2 | inferred |
| STAT | `l1-proba-stat` | Probabilités et statistiques | inferred |
| ELEC | `l1-elec` | Électricité (Physique 2) | inferred |
| OPM | `l1-opm` | Outils de programmation pour les mathématiques | unknown |

### 4.2 `licence-acad` — Licence Informatique académique (ACAD)

Department DIASD. Inherits L1 from `licence-l1`. The official *Licence Informatique* program page gives S3–S6. The 2025-27 timetables confirm most of it with newer modules in S4 and S6.

**S3 (L2)**

| Code | ID | Name | Confidence |
|---|---|---|---|
| ALGO.S.D | `acad-asd` | Algorithmique et structures de données | confirmed |
| ARCHI1 | `acad-archi1` | Architecture des ordinateurs 1 | confirmed |
| SYS.INFO | `acad-si` | Systèmes d'information | confirmed |
| LOG.MATH | `acad-logique` | Logique mathématique | confirmed |
| PROB.STAT | `acad-proba-stat` | Probabilités et statistiques | confirmed |
| MATH.INFO | `acad-math-info` | Mathématiques pour l'informatique (replaces *Analyse numérique*?) | unknown |
| ANG1 | `acad-anglais1` | Anglais 1 | confirmed |

**S4 (L2)**

| Code | ID | Name | Confidence |
|---|---|---|---|
| POO | `acad-poo` | Programmation orientée objet | confirmed |
| B.D.D | `acad-bdd` | Bases de données | confirmed |
| THL | `acad-thl` | Théorie des langages | confirmed |
| SYS.EXP1 | `acad-se1` | Systèmes d'exploitation 1 | confirmed |
| ARCHI2 | `acad-archi2` | Architecture des ordinateurs 2 | confirmed |
| PYTHON | `acad-python` | Programmation Python (option) | inferred |
| ANG2 | `acad-anglais2` | Anglais 2 | confirmed |

**S5 (L3)**

| Code | ID | Name | Confidence |
|---|---|---|---|
| SYS.EXP2 | `acad-se2` | Systèmes d'exploitation 2 | confirmed |
| RESEAUX | `acad-reseaux` | Réseaux | confirmed |
| COMPIL | `acad-compil` | Compilation | confirmed |
| GL | `acad-gl` | Génie logiciel et POO | confirmed |
| ROP | `acad-ro` | Recherche opérationnelle | inferred |
| EXTR INFOR | `acad-extr-info` | (option; name to confirm) | unknown |
| ANG3 | `acad-anglais3` | Anglais 3 | confirmed |

**S6 (L3)**

| Code | ID | Name | Confidence |
|---|---|---|---|
| Intro à l'IA | `acad-ia` | Introduction à l'intelligence artificielle | inferred |
| P.WEB | `acad-web` | Programmation web | inferred |
| Sécurité Info | `acad-securite` | Sécurité informatique | inferred |
| C SERV | `acad-client-serveur` | Applications client/serveur | unknown |
| DOC STR | `acad-doc-struct` | Documents structurés | unknown |
| IA et Optimisation | `acad-ia-optim` | IA et optimisation (option) | unknown |
| PFE | `acad-pfe` | Projet de fin d'études | confirmed |

Graph theory (*Théorie des graphes*) is in S5 in the official program but missing from the current timetable. Add `acad-graphes` as `inferred` and confirm.

### 4.3 `licence-isil` — Ingénierie des Systèmes d'Information et des Logiciels (ISIL)

Department DSINF. Inherits L1 from `licence-l1`.

**S3 (L2)**

| Code | ID | Name | Confidence |
|---|---|---|---|
| ALGO2 | `isil-asd` | Algorithmique et structures de données | inferred |
| ARCHI1 | `isil-archi1` | Architecture des ordinateurs 1 | inferred |
| CAL. NUM | `isil-calcul-num` | Calcul numérique | inferred |
| LOGIQUE | `isil-logique` | Logique mathématique | inferred |
| POO | `isil-poo` | Programmation orientée objet | inferred |
| SI1 | `isil-si1` | Systèmes d'information 1 | inferred |
| STA | `isil-stat` | Statistiques | inferred |

**S4 (L2)**

| Code | ID | Name | Confidence |
|---|---|---|---|
| ARCHI | `isil-archi2` | Architecture des ordinateurs 2 | inferred |
| BD1 | `isil-bd1` | Bases de données 1 | inferred |
| GL | `isil-gl1` | Génie logiciel 1 (timetable says "GL2") | unknown |
| PROG.WEB | `isil-web` | Programmation web | inferred |
| SYS1 | `isil-se1` | Systèmes d'exploitation 1 | inferred |
| T.GRAPH | `isil-graphes` | Théorie des graphes | inferred |

**S5 (L3)**

| Code | ID | Name | Confidence |
|---|---|---|---|
| BD2 | `isil-bd2` | Bases de données 2 | inferred |
| SYS02 | `isil-se2` | Systèmes d'exploitation 2 | inferred |
| GL2 | `isil-gl2` | Génie logiciel 2 | inferred |
| COMPIL | `isil-compil` | Compilation | inferred |
| RESEAUX | `isil-reseaux` | Réseaux | inferred |
| SI2 | `isil-si2` | Systèmes d'information 2 | inferred |

**S6 (L3)**

| Code | ID | Name | Confidence |
|---|---|---|---|
| GL3 | `isil-gl3` | Génie logiciel 3 | inferred |
| ORAD | `isil-orad` | Recherche opérationnelle et aide à la décision | unknown |
| RESEAUX | `isil-reseaux2` | Réseaux 2 | unknown |
| PFE | `isil-pfe` | Projet de fin d'études | confirmed |

### 4.4 `licence-sigl` — Systèmes d'Information et Génie Logiciel (distance learning)

Own L1–L3 (does not inherit `licence-l1`). Timetables show short codes only.

| Year | Semester | Codes (as published) |
|---|---|---|
| L1 | S1 | ALGO1, ALGEB1, ANA1, MP, TIC, CRI |
| L1 | S2 | ALGO2, ALGEB2, ANA2, SM, STAT, ELEC, TIC, OPT3 |
| L2 | S3 | ACSI, ALGO 2, ANGLAIS 2, ARCH, MOPD 2, THOR |
| L2 | S4 | BDR, CMP, GL1, POO 2, SYS, URASI |
| L3 | S5 | ABD, COMPIL 3, DEV MOB, GL2, P WEB, RESEAUX 3 |
| L3 | S6 | AOS, GL, SIG2, PFE |

Inferred names: ALGO = Algorithmique, ALGEB = Algèbre, ANA = Analyse, MP = Mécanique du point, TIC = Technologies de l'information et de la communication, SM = Structure machine, STAT = Statistiques, ELEC = Électricité, ACSI = Analyse et conception des SI, ARCH = Architecture des ordinateurs, BDR = Bases de données relationnelles, GL = Génie logiciel, POO = Programmation orientée objet, SYS = Systèmes d'exploitation, ABD = Administration des bases de données, COMPIL = Compilation, DEV MOB = Développement mobile, P WEB = Programmation web. **Unknown:** CRI, OPT3, MOPD 2, THOR, CMP, URASI, AOS, SIG2. IDs: `sigl-<code>`.

### 4.5 `licence-gtr` — Génie des Télécommunications et Réseaux (legacy)

Appears in 2025-26 deliberation results but has no 2026-27 timetable. Create the track with `status: archived` and no seeded modules. Modules are added on demand if resources are submitted.

---

## 5. Ingénieur (Ingéniorat, 5 years)

### 5.1 `ing-tc` — Ingénieur Informatique, common core (ING1–ING2)

Official source: *Arrêté n° 060 du 15 janvier 2023* (annex, S1–S4), with the 2023-2024 update and current timetables. Inherited by `ing-soft` and `ing-sec`.

**S1 (ING1)**

| Code | ID | Name | Confidence |
|---|---|---|---|
| ALGO1 | `ing-algo1` | Algorithmique et structure de données 1 | confirmed |
| ANAL | `ing-analyse1` | Analyse mathématique 1 | confirmed |
| ARCHI | `ing-archi1` | Architecture des ordinateurs 1 | confirmed |
| ISE | `ing-ise1` | Introduction aux systèmes d'exploitation 1 | confirmed |
| ALG | `ing-algebre1` | Algèbre 1 | confirmed |
| STRM | `ing-strm` | Structure machine (current timetable) | inferred |
| TEE | `ing-tee` | Technique d'expression écrite | confirmed |
| BWEB | `ing-bweb` | Bureautique et Web | confirmed |

**S2 (ING1)**

| Code | ID | Name | Confidence |
|---|---|---|---|
| ALGO2 | `ing-algo2` | Algorithmique et structure de données 2 | confirmed |
| ANAL2 | `ing-analyse2` | Analyse mathématique 2 | confirmed |
| ISE2 | `ing-ise2` | Introduction aux systèmes d'exploitation 2 | confirmed |
| ALG2 | `ing-algebre2` | Algèbre 2 | confirmed |
| L.MATH | `ing-logique` | Logique mathématique | confirmed |
| STAT | `ing-proba-stat1` | Probabilités et statistique 1 | confirmed |
| ARCHI | `ing-archi2-s2` | Architecture (appears in the 2025-26 S2 timetable) | unknown |
| TEO | `ing-teo` | Technique d'expression orale | confirmed |

**S3 (ING2)**

| Code | ID | Name | Confidence |
|---|---|---|---|
| SFSD | `ing-sfsd` | Structures de fichiers et structures de données | confirmed |
| ALG3 | `ing-algebre3` | Algèbre 3 | confirmed |
| POO1 | `ing-poo1` | Programmation orientée objet 1 | confirmed |
| ALGO-COMP | `ing-algo-complexite` | Algorithmique et complexité | confirmed |
| ARCHI2 | `ing-archi2` | Architecture des ordinateurs 2 | confirmed |
| ANAL3 | `ing-analyse3` | Analyse mathématique 3 | confirmed |
| PS2 | `ing-proba-stat2` | Probabilités et statistiques 2 | confirmed |
| SI | `ing-si` | Systèmes d'information (current timetable) | inferred |
| ENTR | `ing-entrepreneuriat` | Entrepreneuriat | confirmed |

**S4 (ING2)**

| Code | ID | Name | Confidence |
|---|---|---|---|
| POO2 | `ing-poo2` | Programmation orientée objet 2 | confirmed |
| ISI | `ing-isi` | Introduction aux systèmes d'information | confirmed |
| IRES | `ing-reseaux` | Introduction aux réseaux informatiques | confirmed |
| IBD | `ing-bd` | Introduction aux bases de données | confirmed |
| THL | `ing-thl` | Théorie des langages | confirmed |
| TG | `ing-graphes` | Théorie des graphes | confirmed |
| PROJ | `ing-projet` | Projet pluridisciplinaire | confirmed |
| ANG | `ing-anglais` | Anglais | confirmed |
| ISE (EXP2) | `ing-se2` | Introduction aux systèmes d'exploitation 2 (current timetable) | inferred |
| DEONTO | `ing-deontologie` | Déontologie de l'informatique | inferred |

### 5.2 `ing-soft` — Ingénieur Informatique, Software Engineering (ING3–ING5)

| Year | Sem | Modules (code → name, confidence) |
|---|---|---|
| ING3 | S5 | Génie logiciel *(inferred)* · Algorithmique et complexité avancées *(inferred)* · Algorithmique et optimisation *(inferred)* · Architecture (avancée) *(unknown)* · Synchronisation / programmation concurrente *(inferred)* |
| ING3 | S6 | COMPIL Compilation · BDD Bases de données · ANAL.NUM Analyse numérique · CPT.LOG Conception logicielle *(inferred)* · PWEB Programmation web · ISEC Introduction à la sécurité *(inferred)* |
| ING4 | S7 | COMPILATION 2 · CONCEPT AVAN BD Concepts avancés des BD · DATA MINING · GP Gestion de projet · IHM Interaction homme-machine · METHOD MANAGEMENT Méthodes de management · RES-PROT Réseaux et protocoles · WEB AVANCÉ & microservices *(all inferred)* |
| ING4 | S8 | Architecture logicielle · Architecture et gestion des systèmes · Big Data et BD NoSQL · Modélisation et évaluation des performances · Systèmes d'exploitation mobiles · Modélisation et gestion des procédés logiciels *(all inferred)* |
| ING5 | S9 | DevOps · Sécurité logicielle · Développement mobile · Systèmes embarqués · Concepts et outils pour le GL *(unknown)* *(others inferred)* |
| ING5 | S10 | PFE *(confirmed)* |

IDs: `soft-<slug>` (for example `soft-compil2`, `soft-devops`).

### 5.3 `ing-sec` — Ingénieur Informatique, Security (ING3–ING5)

Taught in English (timetable labels are English).

| Year | Sem | Modules |
|---|---|---|
| ING3 | S5 | Advanced Programming · Business Intelligence *(unknown)* · Compilation · Cryptography · Operational Research · Software Engineering · Web Development · Theory of … *(unknown)* · Coding *(unknown)* |
| ING3 | S6 | Advanced Databases · Advanced Cryptography · AI Notions · Cloud Computing · Mobile Development · Modeling and Simulation · Signal Processing · Security Principles |
| ING4 | S7 | Advanced Operating Systems · Computer Systems Security · Constraint Programming *(unknown)* · Programming by Contract *(unknown)* · Advanced Networks · Malware Analysis · Critical Thinking and Creativity Skills |
| ING4 | S8 | Identity and Access Management · Network Security · Secure Software Development · Wireless and Mobile Network Security · Cyber Security · Operating Systems Security |
| ING5 | S9 | DevOps · Digital Forensics · Embedded Systems Security · Ethical Hacking · Project Management · Research Methodology *(unknown)* |
| ING5 | S10 | PFE |

IDs: `sec-<slug>`. Names stay in English; `name.fr` falls back to English.

### 5.4 `ing-ia` — Ingénieur Intelligence Artificielle (ING1–ING5)

Department DIASD. First year opened in 2026-2027 with its own common core. ING3 and ING4 already run (students who came through `ing-tc`). Model it as an own track whose ING2 is inherited from `ing-tc` for current cohorts.

| Year | Sem | Modules |
|---|---|---|
| ING1 | S1 | Algorithms · Computer Architecture · Linear Algebra · Mathematics (Analysis) · Statistics *(all inferred, English labels)* |
| ING3 | S5 | Analyse numérique · Architecture et administration des BD *(unknown)* · Compilation · Conception de jeux vidéo · Fondements de l'IA · Génie logiciel · Bases de données · Programmation dynamique *(unknown)* |
| ING3 | S6 | Analyse numérique 2 · Éthique de l'IA · Gestion de projet · Introduction à la sécurité informatique · Programmation web · Systèmes d'exploitation · Gestion des BD réparties |
| ING4 | S7 | Calcul haute performance · Représentation des connaissances et raisonnement · Business Intelligence · Machine Learning · Modélisation et simulation · Recherche opérationnelle · Techniques de rédaction |
| ING1 S2, ING2, ING4 S8, ING5 | — | Not yet published. Add as the faculty publishes timetables. |

IDs: `ia-<slug>`.

---

## 6. Master (M1–M2)

Each master: S1–S2 (M1), S3 (M2), S4 = thesis (*mémoire* / PFE). M2 S4 has no taught modules, only `<prefix>-memoire`. English (`Anglais`) appears in each of S1–S3.

### 6.1 `master-il` — Ingénierie du Logiciel (DSINF)

| Sem | Modules |
|---|---|
| S1 | ASGBD Administration des SGBD *(inferred)* · COMPLEXITE Complexité algorithmique · MEPS Méthodes d'évaluation des performances des systèmes *(unknown)* · GP Gestion de projet · SYST Systèmes d'exploitation avancés *(inferred)* · WEB AV Web avancé · Anglais |
| S2 | BDA Bases de données avancées · COMPIL Compilation · IA Intelligence artificielle · MODAL Modélisation *(unknown)* · SEC INF Sécurité informatique · SYST MULT Systèmes multi-agents / multimédia *(unknown)* · Anglais |
| S3 | ASS QUAL Assurance qualité logicielle · CPT AVANC Conception avancée · ENTREPOTS Entrepôts de données · MPDL *(unknown)* · REP CON Représentation des connaissances · SIC Systèmes d'information coopératifs · Anglais |

### 6.2 `master-rsd` — Réseaux et Systèmes Distribués (DSINF)

| Sem | Modules |
|---|---|
| S1 | ASGBD · Algorithmique avancée et complexité · GP Gestion de projet · MEPS *(unknown)* · Réseaux et protocoles · Systèmes d'exploitation · Anglais |
| S2 | Algorithmique répartie · Multimédia · Sécurité informatique · Techniques d'optimisation · Vérification formelle · Anglais |
| S3 | CAL.PAR Calcul parallèle · CAR *(unknown)* · ING-RES Ingénierie des réseaux · RES S F Réseaux sans fil · RES MOB Réseaux mobiles · SYS.DISTR Systèmes distribués · Anglais |

### 6.3 `master-sii` — Systèmes Informatiques Intelligents (DIASD)

| Sem | Modules |
|---|---|
| S1 | ASGBD · Compilation · Complexité · MEPS *(unknown)* · RES PB Résolution de problèmes · Systèmes · Anglais |
| S2 | BDA Bases de données avancées · COM ELEC Commerce électronique *(inferred)* · META.H Métaheuristiques · REP CONNAIS Représentation des connaissances · RES NEUR Réseaux de neurones · SEC INF Sécurité informatique · TECH AG Techniques agents *(inferred)* · Anglais |
| S3 | D.MINING Data mining · RI Recherche d'information · VISION Vision artificielle · TAL Traitement automatique du langage · P.CONTR Programmation par contraintes *(inferred)* · REP CON Représentation des connaissances 2 · Anglais |

### 6.4 `master-ssi` — Sécurité des Systèmes Informatiques (DSINF)

| Sem | Modules |
|---|---|
| S1 | ARCH.RES Architecture des réseaux · ARITH.MOD Arithmétique modulaire · Complexité · INTR.SECU Introduction à la sécurité · Systèmes · VTBDA *(unknown)* · Anglais |
| S2 | ADMIN TUN *(unknown)* · ALGO REP Algorithmique répartie · CRYPTO Cryptographie · POL CONT ACC Politiques de contrôle d'accès · SEC RES Sécurité des réseaux · SEC RES S.F Sécurité des réseaux sans fil · SEC SYSTEM Sécurité système · SUR F.F Sûreté de fonctionnement *(inferred)* |
| S3 | AUT SEC *(unknown)* · MEOP *(unknown)* · Modélisation · PSSR *(unknown)* · SEC CTRL TRAF Sécurité et contrôle de trafic · SEC.APL Sécurité applicative · SEC.SYS AV Sécurité système avancée · Anglais |

### 6.5 `master-hpc` — Calcul Haute Performance (DSINF)

| Sem | Modules |
|---|---|
| S1 | ANAL-Num Analyse numérique · ARCH-Av Architecture avancée · Bases de données · Complexité · MOD-SIM Modélisation et simulation · SYSTM Systèmes · Anglais |
| S2 | Algorithmique répartie · Architectures parallèles · Calcul parallèle · Réseaux et protocoles · Techniques de programmation avancées · Anglais |
| S3 | CAR *(unknown)* · Calcul embarqué · IMAG MED Imagerie médicale · PR.MLT.COR Programmation multicœur · SYS.EXP Systèmes d'exploitation · AD.GES.GR Administration et gestion des grilles *(unknown)* · Anglais |

### 6.6 `master-bioinfo` — Bio-informatique (DIASD)

| Sem | Modules |
|---|---|
| S1 | BIOGEN Biologie générale · Bio-Math · Bio-Stat Biostatistiques · Complexité · GEE *(unknown)* · GP Gestion de projet · SystProgScript Programmation système et scripts · Anglais |
| S2 | Bio Algo Bio-algorithmique · Bio SGBD · Entrepôts de données · Fouille de données · Opt Comb Optimisation combinatoire · Techniques de rédaction · Traitement d'images · Anglais |
| S3 | Fouille de données (avancée) · MCA *(unknown)* · CalPar-Arch Calcul parallèle et architectures · Réalité virtuelle · Systèmes embarqués · Bio… *(unknown)* · Anglais |

### 6.7 `master-iv` — Informatique Visuelle (MIV, DIASD)

| Sem | Modules |
|---|---|
| S1 | ABDD *(unknown)* · Algorithmique · Multimédia · Résolution de problèmes · Systèmes · TAI Traitement et analyse d'images *(inferred)* · Anglais |
| S2 | Analyse de données · Compilation · Fouille de données · Réalité virtuelle · Réseaux · Réseaux de neurones · Vision artificielle · Anglais |
| S3 | Atelier créatif · Connaissances et raisonnement · Développement mobile · PROG RES *(unknown)* · Synthèse d'images · TH JEU Théorie des jeux · Visualisation de données · GP |

### 6.8 `master-bigdata` — Big Data Analytics (DSINF)

| Sem | Modules |
|---|---|
| S1 | BADO *(unknown)* · CPSI *(unknown)* · GP Gestion de projet · GR.BIGD Graphes et big data *(inferred)* · OPL *(unknown)* · POO · PRAVAN Programmation avancée *(inferred)* · SSAD *(unknown)* · TH.ORD Théorie de l'ordonnancement *(inferred)* · VT Veille technologique *(inferred)* · Anglais |
| S2 | ANAL DON Analyse de données · Arch BDD Architecture des BD · ENTR DON Entreposage de données · ETUC *(unknown)* · SIG-EDG *(unknown)* · AMP *(unknown)* · TCA *(unknown)* · Anglais |
| S3 | ANADISS *(unknown)* · BDABD *(unknown)* · DESIN *(unknown)* · OPTDIS Optimisation distribuée *(inferred)* · SOLO *(unknown)* · TBI-SIG *(unknown)* · TIAD *(unknown)* · Anglais |

### 6.9 `master-mind` — Mathématique et Informatique Décisionnelle (legacy)

Listed on the program page (M1 only), no current timetable. Create with `status: archived`, no seeded modules.

---

## 7. To confirm before launch

Ask class representatives or teachers (one message per track is enough):

- L1: `TCE1`, `OPM`
- ACAD: `MATH.INFO`, `EXTR INFOR`, `C SERV`, `DOC STR`, "IA et Optimisation", and where *Théorie des graphes* sits
- ISIL: S4 "GL2" (is it GL1?), `ORAD`, S6 "Réseaux"
- SIGL: `CRI`, `OPT3`, `MOPD 2`, `THOR`, `CMP`, `URASI`, `AOS`, `SIG2`
- ING TC: S2 "ARCHI" vs the official program
- ING Software / Security / IA: entries marked *unknown* above
- Masters: `MEPS`, `MODAL`, `SYST MULT`, `MPDL`, `CAR`, `VTBDA`, `ADMIN TUN`, `AUT SEC`, `MEOP`, `PSSR`, `GEE`, `MCA`, `ABDD`, `PROG RES`, and the BIGDATA codes marked *unknown*

## 8. Yearly maintenance

1. Each September and February, open the timetable page and compare module codes per track.
2. New module: add it with a new ID. Removed module: `status: archived` (its resources stay visible under an "Older curriculum" section).
3. New track: add the track YAML and its curriculum. Old track: `status: archived`.
4. Run `pnpm validate` (schema + referential integrity) and open a PR.
