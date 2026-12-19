# MediaScout Location Map

## What it does

Intercepts clicks on the "Locate" button (class `.getit-locate-button`) in the library's GetIt section and opens the MediaScout location map in an Angular Material Dialog instead of a new browser tab. This provides a better user experience by keeping the user in context within the application.

The component reads the external location map URL from the NDE store, secures it (HTTP → HTTPS), and displays it in an iframe within a modal dialog.

## Hook

`nde-get-it-top` (full display, "Get it" section). The component renders nothing; it finds its parent `nde-get-it` and listens for clicks there.

## How to see it

1. Search for any item that has availability information with a "Locate" button
2. Click the "Locate" button
3. The location map should open in a dialog inside the page instead of a new tab

## Label keys

- `hsg.mediascout.dialogTitle` — screen-reader label for the dialog and iframe
- `hsg.mediascout.dialogClose` screen-reader label for the Close-Button of the dialog.

## Special notes

- The component relies on the `.getit-locate-button` CSS class (DOM access is unavoidable: the shell exposes no API for this button)
- The map URL comes from `HsgStoreService.stackMapUrl()`, backed by the full-display delivery entity in the NDE store
- If the store contains no stack map URL, the component leaves the Locate button's normal navigation behavior unchanged
- The external URL is converted from HTTP to HTTPS for security
- The iframe is displayed full-screen in a modal dialog with a close button in the top-right corner
- The dialog can be closed by clicking the close button or clicking outside the dialog
