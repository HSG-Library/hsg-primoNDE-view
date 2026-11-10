# hsg-error-handler

Logs errors from our own code to the console with the prefix `**HSG-SWISSCOVERY**`, so they are easy to tell apart from errors of the NDE shell. Nothing is sent anywhere. Migrated from `hsg-exception-handler` ([hsg-primo-view](https://github.com/HSG-Library/hsg-primo-view)).

- **No component, no hook:** registered in `src/app/app.module.ts` as Angular `ErrorHandler` plus global `window` listeners (`installHsgGlobalErrorListeners()` in `ngDoBootstrap`)
- **Our code** is detected by the stack trace: files served from `/custom/<view>/` (custom module chunks, `assets/js/custom.js`)
- Use `HSG_ERROR_LOG_PREFIX` for own log output, too.

## How to see it

Any page – errors from HSG code show up in the console as `**HSG-SWISSCOVERY** angular|uncaught|unhandledrejection <error>`.

## Labels

None.

## Notes

- Async errors from our Angular zone also reach the shell's handler, so they appear twice in the console (once with prefix).
- zone.js patches `Promise`: `unhandledrejection` only fires for native promises outside the zone; rejections in our zone arrive via the Angular `ErrorHandler`.
