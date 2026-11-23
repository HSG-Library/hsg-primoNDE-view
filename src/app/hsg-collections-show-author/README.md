# hsg-collections-show-author

Shows the author(s) below the title of an item in a collection (the native NDE card shows only type and title). Up to three names, separated by `; `; if there are more, the list ends with "…". At most two lines are shown; the `title` attribute (browser tooltip) has the full list. Without authors, contributors (`addau`) are used. Migrated from the Primo VE module `prm-gallery-item-after/hsg-collections-show-author` ([hsg-primo-view](https://github.com/HSG-Library/hsg-primo-view)).

- **Hook:** `nde-collection-discovery-gallery-item-bottom` – every item card of a collection
- **Data:** `hostComponent.item.pnx.addata.au` (fallback `addau`)
- **Config:** number of shown names in `hsg-collections-show-author.config.ts`

## How to see it

http://localhost:4201/nde/collectionDiscovery?collectionId=81144727940005506&vid=41SLSP_HSG:HSGswisscovery_TestNDE&lang=de

## Labels

None.

## Notes

- **Layout:** the hook renders below the card, outside its border. The author line is positioned absolutely over the bottom of the card, and `custom.css` (HSG START block) adds padding to the card so the grid rows leave room for two lines. Depends on the shell's classes `.grid-item` and `.item-grid-card` – check after NDE updates.
- **Title limitation:** the full list is a plain `title` tooltip (hover only), not reachable by keyboard. The full author list is in the full display of the record. `matTooltip` was tried first: it showed nothing in the remote module, and its `aria-describedby` ids collided with the shell's.
