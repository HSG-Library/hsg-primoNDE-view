# hsg-pickup-info

In the request form, shows a hint when the selected pickup location is SGKBV Bibliothek Hauptpost: the copy will be sent there, and anyone who wants it at the HSG library has to take it from the open shelf themselves. Migrated from the old Primo view (`prm-request-after/hsg-pickup-info`); the confirm dialog on submit was dropped – the hint is enough.

- **Hook:** `nde-base-request-form-top` – top of the request form in the "Get it" section
- **Shown when:** `hostComponent.form.value.pickupLocation` starts with `619134100005506` (SGKBV Bibliothek Hauptpost) **and** the record has no holding in library `SGSBI` (store: `Delivery.entities[<recordId>].delivery.holding[].libraryCode`). Follows the form, so the hint appears/disappears when the pickup location changes.
- **Position:** the hook renders above the dialog title, so CSS in the `HSG START` block of `src/assets/css/custom.css` moves the title row (`h2.request-title` + close button) above the hint (`display: contents` on `.request-form-container` + `order`). Depends on the shell's class names – check after NDE updates.
- **Config:** pickup location prefix and library code in `hsg-pickup-info.config.ts`.
- **Limitation:** the request form has no location of its own (title-level request), so the whole record is checked: if any holding is in SGSBI, there's no hint, even if another holding would be sent.
- **Accessibility:** the hint sits in a `role="status"` live region, so screen readers announce it when it appears.

## How to see it

Log in, open the record, click the request button and choose SGKBV Bibliothek Hauptpost as pickup location:

- Hint shown (holding in HSG): http://localhost:4201/nde/fulldisplay?query=management&tab=41SLSP_HSG_MyInst_and_CI&search_scope=MyInst_and_CI&classify=true&lang=de&vid=41SLSP_HSG:HSGswisscovery_TestNDE&docid=alma992317130105506&adaptor=Local%20Search%20Engine&context=L&isFrbr=false&isHighlightedRecord=false&state=#nde.getit.locations
- No hint (holding in SGSBI): http://localhost:4201/nde/fulldisplay?query=management&tab=41SLSP_HSG_MyInst_and_CI&search_scope=MyInst_and_CI&classify=true&lang=de&vid=41SLSP_HSG:HSGswisscovery_TestNDE&docid=alma9918470105506&adaptor=Local%20Search%20Engine&context=L&isFrbr=false&isHighlightedRecord=false&state=#nde.getit.locations

## Labels

- `hsg.pickupInfo.title` – e.g. "Der Abholort für Ihr Exemplar ist SGKBV Bibliothek Hauptpost." / "The pickup location for your copy is SGKBV Bibliothek Hauptpost."
- `hsg.pickupInfo.text` – e.g. "Wenn Sie das Exemplar an der HSG beziehen möchten, holen Sie es bitte selbst aus dem Freihandbereich der Bibliothek." / "If you wish to obtain the copy at the HSG library, please pick it up yourself from the open shelf of the library."
