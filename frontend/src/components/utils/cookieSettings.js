export const OPEN_COOKIE_SETTINGS = "dc:open-cookie-settings";
export const openCookieSettings = () => window.dispatchEvent(new Event(OPEN_COOKIE_SETTINGS));
