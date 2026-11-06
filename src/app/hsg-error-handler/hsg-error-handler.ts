// HSG error handling for the custom module (migrated from hsg-exception-handler in HSG-Library/hsg-primo-view).
// Errors from our custom code are logged to the console with the HSG prefix, nothing is sent anywhere.
//
// HsgErrorHandler: Angular ErrorHandler of the custom module injector (registered in app.module.ts).
// It receives errors from our components (templates, event handlers, lifecycle hooks) and from async code running
// in our Angular zone. Our zone is a child of the shell zone, so these errors are also passed on to the shell's
// ErrorHandler (they appear twice in the console, once without prefix). Shell code can run in our zone too
// (e.g. store effects triggered by us) - only errors whose stack points to our custom code are handled here,
// everything else is left to the shell.
//
// installHsgGlobalErrorListeners: catches errors outside of Angular (rxjs subscriptions without error callback,
// rejected promises, assets/js/custom.js). Only errors whose stack points to our custom code are handled.

import { ErrorHandler, Injectable } from '@angular/core';

// makes errors from our custom code easy to find in the console (same as in the old Primo VE view)
export const HSG_ERROR_LOG_PREFIX = '**HSG-SWISSCOVERY**';

// our code is served from custom/<VID>/... (custom module chunks and assets/js/custom.js),
// the NDE shell from /nde/*.js
export function isFromCustomCode(error: unknown): boolean {
  const stack = (error as Error)?.stack;
  return typeof stack === 'string' && /\/custom\/[^/]+\//.test(stack);
}

function logError(error: unknown, source: string): void {
  console.error(HSG_ERROR_LOG_PREFIX, source, error);
}

@Injectable()
export class HsgErrorHandler implements ErrorHandler {
  public handleError(error: unknown): void {
    if (isFromCustomCode(error)) {
      logError(error, 'angular');
    }
  }
}

let listenersInstalled = false;

export function installHsgGlobalErrorListeners(): void {
  if (listenersInstalled) return;
  listenersInstalled = true;

  window.addEventListener('error', (event: ErrorEvent) => {
    if (isFromCustomCode(event.error)) {
      logError(event.error, 'uncaught');
    }
  });

  window.addEventListener(
    'unhandledrejection',
    (event: PromiseRejectionEvent) => {
      if (isFromCustomCode(event.reason)) {
        logError(event.reason, 'unhandledrejection');
      }
    },
  );
}
