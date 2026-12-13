# Photo attachments on training sessions (replaces notes)

Status: approved by user in conversation (2026-12-13).

## Intent
User will attach Strava screenshots to each training session instead of typing a note, to see actual results next to the plan.

## Decisions (user)
- Image files live on the app server's disk; only the file name/path is stored in the database.
- Photo replaces the note field on screen (one photo per session).

## Design
- DB: `TrainingSession.photoPath String?` (server-generated name `<id>-<uuid>.jpg`). `note` column stays, unused.
- Storage: directory from `UPLOAD_DIR` (default `./uploads`, git-ignored). Production: compose volume `./uploads:/app/uploads`, `UPLOAD_DIR=/app/uploads`; host dir must be writable by uid 1000 (user does this once on the VPS).
- API: `/api/fitness/photo/[id]` route handler: `GET` serves the image, `PUT` (raw `image/jpeg` body) saves/replaces, `DELETE` removes. All check DB configured + allowed user. Server verifies JPEG magic bytes and size <= 2 MB, generates the file name itself, validates stored names against a strict pattern before touching disk, deletes the old file on replace/delete. PUT/DELETE return the fresh plan list.
- Files are never put under `public/`.
- UI: row shows "แนบรูป" button, or a thumbnail (opens full image in new tab) with replace/delete. Browser resizes to max 1280px JPEG before upload.

## Non-goals
Multiple photos per session, Strava API import, EXIF handling, cloud storage.

## Approaches considered
1. Disk + DB path behind an authenticated route (chosen, per user).
2. Supabase Storage (rejected by user). 3. Data URL in DB (rejected by user).
