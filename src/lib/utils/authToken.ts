/**
 * Authentication tokens are HttpOnly cookies owned by the API.
 * Browser JavaScript must never read, persist, or attach JWTs.
 */
export function getAccessToken(): null {
  return null;
}

export function getRefreshToken(): null {
  return null;
}
