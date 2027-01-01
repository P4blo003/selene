# Data model

Rules that complement the [data model diagram](data-model.drawio)
([SVG export](data-model.drawio.svg)). The diagram defines tables, columns and relationships;
this document defines what the diagram cannot show.

## Conventions

- Names are in PascalCase and tables are plural. A foreign key is called `<Entity>Id`.
- The same concept always has the same name: `Type` (what it is), `Status` (its state),
  `Language` (BCP 47).
- `Id` is internal (`INTEGER`). `PublicId` (GUID v7) is the only identifier the API exposes, and
  only rows that the API addresses on their own have one.
- `Path` is absolute. `RelativePath` is relative to its parent folder, file or cache.
- `Is*` and `Can*` are `INTEGER` 0/1. `*At` is a UTC date and time, `*Date` a date only and `*Ms`
  milliseconds.
- A nullable `*At` is also the flag: `MissingSince`, `ProbedAt`, `FinishedAt`, `CompletedAt`.
- `NULL` means "unknown" or "not yet", never an empty value.
- `TEXT (n)`: SQLite ignores the length, so a `CHECK` enforces it.
- `Movies`, `Series`, `Seasons`, `Episodes`, `Comics` and `ComicChapters` are subtypes that share
  the `Id` of their `MediaItems` row (EF Core TPT).

## Users

- `Username` is unique without distinguishing upper and lower case (`NOCASE`, only for ASCII
  letters).
- There is always at least one user with `IsAdministrator = 1` and `IsDisabled = 0`. The writer
  checks it in the same transaction as the change.
- Administrators cannot delete or disable themselves, or stop being administrators.
- Changing `PasswordHash` deletes the sessions of the user, except the one that made the change.
  Setting `IsDisabled = 1` deletes all of them.

## Adult content (+18)

- Users with `CanViewAdult = 1` see everything.
- Users with `CanViewAdult = 0` only receive items with `IsAdult = 0` and a known `AdultSource`.
- `AdultSource = NULL` means "not classified yet": the item is hidden from those users until the
  metadata provider or an administrator classifies it.
- A scan never changes `IsAdult` when `AdultSource = Administrator`.
- Seasons, episodes and chapters copy `IsAdult` and `AdultSource` from their series or comic.
- The server enforces the rule on every endpoint: lists, search, details, images, streams,
  subtitles and pages. Without permission the answer is 404, not 403, so that the response does not
  reveal that the item exists.

## Allowed values

| Column                                                | Values                                                          |
| ----------------------------------------------------- | --------------------------------------------------------------- |
| `Libraries.ContentType`                               | `Movie`, `Series`, `Comic` (type of its root items)             |
| `MediaItems.Type`                                     | `Movie`, `Series`, `Season`, `Episode`, `Comic`, `ComicChapter` |
| `MediaItems.MetadataStatus`                           | `Pending`, `Matched`, `NotFound`, `Manual`                      |
| `MediaItems.AdultSource`                              | `Provider`, `Administrator`, or `NULL`                          |
| `Series.Status`, `Comics.Status`                      | `Unknown`, `Continuing`, `Hiatus`, `Ended`                      |
| `Comics.ReadingMode`                                  | `Vertical`, `RightToLeft`, `LeftToRight`                        |
| `MediaStreams.Type`                                   | `Video`, `Audio`, `Subtitle`                                    |
| `Images.Type`                                         | `Poster`, `Backdrop`, `Logo`, `Thumb`                           |
| `LibraryScans.Status`                                 | `Running`, `Completed`, `Failed`, `Cancelled`, `Interrupted`    |
| `LibraryScans.Trigger`                                | `Manual`, `Scheduled`, `Startup`                                |
| `LibraryScanErrors.Stage`                             | `Read`, `Probe`, `Metadata`                                     |
| `ProviderReferences.Provider`, `MediaFiles.Container` | Open lists, without a `CHECK`                                   |

## Other checks

- `ReleaseYear` is the year of `ReleaseDate`, and is required when `ReleaseDate` is set.
- `FinishedAt` is `NULL` only while `Status = Running`.
- `LibraryScans.UserId` is `NULL` when `Trigger` is not `Manual`, or when the user was deleted.
- `IsAdult = 0` when `AdultSource` is `NULL`.
- `PageOffset` is between 0 and 1. `PageNumber` starts at 1.
- `ComicChapters.SeasonNumber` is 1 when the comic has no seasons.

## Composite unique constraints

- `MediaFiles (LibraryFolderId, RelativePath)`
- `MediaStreams (MediaFileId, StreamIndex)`
- `SubtitleFiles (MediaFileId, RelativePath)`
- `Seasons (SeriesId, SeasonNumber)`
- `Episodes (SeasonId, EpisodeNumber)`
- `ComicChapters (ComicId, SeasonNumber, ChapterNumber)`
- `LibraryScans (LibraryId) WHERE Status = 'Running'`: one running scan per library

`ProviderReferences.Value` is not unique: the same work can be in two libraries, and TMDB numbers
movies and series separately. Lookups must also filter by `MediaItems.Type`.

## Deletes

`ON DELETE CASCADE` by default, except:

- `NO ACTION`: `Seasons.SeriesId`, `Episodes.SeasonId`, `ComicChapters.ComicId`
- `SET NULL`: `LibraryScans.UserId`
- `RESTRICT`: `MediaItemGenres.GenreId`

## Deliberate redundancy

The writer updates these values in the same transaction as their source:

- `MediaItems.LibraryId` in seasons, episodes and chapters: enables the cascade delete.
- `MediaItems.IsAdult` and `AdultSource` in seasons, episodes and chapters: access check without
  joins.
- `MediaItems.SearchTitle`: `Title` in lower case and without accents, used by the name search.
- `MediaItems.ReleaseYear`: the year may be known without the date.
- `MediaItems.MissingSince`: derived from `MediaFiles.MissingSince`.

## Indexes

Besides primary keys and unique constraints:

- `LibraryFolders (LibraryId)`
- `LibraryScans (LibraryId, StartedAt)`
- `LibraryScans (UserId)`
- `LibraryScanErrors (LibraryScanId)`
- `MediaItems (Type, SortTitle) WHERE MissingSince IS NULL`
- `MediaItems (Type, AddedAt) WHERE MissingSince IS NULL`
- `MediaItems (LibraryId, Type, SortTitle)`
- `MediaFiles (FingerPrint) WHERE FingerPrint IS NOT NULL`
- `MediaFiles (Id) WHERE ProbedAt IS NULL`
- `MediaItemFiles (MediaFileId)`
- `ProviderReferences (Provider, Value)`
- `MediaItemGenres (GenreId)`
- `Sessions (UserId)`
- `UserItemData (UserId, CompletedAt) WHERE CompletedAt IS NOT NULL`
- `UserItemData (MediaItemId)`
- `WatchProgress (UserId, UpdatedAt)`
- `WatchProgress (MediaItemId)`
- `ReadingProgress (UserId, UpdatedAt)`
- `ReadingProgress (MediaItemId)`
