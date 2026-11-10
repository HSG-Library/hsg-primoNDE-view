# hsg-host-store-search

Debug tool for development: searches the `hostComponent` and the NgRx store of the NDE shell by key or value and prints the matches to the console. Renders nothing visible.

- **Hook:** `nde-back-to-top-after` – the back-to-top button is on every page, so the tool is always available. The hook was chosen because no production feature is likely to need it (`hostComponent` is the back-to-top component and not useful – use the store search)
- **Console only:** `console.log` is allowed here on purpose (`eslint-disable` at the top of the component)

## How to use it

Open any Primo page, then in the browser console:

```js
window.hsgHostStoreSearch.search('pickup', { searchMode: 'both', searchTarget: 'both', caseSensitive: false });
window.hsgHostStoreSearch.getStoreSnapshot();
window.hsgHostStoreSearch.hostComponent;
```

`searchMode`: `both` | `key` | `value` – `searchTarget`: `both` | `host` | `store`

## Labels

None.

## Notes

- Takes the hook `nde-back-to-top-after` – a production component can't use it at the same time (only one component per hook). Remove the mapping before a production release.
- `nde-app-root-*` hooks don't exist in the shell – a mapping there is silently ignored.
- To inspect the `hostComponent` of a specific shell component (e.g. a full display section), map it to that component's hook instead.
