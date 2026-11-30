# StateKeeper – Local Storage Project

A responsive HTML/CSS/JavaScript demo that persists filters, bookmarks and form inputs.

## Run
1. Extract the ZIP.
2. Open `index.html` in a modern browser, or use VS Code with the Live Server extension.
3. Change filters, bookmark resources and type a note.
4. Refresh the page to verify that localStorage restores your state.
5. Type a session-only message and refresh the same tab. It is stored in sessionStorage and is cleared when that tab's session ends.

## Storage design
- `localStorage`: filters, bookmarks and note form fields. These survive browser restarts until site data is cleared.
- `sessionStorage`: temporary message. It is scoped to the tab's page session.
- Versioned keys use the `statekeeper.*.v1` prefix.
- JSON parsing and writes are guarded with try/catch.
- Export backup downloads a JSON file. Clear All asks for confirmation.

## Files
- `index.html` – semantic page structure and controls.
- `style.css` – responsive layout and visual styles.
- `script.js` – storage helpers, restore/save logic, filtering, bookmarks and backup.

## Important
This is a standalone demonstration because the existing project source files were not attached in this chat. Browser storage is not encrypted and is not appropriate for passwords, authentication tokens, or sensitive patient-identifying/clinical information. For a clinical application, persist only non-sensitive UI preferences in browser storage; keep clinical records in the secured backend/database with appropriate access controls.
