# hsg-openurl

On OpenURL requests (e.g. links from databases) for items the library doesn't hold, shows a hint with links to interlibrary loan (books) and/or the journal order form (journals).

- **Hook:** `nde-requests-before` – above the request section of the full display
- **Shown when:** the router state is `openurl` and the availability contains `no_inventory`
- **Book or journal:** decided by `rft.isbn` / `isbn` and `rft.issn` / `issn` in the URL; without either, both links are shown

## How to see it

- http://localhost:4201/nde/openurl?institution=41SLSP_HSG&vid=41SLSP_HSG:HSGswisscovery_TestNDE&ctx_enc=info:ofi%2Fenc:UTF-8&rft_val_fmt=info:ofi%2Ffmt:kev:mtx:journal&rft.epage=123&rft.volume=&rft_id=info:doi%2F10.1201%2F9781003517023-11&rfr_id=info:sid%2FElsevier:Scopus&ctx_ver=Z39.88-2003&rft.isbn=9781032851952%20&rft.aufirst=M.S.&rft.issue=&rft.pages=105-123&rft.aulast=Dadwal&url_ver=Z39.88-2003&rft.artnum=&rft.date=2026&rft.spage=105&rft.atitle=Exploring%20the%20therapeutic%20potential%20of%20nutraceuticals%20in%20autoimmune%20disease%20management&rft.title=Immunotherapy%20in%20Autoimmune%20Disorders%20Mechanisms%20and%20Applications&rft.issn=

- http://localhost:4201/nde/openurl?institution=41SLSP_HSG&vid=41SLSP_HSG:HSGswisscovery_TestNDE&atitle=Point%20of%20care%20ultrasound%20versus%20CT%20pulmonary%20angiogram%20in%20suspected%20pulmonary%20embolus&aulast=Bacani&volume=34&issue=7&spage=487.2&epage=489&issn=1472-0205&title=Emergency%20Medicine%20Journal&sid=LibKeyNomad&genre=article&date=2017-06-26

## Labels

`hsg.openurl.text`, `hsg.openurl.linkText.interlib`, `hsg.openurl.link.interlib` (URL), `hsg.openurl.linkText.journal`, `hsg.openurl.link.journal` (URL)
