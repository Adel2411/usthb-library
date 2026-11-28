# USTHB Library

Free, installable, offline-capable catalog of study resources (lectures, tutorials, labs, past exams) for USTHB students, starting with the Faculty of Computer Science. Every resource is a Google Drive link shared by students and reviewed by moderators.

- No accounts. No backend. Static site on GitHub Pages.
- Product requirements: [`PRD.md`](PRD.md)
- Technical documentation: [`docs/`](docs/README.md)

> Independent student project. Not an official USTHB service.

## Development

Requirements: Node.js 26+, pnpm.

```bash
pnpm install
pnpm dev            # http://localhost:3000
```

Production build (static export to `out/`), same base path as GitHub Pages:

```bash
NEXT_PUBLIC_BASE_PATH=/usthb-library pnpm build
```

## Contributing resources

Use the "Ajouter une ressource / Add a resource" form linked on the site. Resources are never added by pull request.

## Stack

Next.js 16 (App Router, static export) · React 19 · TypeScript · Tailwind CSS 4 · pnpm.
