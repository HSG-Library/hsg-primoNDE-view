# HSG Journals Startpage Component

Displays a customized introduction page for the journal search section in Primo NDE. The component renders a title, introductory text, and a bulleted list of helpful links and information specific to journal access.

**Hook:** `nde-journal-home-page`

## How to see it

http://localhost:4201/nde/jsearch?vid=41SLSP_HSG:HSGswisscovery_TestNDE&lang=de

## Label keys required

The following label keys must be created in Alma under **Discovery > Labels > NDE Custom Defined Labels**:

- `hsg.journalStartpage.title` – Main heading displayed at the top of the page
- `hsg.journalStartpage.introText` – Primary introductory text
- `hsg.journalStartpage.note` – Additional note or disclaimer text
- `hsg.journalStartpage.listitem1.text1` – First part of the first list item
- `hsg.journalStartpage.listitem1.link` – URL for the first list item link
- `hsg.journalStartpage.listitem1.linkText` – Display text for the first link
- `hsg.journalStartpage.listitem1.text2` – Second part of the first list item (after the link)
- `hsg.journalStartpage.listitem2.text` – Text of the second list item
- `hsg.journalStartpage.listitem2.link` – URL for the second list item link
- `hsg.journalStartpage.listitem2.linkText` – Display text for the second link

