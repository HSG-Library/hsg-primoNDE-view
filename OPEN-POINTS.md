# Open points

Known issues and decisions that are still open. Remove an entry once it is done.

## Replace or simplify the `safeTranslate` pipe

**Status:** open – needs a browser test

**Today:** HSG components translate labels with `{{ 'hsg.<module>.<key>' | safeTranslate | async }}` (`src/app/pipes/safe-translate.pipe.ts`, from SLSP sprint 6). The pipe returns `translate.stream(key)` (an Observable), so every label also needs `| async`.

**Why it exists (according to its comment):** the original `translate` pipe of ngx-translate uses `inject()` internally, which throws `NG0203: inject() must be called from an injection context` in the remote module.

**Findings:**

- The installed `@ngx-translate/core` 15.0.0 uses constructor injection in `TranslatePipe`, not `inject()` – the comment doesn't match this version.
- `@ngx-translate/core` is shared as a singleton (`webpack.config.js`), so at runtime the NDE shell's version may be used – newer versions do use `inject()`. Not verified which version the shell ships.
- The pipe is `pure: false` and returns a new Observable on every call, so `async` probably unsubscribes and resubscribes on every change detection cycle. Works, but unnecessary work (not measured).
- `hsg-openurl` uses the plain `translate` pipe – not verified in the browser yet.
- `safe-translate.pipe.ts` is an SLSP file and must not be changed (see AGENTS.md).

**Options:**

1. **Use the plain `translate` pipe** (preferred if it works): test it in an HSG component in the browser. If there is no `NG0203`, switch HSG templates to `{{ 'key' | translate }}` and update the label rule in AGENTS.md. Simplest, maintained by ngx-translate; risk: the shell could switch to an ngx-translate version that triggers the error.
2. **Own `hsgTranslate` pipe** (if `NG0203` does occur): constructor injection, subscribes itself (latest value + `markForCheck()`, unsubscribe on destroy), so templates need no `| async`. Small, but own code that duplicates what ngx-translate already does.

**Next step:** with the debug Chrome running, use `translate` in `hsg-report-broken-link` and check the full display (test URL in its README) for `NG0203`.
