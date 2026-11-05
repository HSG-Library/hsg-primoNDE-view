import {
  HSG_ERROR_LOG_PREFIX,
  HsgErrorHandler,
  isFromCustomCode,
} from './hsg-error-handler';

function errorWithStack(stack: string): Error {
  const error = new Error('test');
  error.stack = stack;
  return error;
}

describe('isFromCustomCode', () => {
  it('detects errors from custom code', () => {
    expect(
      isFromCustomCode(
        errorWithStack(
          'at x (http://localhost:4201/nde/custom/41SLSP_HSG-HSGswisscovery_TestNDE/src_bootstrap_ts.js:12:3)',
        ),
      ),
    ).toBeTrue();
    expect(
      isFromCustomCode(
        errorWithStack(
          'at y (https://slsp-hsg.primo.exlibrisgroup.com/nde/custom/41SLSP_HSG-HSGswisscovery_TestNDE/assets/js/custom.js:1:1)',
        ),
      ),
    ).toBeTrue();
    expect(
      isFromCustomCode(
        errorWithStack(
          'at z (http://localhost:4201/nde/src_bootstrap_ts.bf3f6bb716b5db82.js:1:1)',
        ),
      ),
    ).toBeFalse();
    expect(isFromCustomCode('not an error')).toBeFalse();
  });
});

describe('HsgErrorHandler', () => {
  it('logs errors from custom code with the HSG prefix', () => {
    const consoleSpy = spyOn(console, 'error');
    const error = errorWithStack(
      'at x (http://localhost:4201/nde/custom/41SLSP_HSG-HSGswisscovery_TestNDE/src_bootstrap_ts.js:12:3)',
    );
    new HsgErrorHandler().handleError(error);
    expect(consoleSpy).toHaveBeenCalledWith(
      HSG_ERROR_LOG_PREFIX,
      'angular',
      error,
    );
  });

  it('leaves errors from the shell to the shell', () => {
    const consoleSpy = spyOn(console, 'error');
    new HsgErrorHandler().handleError(
      errorWithStack('at z (http://localhost:4201/nde/main.js:1:1)'),
    );
    expect(consoleSpy).not.toHaveBeenCalled();
  });
});
