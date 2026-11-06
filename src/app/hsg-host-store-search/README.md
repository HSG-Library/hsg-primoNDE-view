# hsg-host-store-search

Debug tool for development: searches the `hostComponent` and the NgRx store of the NDE shell by key or value and prints the matches to the console. Renders nothing visible.

- **Hook:** `nde-requests-after` – loaded with the request section of the full display
- **Console only:** `console.log` is allowed here on purpose (`eslint-disable` at the top of the component)

## How to use it

Open any full display (e.g. the test URL in `../hsg-report-broken-link/README.md`), then in the browser console:

```js
window.hsgHostStoreSearch.search('pickup', { searchMode: 'both', searchTarget: 'both', caseSensitive: false });
window.hsgHostStoreSearch.getStoreSnapshot();
window.hsgHostStoreSearch.hostComponent;
```

`searchMode`: `both` | `key` | `value` – `searchTarget`: `both` | `host` | `store`

## Labels

None.

## Notes

- Takes the hook `nde-requests-after` – a production component can't use it at the same time (only one component per hook). Remove the mapping before a production release if the hook is needed.
