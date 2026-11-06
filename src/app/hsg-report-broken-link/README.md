# hsg-report-broken-link

Adds a "report broken link" link below the online section of the full display. It opens a dialog with comment and contact email fields and the record data that will be sent; without contact email the user has to confirm once more. The report is sent as JSON to a Power Automate flow (`hsg-report-broken-link.config.ts`).
Migrated from the Primo VE module `prm-alma-viewit-after/hsg-report-broken-link` ([hsg-primo-view](https://github.com/HSG-Library/hsg-primo-view)).

- **Hook:** `nde-view-it-after` – below "Online ansehen" in the full display
- **Dialog:** `hsg-report-broken-link-dialog/` (MatDialog, not mapped to a hook)

## How to see it

Full display of a record with online access, e.g. search `gestern` and open "Gerontologie Gestern, Heute und Morgen":
http://localhost:4201/nde/fulldisplay?query=gestern&tab=41SLSP_HSG_MyInst_and_CI&search_scope=MyInst_and_CI&lang=de&vid=41SLSP_HSG:HSGswisscovery_TestNDE&docid=cdi_askewsholts_vlebooks_9783658431679&adaptor=Primo%20Central&context=PC

Sending a report triggers the real flow – when testing, intercept the request in the browser or use an obvious test comment.

## Labels

`hsg.reportBrokenLink.` + `linkText`, `successMessage`, `errorMessage`, `popupTitle`, `commentLabel`, `contactLabel`, `popupInfo`, `noContactMessage`, `cancelLabel`, `okLabel`, `okAnywayLabel`

The field names in the dialog's "Details" list are English on purpose (technical data for the library).

## Notes

- The flow has no contact field – the email is appended to the comment, as in the old view.
- The endpoint URL (incl. signature) ends up in the public JS bundle, as in the old view.
