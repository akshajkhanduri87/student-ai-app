"use client";

import { ArrowRight, CalendarDays, Check, ChevronLeft, ChevronRight, Plus, Search } from "lucide-react";
import Link from "next/link";
import { useRef, useState, type ReactNode } from "react";
import {
  dateFromToday, dateIsValid, dueLabel, getAssignmentCounts, updateAssignments, useDemoAssignments,
  type DemoAssignment,
} from "./planner-store";
import "./assignment-views.css";

const fullDate = new Intl.DateTimeFormat(undefined, {
  weekday: "long", month: "long", day: "numeric", timeZone: "UTC",
});
const shortDate = new Intl.DateTimeFormat(undefined, {
  month: "short", day: "numeric", timeZone: "UTC",
});
const monthName = new Intl.DateTimeFormat(undefined, {
  month: "long", year: "numeric", timeZone: "UTC",
});
const weekday = new Intl.DateTimeFormat(undefined, { weekday: "short", timeZone: "UTC" });
const filters = ["All", "Upcoming", "Overdue", "Completed"] as const;
type CourseworkFilter = (typeof filters)[number];
const weekdays = [
  ["Mon", "Monday"], ["Tue", "Tuesday"], ["Wed", "Wednesday"], ["Thu", "Thursday"],
  ["Fri", "Friday"], ["Sat", "Saturday"], ["Sun", "Sunday"],
];

function atUtcNoon(date: string) {
  return new Date(`${date}T12:00:00Z`);
}

function monthOffset(month: string, offset: number) {
  const date = atUtcNoon(`${month}-01`);
  date.setUTCMonth(date.getUTCMonth() + offset);
  return date.toISOString().slice(0, 7);
}

function getMonthDays(month: string) {
  const first = atUtcNoon(`${month}-01`);
  // Convert the weekday so Monday starts the calendar.
  const offset = (first.getUTCDay() + 6) % 7;
  const last = atUtcNoon(`${month}-01`);
  last.setUTCMonth(last.getUTCMonth() + 1, 0);
  return Array.from({ length: offset + last.getUTCDate() }, (_, index) =>
    index < offset ? null : `${month}-${String(index - offset + 1).padStart(2, "0")}`,
  );
}

function AssignmentList({
  items, today, empty,
}: {
  items: DemoAssignment[];
  today: string;
  empty: string;
}) {
  if (!items.length) return <p className="muted py-3">{empty}</p>;

  return (
    <ol className="deadline-list">
      {items.map(({ id, title, subject, due, done }) => (
        <li key={id}>
          <div className="deadline-name">
            <p>{title}</p>
            {subject ? <span>{subject}</span> : null}
          </div>
          <time className="deadline-time" dateTime={due}>
            <strong
              data-today={!done && due === today ? "" : undefined}
              data-overdue={!done && due < today ? "" : undefined}
            >
              {done ? "Completed" : dueLabel(due, today)}
            </strong>
            {done || due === today ? <span>{shortDate.format(atUtcNoon(due))}</span> : null}
          </time>
        </li>
      ))}
    </ol>
  );
}

function sortedByDue(assignments: DemoAssignment[]) {
  return assignments.toSorted((first, second) => first.due.localeCompare(second.due));
}

function courseworkStatus(item: DemoAssignment, today: string) {
  if (item.done) return "Completed";
  return item.due < today ? "Overdue" : "Upcoming";
}

function Coursework({ assignments, today }: { assignments: DemoAssignment[]; today: string }) {
  const [filter, setFilter] = useState<CourseworkFilter>("All");
  const [query, setQuery] = useState("");
  const [announcement, setAnnouncement] = useState("");
  const activeFilter = useRef<HTMLButtonElement>(null);
  const search = query.trim().toLowerCase();
  const statusGroups = ["Overdue", "Upcoming", "Completed"] as const;
  const matching = sortedByDue(assignments.filter((item) =>
    (filter === "All" || courseworkStatus(item, today) === filter)
    && `${item.title} ${item.subject}`.toLowerCase().includes(search),
  ));

  return (
    <section className="coursework-sheet" aria-labelledby="coursework-title">
      <div className="coursework-heading"><h2 id="coursework-title">Coursework</h2></div>
      <div className="coursework-tools">
        <div className="coursework-filters" role="group" aria-label="Filter coursework">
          {filters.map((option) => (
            <button key={option} type="button" ref={filter === option ? activeFilter : null} aria-pressed={filter === option} onClick={() => {
              setFilter(option);
              setAnnouncement("");
            }}>
              {option}
            </button>
          ))}
        </div>
        <label className="coursework-search">
          <Search size={17} aria-hidden="true" />
          <span className="sr-only">Search coursework</span>
          <input type="search" placeholder="Find an assignment…" value={query} onChange={(event) => {
            setQuery(event.target.value);
            setAnnouncement("");
          }} />
        </label>
      </div>
      <p className="sr-only" role="status">{announcement || `${matching.length} matching assignments`}</p>
      {matching.length ? statusGroups.map((status) => {
        const items = matching.filter((item) => courseworkStatus(item, today) === status);
        if (!items.length) return null;
        return (
          <div className="coursework-group" key={status}>
            <h3>{status} <span>{items.length}</span></h3>
            <ul>
              {items.map((item) => (
                <li className="coursework-row" key={item.id}>
                  <button
                    className="coursework-toggle"
                    type="button"
                    aria-label={`${item.done ? "Reopen" : "Complete"} ${item.title}`}
                    onClick={() => {
                      // Rows move between groups after a status change. Keep a keyboard focus target.
                      activeFilter.current?.focus();
                      updateAssignments((current) => current.map((entry) =>
                        entry.id === item.id ? { ...entry, done: !entry.done } : entry,
                      ));
                      setAnnouncement(`${item.title} ${item.done ? "reopened" : "completed"}.`);
                    }}
                  >
                    <span>{item.done ? <Check size={14} aria-hidden="true" /> : null}</span>
                  </button>
                  <div className="coursework-name">
                    <p>{item.title}</p>
                    {item.subject ? <span>{item.subject}</span> : null}
                  </div>
                  <time className="coursework-date" data-status={status} dateTime={item.due}>
                    {item.done ? shortDate.format(atUtcNoon(item.due)) : dueLabel(item.due, today)}
                  </time>
                </li>
              ))}
            </ul>
          </div>
        );
      }) : <p className="notebook-empty">{search ? "No assignments match your search." : filter === "All" ? "No assignments yet. Add one to get started." : `No ${filter.toLowerCase()} assignments.`}</p>}
    </section>
  );
}

function WeeklyDeadlines({ assignments, today }: { assignments: DemoAssignment[]; today: string }) {
  const [weekOffset, setWeekOffset] = useState(0);
  const [selected, setSelected] = useState<string>();
  const mondayOffset = (atUtcNoon(today).getUTCDay() + 6) % 7;
  const days = weekdays.map((_, index) => dateFromToday(weekOffset * 7 - mondayOffset + index));
  const open = assignments.filter((item) => !item.done);
  const visible = sortedByDue(open.filter((item) => selected ? item.due === selected : days.includes(item.due)));
  const range = `${shortDate.format(atUtcNoon(days[0]))} – ${shortDate.format(atUtcNoon(days[6]))}`;
  const calendarDate = selected ?? (weekOffset ? days[3].slice(0, 7) : undefined);

  function changeWeek(offset: number) {
    setWeekOffset(offset);
    setSelected(undefined);
  }

  return (
    <section className="week-sheet" aria-labelledby="week-title">
      <div className="week-heading">
        <CalendarDays size={20} aria-hidden="true" />
        <h2 id="week-title">Weekly deadlines</h2>
      </div>
      <div className="week-toolbar">
        <p aria-live="polite">{range}</p>
        <div>
          <button type="button" onClick={() => changeWeek(0)}>This week</button>
          <button type="button" aria-label="Previous week" onClick={() => changeWeek(weekOffset - 1)}><ChevronLeft size={17} aria-hidden="true" /></button>
          <button type="button" aria-label="Next week" onClick={() => changeWeek(weekOffset + 1)}><ChevronRight size={17} aria-hidden="true" /></button>
        </div>
      </div>
      <div className="week-days" role="group" aria-label="Filter deadlines by day">
        {days.map((day) => {
          const date = atUtcNoon(day);
          const count = open.filter((item) => item.due === day).length;
          return (
            <button
              key={day}
              type="button"
              aria-current={day === today ? "date" : undefined}
              aria-pressed={day === selected}
              aria-label={`${fullDate.format(date)}, ${count} ${count === 1 ? "deadline" : "deadlines"}`}
              onClick={() => setSelected(day === selected ? undefined : day)}
            >
              <span>{weekday.format(date)}</span>
              <strong>{date.getUTCDate()}</strong>
              <span className="week-dot" data-has-deadline={count ? "" : undefined} aria-hidden="true" />
            </button>
          );
        })}
      </div>
      <h3 className="week-agenda-label" aria-live="polite">{selected ? fullDate.format(atUtcNoon(selected)) : "Week overview"}</h3>
      {visible.length ? (
        <ul className="week-agenda">
          {visible.map((item) => (
            <li key={item.id}>
              <time dateTime={item.due}>{shortDate.format(atUtcNoon(item.due))}</time>
              <div><p>{item.title}</p>{item.subject ? <span>{item.subject}</span> : null}</div>
            </li>
          ))}
        </ul>
      ) : <p className="week-empty">No open assignments {selected ? "on this day" : "this week"}.</p>}
      <Link className="text-link week-calendar-link" href={calendarDate ? `/?view=calendar&date=${calendarDate}` : "/?view=calendar"}>
        Open full calendar <ArrowRight size={15} aria-hidden="true" />
      </Link>
    </section>
  );
}

export function LiveOverview({ children }: { children: ReactNode }) {
  const snapshot = useDemoAssignments();
  const today = dateFromToday();
  const stats = snapshot ? getAssignmentCounts(snapshot.assignments, today, dateFromToday(6)) : null;
  const summary = [
    { id: "open", label: "Open", value: stats?.open, detail: "Still to do" },
    { id: "upcoming", label: "Next 7 days", value: stats?.upcoming, detail: "Upcoming" },
    { id: "overdue", label: "Overdue", value: stats?.overdue, detail: "Past due" },
    { id: "completed", label: "Completed", value: stats?.completed, detail: "All time" },
  ];

  return (
    <div className="notebook-overview">
      <header className="notebook-header">
        <div>
          <h1>Assignments</h1>
          <p>
            <span>Hi, Jamie.</span>
            {snapshot ? <time dateTime={today}>{fullDate.format(atUtcNoon(today))}</time> : null}
            <span>Demo workspace</span>
          </p>
        </div>
        <Link className="notebook-add" href="/demo#demo-form-title"><Plus size={18} aria-hidden="true" /> New assignment</Link>
      </header>
      <section className="notebook-summary" aria-label="Demo assignment totals">
        <dl>
          {summary.map(({ id, label, value, detail }) => (
            <div key={id} data-stat={id}>
              <dt>{label}</dt>
              <dd><strong>{value ?? "—"}</strong><span>{detail}</span></dd>
            </div>
          ))}
        </dl>
      </section>
      {snapshot ? (
        <div className="notebook-columns">
          <Coursework assignments={snapshot.assignments} today={today} />
          <div className="notebook-context">
            <WeeklyDeadlines assignments={snapshot.assignments} today={today} />
            {children}
          </div>
        </div>
      ) : <p className="muted" role="status">Loading coursework…</p>}
    </div>
  );
}

export function SyncedAssignmentPreview() {
  const snapshot = useDemoAssignments();

  return (
    <section className="panel" aria-labelledby="synced-list-title">
      <div className="panel-heading"><h2 id="synced-list-title">Planner assignments</h2></div>
      {snapshot ? (
        <AssignmentList items={sortedByDue(snapshot.assignments)} today={dateFromToday()} empty="No assignments in the planner yet." />
      ) : <p className="muted" role="status">Loading assignments…</p>}
    </section>
  );
}

function CalendarContent({ initialDate, assignments }: { initialDate?: string; assignments: DemoAssignment[] }) {
  const today = dateFromToday();
  const [scope, setScope] = useState<"month" | "all" | { date: string }>(
    initialDate && dateIsValid(initialDate) ? { date: initialDate } : "month",
  );
  const selectedDate = typeof scope === "object" ? scope.date : undefined;
  const [month, setMonth] = useState(() => {
    if (initialDate && dateIsValid(`${initialDate}-01`)) return initialDate;
    return (selectedDate ?? today).slice(0, 7);
  });
  const monthLabel = monthName.format(atUtcNoon(`${month}-01`));
  const counts = new Map<string, number>();
  for (const item of assignments) counts.set(item.due, (counts.get(item.due) ?? 0) + 1);
  const visibleItems = sortedByDue(selectedDate
    ? assignments.filter((item) => item.due === selectedDate)
    : scope === "all" ? assignments : assignments.filter((item) => item.due.startsWith(month)));

  function navigateMonth(offset: number) {
    setMonth((current) => monthOffset(current, offset));
    setScope("month");
  }

  return (
    <div className="calendar-layout">
      <section className="panel" aria-labelledby="calendar-month-title">
        <div className="panel-heading calendar-header">
          <h2 id="calendar-month-title" aria-live="polite">{monthLabel}</h2>
          <div className="calendar-actions">
            <button className="icon-button" type="button" aria-label="Previous month" disabled={month === "0001-01"} onClick={() => navigateMonth(-1)}>
              <ChevronLeft size={18} aria-hidden="true" />
            </button>
            <button className="calendar-text-button" type="button" onClick={() => {
              setMonth(today.slice(0, 7));
              setScope({ date: today });
            }}>Today</button>
            <button className="icon-button" type="button" aria-label="Next month" disabled={month === "9999-12"} onClick={() => navigateMonth(1)}>
              <ChevronRight size={18} aria-hidden="true" />
            </button>
          </div>
        </div>
        <a className="skip-link" href="#calendar-agenda-title">Skip calendar grid</a>
        <div className="calendar-grid">
          {weekdays.map(([short, full]) => <abbr className="calendar-weekday" title={full} key={full}>{short}</abbr>)}
          {getMonthDays(month).map((date, index) => {
            if (!date) return <span key={`blank-${index}`} aria-hidden="true" />;
            const count = counts.get(date) ?? 0;
            const dateName = fullDate.format(atUtcNoon(date));
            const countLabel = count === 1 ? "1 assignment" : `${count} assignments`;

            return (
              <button
                className="calendar-day"
                type="button"
                key={date}
                aria-label={`${dateName}, ${countLabel}`}
                aria-current={date === today ? "date" : undefined}
                aria-pressed={date === selectedDate}
                onClick={() => setScope({ date })}
              >
                <span>{Number(date.slice(8))}</span>
                {count ? <span className="calendar-count" aria-hidden="true">{count}</span> : null}
              </button>
            );
          })}
        </div>
      </section>

      <section className="panel" aria-labelledby="calendar-agenda-title">
        <div className="panel-heading">
          <h2 id="calendar-agenda-title" aria-live="polite" tabIndex={-1}>
            {selectedDate ? fullDate.format(atUtcNoon(selectedDate)) : scope === "all" ? "All assignments" : `Assignments in ${monthLabel}`}
          </h2>
          <div className="calendar-actions">
            {scope !== "month" ? (
              <button className="calendar-text-button" type="button" onClick={() => setScope("month")}>Show month</button>
            ) : null}
            {scope !== "all" ? (
              <button className="calendar-text-button" type="button" onClick={() => setScope("all")}>All dates</button>
            ) : null}
          </div>
        </div>
        <AssignmentList items={visibleItems} today={today} empty="No assignments due on these dates." />
        <Link className="text-link" href="/demo">Open assignment planner <ArrowRight size={14} aria-hidden="true" /></Link>
      </section>
    </div>
  );
}

export function CalendarAgenda({ initialDate }: { initialDate?: string }) {
  const snapshot = useDemoAssignments();
  return snapshot
    ? <CalendarContent initialDate={initialDate} assignments={snapshot.assignments} />
    : <p className="muted" role="status">Loading calendar…</p>;
}
