const STORAGE_KEY = "yogo_guest_ok";
const CHANGE_EVENT = "yogo-guest-enquiry";
let inMemoryGuestEnquiry = false;

export function markGuestEnquiryDone() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, "1");
  } catch {
    inMemoryGuestEnquiry = true;
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function hasGuestEnquiryDone(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    return inMemoryGuestEnquiry;
  }
}

export function subscribeToGuestEnquiry(callback: () => void) {
  function onStorage(event: StorageEvent) {
    if (event.key === STORAGE_KEY || event.key === null) callback();
  }

  window.addEventListener(CHANGE_EVENT, callback);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(CHANGE_EVENT, callback);
    window.removeEventListener("storage", onStorage);
  };
}
