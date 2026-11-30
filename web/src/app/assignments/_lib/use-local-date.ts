import { useSyncExternalStore } from "react";
import { getLocalDate } from "./assignments";

function subscribeToLocalDate(onDateChange: () => void) {
  let timer: number;

  function scheduleMidnight() {
    window.clearTimeout(timer);
    const now = new Date();
    const midnight = new Date(now);
    midnight.setHours(24, 0, 0, 0);
    timer = window.setTimeout(refreshDate, midnight.getTime() - now.getTime());
  }

  function refreshDate() {
    scheduleMidnight();
    onDateChange();
  }

  scheduleMidnight();
  window.addEventListener("focus", refreshDate);

  return () => {
    window.clearTimeout(timer);
    window.removeEventListener("focus", refreshDate);
  };
}

function getServerDate() {
  return null;
}

export function useLocalDate() {
  return useSyncExternalStore(subscribeToLocalDate, getLocalDate, getServerDate);
}
