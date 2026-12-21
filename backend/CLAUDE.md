# Backend

ASP.NET Core server on .NET 11 with controllers, following Clean Architecture. SQLite storage.
Root rules in `../CLAUDE.md` also apply.

## Commands (run from `backend/`)

- Restore: `dotnet restore`
- Build: `dotnet build`
- Test: `dotnet test`
- Format check: `dotnet format --verify-no-changes`
- Outdated packages: `dotnet list package --outdated`
- Run: `dotnet run --project src/Selene.Api`

## Layout and dependencies

- `src/Selene.Domain` — entities, value objects and domain rules. References nothing.
- `src/Selene.Application` — use cases and the interfaces they need (repositories, metadata
  providers, file system). References `Domain` only.
- `src/Selene.Infrastructure` — implementations of Application interfaces: SQLite, file system
  scanning, external metadata. References `Application`.
- `src/Selene.Api` — ASP.NET Core host: controllers, DI wiring, serving the web client.
  References `Application` and `Infrastructure`.
- `tests/Selene.<Project>.Tests` — one test project per project, referencing only that project.
- Dependencies point inwards. Never add a reference from an inner layer to an outer one.

## API

- Controllers implement the contract in `../api/` (contract-first). Do not add, rename or change
  endpoints that are not in the spec; change the spec first.

## Build settings

- `Directory.Build.props` sets `Nullable`, `ImplicitUsings`, `TreatWarningsAsErrors` and
  `EnforceCodeStyleInBuild` for every project. Do not repeat them in `.csproj` files.
- Any warning, including code style and naming (`../.editorconfig`), fails the build.

## Packages

- Central Package Management: versions live only in `Directory.Packages.props`.
  `.csproj` files use `<PackageReference Include="..." />` without `Version`.
- Never invent a version: take it from `dotnet package search <id> --exact-match` or
  `dotnet list package --outdated`, and ask before a major upgrade.

## Tests

- xUnit v3 on Microsoft Testing Platform v2 (`global.json` sets the test runner).
- Test projects need `<OutputType>Exe</OutputType>`, the `xunit.v3.mtp-v2` package and an
  `xunit.runner.json`. The SDK's `dotnet new xunit` template creates xUnit v2 projects: copy an
  existing test project's setup instead.

## Gotchas

- `dotnet new` templates write files with a UTF-8 BOM, and some without a final newline. The
  repo requires UTF-8 without BOM (`.editorconfig`), so strip it from every generated file
  before committing; `dotnet format --verify-no-changes` reports it as `CHARSET` errors.
- Template JSON files use 2-space indentation; run `pnpm run format` from the repo root.
