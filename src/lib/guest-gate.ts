const STORAGE_KEY = "yogo_guest_ok";

export function markGuestEnquiryDone() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, "1");
  } catch {
    // ignore storage errors
  }
}

export function hasGuestEnquiryDone(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}
