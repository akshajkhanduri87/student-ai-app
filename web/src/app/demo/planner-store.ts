"use client";

import { useSyncExternalStore } from "react";

export type DemoAssignment = {
  id: string;
  title: string;
  subject: string;
  due: string;
  done: boolean;
};

export type PlannerSnapshot = {
  assignments: DemoAssignment[];
  storageAvailable: boolean;
};

const storageKey = "student-workspace.demo.assignments.v1";
const updateEvent = "student-workspace:demo-updated";
const dueFormat = new Intl.DateTimeFormat(undefined, {
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

let cachedRaw: string | null | undefined;
let cachedSnapshot: PlannerSnapshot | undefined;
let starterAssignments: DemoAssignment[] | undefined;
let memoryOnly = false;

export function dateFromToday(offset = 0) {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export function dateIsValid(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith("0000-")) return false;
  const day = new Date(`${value}T12:00:00Z`);
  return !Number.isNaN(day.getTime()) && day.toISOString().slice(0, 10) === value;
}

function isAssignment(value: unknown): value is DemoAssignment {
  if (typeof value !== "object" || value === null) return false;
  const item = value as Partial<DemoAssignment>;
  return typeof item.id === "string"
    && typeof item.title === "string" && Boolean(item.title.trim())
    && typeof item.subject === "string"
    && typeof item.due === "string" && dateIsValid(item.due)
    && typeof item.done === "boolean";
}

function getStarterAssignments() {
  starterAssignments ??= [
    { id: "sample-history", title: "Outline the Cold War essay", subject: "History", due: dateFromToday(-1), done: false },
    { id: "sample-biology", title: "Draw a labeled cell diagram", subject: "Biology", due: dateFromToday(), done: false },
    { id: "sample-math", title: "Finish the quadratic practice set", subject: "Algebra", due: dateFromToday(2), done: false },
    { id: "sample-art", title: "Take three photos for the light study", subject: "Photography", due: dateFromToday(4), done: false },
    { id: "sample-reading", title: "Read chapter 3 and write a takeaway", subject: "English", due: dateFromToday(-2), done: true },
  ];
  return starterAssignments;
}

function getSnapshot(): PlannerSnapshot {
  if (memoryOnly && cachedSnapshot) return cachedSnapshot;
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (cachedSnapshot && raw === cachedRaw) return cachedSnapshot;
    let assignments = getStarterAssignments();
    if (raw !== null) {
      const value: unknown = JSON.parse(raw);
      if (Array.isArray(value)) assignments = value.filter(isAssignment);
    }
    cachedRaw = raw;
    return (cachedSnapshot = { assignments, storageAvailable: true });
  } catch {
    // A blocked store or invalid JSON should still leave the demo usable.
    memoryOnly = true;
    return (cachedSnapshot = {
      assignments: cachedSnapshot?.assignments ?? getStarterAssignments(),
      storageAvailable: false,
    });
  }
}

function subscribe(onChange: () => void) {
  function onStorage(event: StorageEvent) {
    if (event.key === storageKey || event.key === null) onChange();
  }
  window.addEventListener("storage", onStorage);
  window.addEventListener(updateEvent, onChange);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(updateEvent, onChange);
  };
}

export function updateAssignments(change: (current: DemoAssignment[]) => DemoAssignment[]) {
  const assignments = change(getSnapshot().assignments);
  if (!memoryOnly) {
    try {
      const raw = JSON.stringify(assignments);
      window.localStorage.setItem(storageKey, raw);
      cachedRaw = raw;
    } catch {
      memoryOnly = true;
    }
  }
  cachedSnapshot = { assignments, storageAvailable: !memoryOnly };
  window.dispatchEvent(new Event(updateEvent));
}

function getServerSnapshot() {
  return null;
}

export function dueLabel(due: string, today: string) {
  if (due === today) return "Due today";
  const label = dueFormat.format(new Date(`${due}T12:00:00Z`));
  return due < today ? `Overdue · ${label}` : `Due ${label}`;
}

export function useDemoAssignments() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function getAssignmentCounts(assignments: DemoAssignment[], today: string, upcomingLimit: string) {
  let upcoming = 0;
  let overdue = 0;
  let completed = 0;
  for (const item of assignments) {
    if (item.done) completed++;
    else if (item.due < today) overdue++;
    else if (item.due <= upcomingLimit) upcoming++;
  }
  return { upcoming, overdue, completed, open: assignments.length - completed };
}
