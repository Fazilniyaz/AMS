/**
 * Where the session token lives on the device.
 *
 * It sits in localStorage and travels in the Authorization header rather than
 * in a cookie: the app and the API are two separate Vercel deployments on
 * different origins, and third-party cookies are already blocked by default in
 * Safari, so a cookie session would silently fail on a lot of phones.
 *
 * The trade-off is that a cross-site scripting hole could read the token. The
 * app renders no third-party script and no user-supplied HTML, so that surface
 * is small, and the token only ever unlocks this one shop's own bills.
 */

const KEY = "ams.session";

type Listener = (token: string | null) => void;
const listeners = new Set<Listener>();

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(KEY);
  } catch {
    // Private browsing can refuse storage entirely.
    return null;
  }
}

export function setToken(token: string) {
  try {
    window.localStorage.setItem(KEY, token);
  } catch {
    /* the session simply will not survive a reload */
  }
  for (const listen of listeners) listen(token);
}

export function clearToken() {
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    /* nothing to clear */
  }
  for (const listen of listeners) listen(null);
}

/** Fires on sign-in, sign-out, and an expiry noticed by the API layer. */
export function onTokenChange(listener: Listener): () => void {
  listeners.add(listener);

  // Signing out in one tab should sign out the others.
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) listener(e.newValue);
  };
  window.addEventListener("storage", onStorage);

  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}
