# hsg-landing-placeholder-poc

Proof of concept: an Angular component that shows up _inside_ the static landing page HTML. The HTML (`assets/homepage/homepage_de.html`) contains `<div id="hsg-poc-placeholder">`; the component moves its own host element into it. Not meant for production.

- **Hook:** `nde-landing-page-bottom` (only used to get the component created – it is then moved)
- **Placeholder:** `div#hsg-poc-placeholder` between the menu and the "about" block, DE homepage only

## How to see it

http://localhost:4201/nde/home?vid=41SLSP_HSG:HSGswisscovery_TestNDE&lang=de – block with a click counter between the menu and the about text.

## Labels

`hsg.landingPlaceholderPoc.` + `title`, `button`

## Notes

- Moving the host element needs DOM access (comment in the component). Angular keeps working after the move.
- If the placeholder is missing (e.g. EN homepage) the component stays at its hook position.
