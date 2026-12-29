# Selene

Open source, self-hosted media server built from scratch, with its own web and Android TV
clients. Meant for other people to install and run on their own hardware.

## Product

- MVP: movies, series and webtoons. Scan libraries, fetch metadata and browse.
    - Movies and series: **direct play first** (the file is streamed as-is). If the client does not
      support the container or the audio, the server remuxes to HLS (video copied as-is) or converts
      only the audio to AAC. Video is never transcoded: if the client does not support the video
      codec, it shows a clear message.
    - Subtitles: SRT, VTT and ASS, external or embedded, rendered by the client and never burned in.
    - Webtoons: vertical-scroll reader for chapters stored as CBZ archives or image folders.
- Later (not in the MVP): video transcoding with FFmpeg, hardware acceleration, books (EPUB/PDF) and
  paged comics (manga, manhwa).
- Selene only serves files the user already has. It does not download content from websites.
- Do not build post-MVP features unless the current backlog item asks for them.

## Domain vocabulary

- Video: Movie; Series → Season → Episode.
- Book: EPUB / PDF.
- Comic: Comic → Chapter → Page. A chapter is an archive (CBZ/CBR) or an image folder. Reading
  mode: manga = right-to-left pages, manhwa = left-to-right pages, webtoon = vertical scroll.

## Repository layout

Monorepo. Each area has its own `CLAUDE.md` with its commands and conventions.

- `backend/` — server: .NET 11, ASP.NET Core (controllers), SQLite. Clean Architecture.
- `apps/web/` — web client: React + TypeScript (Vite). Served by the backend in production.
- `apps/android-tv/` — Android TV client: Kotlin + Compose for TV, Media3/ExoPlayer.
- `api/` — OpenAPI contract (see "API contract").
- `deploy/` — Docker image and compose files.
- `docs/` — architecture, decisions (`docs/adr/`) and Scrum definitions.

## API contract

- Contract-first: the hand-written OpenAPI spec in `api/` is the source of truth.
- An API change starts in the spec; then the backend implements it and the web and Android TV
  clients are regenerated, all in the same change.
- Never edit generated code (`**/generated/`); change the spec and regenerate.

## Deployment

- One Docker image: the backend serves the API and the built web client.
- Multi-arch images: `linux/amd64` and `linux/arm64`.
- The SQLite database, config and cache live in mounted volumes; media libraries are mounted
  read-only.
- Self-hosters install it: configuration changes and database migrations must be backward
  compatible or documented.

## Environment

- Development: macOS. VS Code for backend and web; Android Studio for Android TV.
- Node version pinned in `.node-version` (managed with fnm); pnpm version pinned in
  `package.json` (`devEngines`).
- .NET SDK pinned in `backend/global.json`. .NET 11 is STS, supported until 2028-11-14;
  the move to .NET 12 (LTS) must be planned before that date.

## Commands

- Format all: `pnpm run format`
- Format check: `pnpm run format:check`
- Area-specific commands live in each area's `CLAUDE.md`.

## Workflow (Scrum)

- Solo project: the owner is Product Owner, Scrum Master and developer. Sprints last 2 weeks.
- Backlog: GitHub Issues + Projects; sprints are Project iterations.
- Labels: type (`story`, `bug`, `task`) and area (`backend`, `web`, `android-tv`, `api`,
  `deploy`).
- Stories: "As a <role>, I want <goal>, so that <benefit>", with acceptance criteria.
- Definition of Done: acceptance criteria met; affected areas build and pass tests, lint and
  format checks; spec and generated clients in sync; docs updated if behavior changed; CI green.
- Stay within the scope of the current item. If more work is needed, propose a new backlog item
  instead of expanding the change.

## Git

- `main` is always stable. One short-lived branch per item, merged to `main` through a PR with
  squash merge.
- Branch names: `feature/<issue>-short-name`, `fix/<issue>-short-name`, `chore/<short-name>`.
- Conventional Commits with the area as scope, referencing the issue:
  `feat(backend): add library scanner (#12)`. Scopes: `backend`, `web`, `android-tv`, `api`,
  `deploy`, `repo`.
- Claude may create branches and commit on them without asking. Never commit to `main`.
- Claude only opens PRs or creates, edits, closes or moves backlog items when asked.

## License

- Selene is licensed under AGPL-3.0-or-later (see `LICENSE`). Every package and app in the
  monorepo uses the same license (`"license": "AGPL-3.0-or-later"` in package manifests).
- Never modify `LICENSE`; it is the verbatim text from gnu.org.
- Only add dependencies whose license is compatible with AGPL-3.0; if unsure, say so.
- The server and web client must keep a visible link to the source code (AGPL section 13).

## Rules

- Code, comments, commits, issues and docs in English.
- Keep the folder structure and conventions above; code style is defined in `.editorconfig`.
- Jellyfin (GPL-2.0) is a design reference only. Do not copy, translate or closely port its
  code; study the approach and write our own implementation.
- Never read or commit secrets: `.env` files (except `.env.example`), user-secrets,
  certificates, Android keystores and their properties.
- Do not invent package versions or config options; if unsure, say so.
- When asked for an analysis or review, do not modify files.
