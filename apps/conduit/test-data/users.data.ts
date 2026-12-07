/** Login attempts that must be rejected (data-driven by API and UI tests). */
export const INVALID_LOGINS = [
  { name: 'unknown email', email: 'nobody@example.invalid', password: 'wrong-password-1' },
  { name: 'wrong password format', email: 'nobody@example.invalid', password: 'x' },
  { name: 'email without domain', email: 'not-an-email', password: 'wrong-password-1' },
];

export const AuthData = {
  /** Typed into the form to enable the button; never submitted. */
  unsubmittedLogin: { email: 'someone@example.invalid', password: 'some-password' },
  /** Any client error is acceptable for a rejected login; success (2xx) or a crash (5xx) is not. */
  rejectedStatusMin: 400,
  rejectedStatusMax: 499,
  unauthenticatedStatus: 401,
  /** The message the UI shows for a rejected login. */
  uiRejectedMessage: /invalid/i,
};
