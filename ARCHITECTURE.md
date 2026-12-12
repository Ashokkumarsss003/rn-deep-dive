# Architecture Note

## 1. Layers

```
Screens (UI only)  ->  Hooks  ->  Services  ->  Repository (all SQL)  ->  SQLite
                                     |
                                     +-> imageStorage (files)
```

| Folder | Responsibility |
|---|---|
| `src/screens` | Login, Dashboard, AddVisitor, VisitorList, VisitorDetails, EditVisitor |
| `src/components` | PrimaryButton, FormField, ChipGroup, VisitorForm, PhotoCapture, CameraModal, SafeImage, SearchBar, EmptyState, VisitorListItem |
| `src/db` | `database.ts` (open and migrate), `visitorRepository.ts` (the only place that contains SQL) |
| `src/services` | `visitorService.ts` (keeps files and DB consistent), `imageStorage.ts`, `authService.ts` |
| `src/hooks` | `useVisitors`, `useDebounce`, `useCameraPermission` |
| `src/context` | `AuthContext` (in-memory admin session) |
| `src/utils` | validation, date formatting, constants |

## 2. Screen map

```
Login -> Dashboard -> Add Visitor -> (Save) -> Visitor List
                   -> Visitor List -> Visitor Details -> Edit Visitor
                                                      -> Delete (confirm)
```
Admin screens are registered only while `isAdmin` is true.

## 3. Database schema

Table `visitors`: `id` (PK, autoincrement), `full_name`, `mobile`, `email`, `company`, `host_name`, `purpose`, `visitor_type`, `check_in_at`, `check_out_at`, `notes`, `photo_file`, `created_at`, `updated_at`.
Indexes on `full_name` and `mobile`. Dates are ISO 8601 strings.

**Safe queries:** every query uses `?` placeholders. Search input is additionally escaped for `%` and `_`.

**Initialization and migrations:** `PRAGMA user_version` stores the schema version. On startup `database.ts` runs every migration newer than the stored version, in order. Each migration (all its statements plus the version bump) runs in a single transaction, so a failure leaves the database at the previous version. To change the schema later, append a new entry to `MIGRATIONS` (for example `ALTER TABLE visitors ADD COLUMN badge_no TEXT`). Never edit an already-released entry.

**Transactions:** used for migrations. Visitor create, update and delete each touch a single row, so one atomic statement is enough. The file and DB pair is kept consistent in `visitorService` (see below).

## 4. Image storage

1. Vision Camera returns a temporary file in the cache directory.
2. On Save, `persistPhoto` copies it to `DocumentDirectoryPath/visitor_photos/visitor_<timestamp>.jpg`.
3. Only the **file name** is stored in `photo_file`. The absolute path is rebuilt at runtime, because the app container path can change on iOS after updates or restores.

**Consistency rules (`visitorService`)**
- Create: copy file, then insert row. If the insert fails, the copied file is deleted.
- Edit: new file is copied first, the row is updated, and the old file is deleted only after the update succeeds.
- Delete: row is removed first, then the file. The worst case is an orphan file, never a record that points to nothing.

**Missing or corrupt image:** `SafeImage` falls back to a placeholder on load error. The details screen checks `photoExists` and shows a message. Edit starts with no photo, so validation forces a retake.

## 5. Permission handling

Camera permission is requested only when the camera modal opens, after an explanation. States handled: checking, prompt, denied (retry and "Open Settings"), restricted (explanation only), no camera device, capture failure, and cancel at any point. When the user returns from system Settings with the permission enabled, the app detects it through an `AppState` listener. Only the camera permission is declared.

## 6. Uninstall and production backup

Uninstalling removes the app sandbox: the database and photos are deleted together. A production design would need:
- an **export** function (CSV or JSON for records, zip for photos)
- **scheduled or manual backup**, or sync to a secured server with authentication
- **encryption at rest** (for example SQLCipher) and encrypted backups, since the data is personal
- a **retention and deletion policy** for visitor data
- a restore process that rebuilds photo paths from file names

## 7. Performance notes
- Search runs in SQL with indexes and a 300 ms debounce. A request-id guard discards outdated results.
- `FlatList` with memoized rows (`React.memo`, stable callbacks), `initialNumToRender`, `windowSize` and `removeClippedSubviews`.
- The list reloads on screen focus, so no manual cache syncing is needed.