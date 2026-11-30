import { useId, useRef, useState } from "react";
import { CalendarDays, Check, ChevronLeft, ChevronRight, CircleDot, Pencil, Play, Plus } from "lucide-react";
import type { Assignment } from "../_lib/assignments";
import { MorphingDialogTrigger } from "./ui/morphing-dialog";

const monthDay = new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric", timeZone: "UTC" });
const weekday = new Intl.DateTimeFormat(undefined, { weekday: "short", timeZone: "UTC" });
const fullDate = new Intl.DateTimeFormat(undefined, { dateStyle: "full", timeZone: "UTC" });
const yearFormat = new Intl.DateTimeFormat(undefined, { year: "numeric", timeZone: "UTC" });

const subjectAliases = new Map([
  ["economics", "economics"], ["ap macroeconomics", "economics"], ["ap microeconomics", "economics"],
  ["chemistry", "chemistry"], ["honors chemistry", "chemistry"], ["ap chemistry", "chemistry"],
  ["mathematics", "mathematics"], ["math", "mathematics"], ["algebra 2", "mathematics"],
  ["english", "english"], ["history", "history"], ["ap world history", "history"], ["ap world", "history"],
]);
const fallbackTones = ["economics", "chemistry", "mathematics", "english", "history", "slate"];

function subjectTone(subject: string) {
  const normalized = subject.trim().toLowerCase();
  const known = subjectAliases.get(normalized);
  if (known) return known;

  let hash = 0;
  for (const char of normalized) hash = (Math.imul(hash, 31) + char.charCodeAt(0)) >>> 0;
  return fallbackTones[hash % fallbackTones.length];
}

export function SubjectLabel({ subject }: { subject: string }) {
  return <span className="assignments-subject-label" data-subject-tone={subjectTone(subject)}>{subject}</span>;
}

function offsetDate(base: string, offset: number) {
  const date = new Date(base + "T00:00:00Z");
  date.setUTCDate(date.getUTCDate() + offset);
  return date;
}

type AgendaProps = {
  assignments: readonly Assignment[];
  today: string;
  onAdvance: (assignment: Assignment) => void;
  onEdit: (assignment: Assignment, trigger: HTMLButtonElement) => void;
  onCreate: (dueDate: string, trigger: HTMLButtonElement) => void;
};

export function AssignmentAgenda({ assignments, today, onAdvance, onEdit, onCreate }: AgendaProps) {
  const [weekOffset, setWeekOffset] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const dayDetailsId = useId();
  const selectedButton = useRef<HTMLButtonElement>(null);
  const open = assignments.filter((item) => item.status !== "completed");
  const focus = open.find((item) => item.status === "in-progress") ?? open[0];
  const active = focus?.status === "in-progress";
  const byDay = new Map<string, Assignment[]>();
  for (const item of open) {
    const group = byDay.get(item.dueDate);
    if (group) group.push(item);
    else byDay.set(item.dueDate, [item]);
  }

  const days = Array.from({ length: 7 }, (_, offset) => {
    const date = offsetDate(today, weekOffset * 7 + offset);
    const key = date.toISOString().slice(0, 10);
    return { date, key, items: byDay.get(key) ?? [] };
  });
  const selectedDay = days.find(({ key }) => key === selected);
  const first = days[0].date;
  const last = days[6].date;
  const firstYear = yearFormat.format(first);
  const lastYear = yearFormat.format(last);
  const range = [monthDay.format(first), firstYear !== lastYear ? ", " + firstYear : "", " – ", monthDay.format(last), ", ", lastYear].join("");
  const entries = (selectedDay ? [selectedDay] : days).filter(({ items }) => items.length > 0);
  const deadlineCount = entries.reduce((count, day) => count + day.items.length, 0);
  const atWeekOverview = weekOffset === 0 && !selectedDay;
  const action = active ? "Mark complete" : "Start assignment";
  const ActionIcon = active ? Check : Play;

  function changeWeek(offset: number) {
    setWeekOffset(offset);
    setSelected(null);
  }

  return (
    <aside className="assignments-agenda" aria-label="Deadline planner and focus">
      <section className="assignments-week-panel" aria-labelledby="week-title">
        <div className="assignments-week-header">
          <div>
            <h2 id="week-title" tabIndex={-1}><CalendarDays size={20} aria-hidden /> Weekly deadlines</h2>
            <p aria-live="polite">{range}</p>
          </div>
          <div className="assignments-week-controls">
            <button type="button" aria-disabled={atWeekOverview} onClick={() => { if (!atWeekOverview) changeWeek(0); }}>Today</button>
            <div className="assignments-week-arrows">
              <button type="button" aria-label="Previous week" onClick={() => changeWeek(weekOffset - 1)}><ChevronLeft size={18} aria-hidden /></button>
              <button type="button" aria-label="Next week" onClick={() => changeWeek(weekOffset + 1)}><ChevronRight size={18} aria-hidden /></button>
            </div>
          </div>
        </div>
        <ol className="assignments-days" aria-label="Dates in this week">
          {days.map(({ date, key, items }) => (
            <li key={key}>
              <button ref={selected === key ? selectedButton : undefined} type="button" className="assignments-day" aria-current={key === today ? "date" : undefined}
                aria-pressed={selected === key} aria-controls={dayDetailsId}
                onClick={() => setSelected(selected === key ? null : key)}>
                <span aria-hidden className="assignments-weekday">{weekday.format(date)}</span>
                <time aria-hidden dateTime={key}>{date.getUTCDate()}</time>
                <span aria-hidden className="assignments-dots">
                  {items.slice(0, items.length > 3 ? 2 : 3).map((item) => <i key={item.id} data-subject-tone={subjectTone(item.subject)} />)}
                  {items.length > 3 && <span>{items.length > 11 ? "9+" : "+" + (items.length - 2)}</span>}
                </span>
                <span className="sr-only">{fullDate.format(date)}, {items.length} pending {items.length === 1 ? "assignment" : "assignments"}</span>
              </button>
            </li>
          ))}
        </ol>
        <div id={dayDetailsId} className="assignments-deadlines">
          <div className="assignments-deadlines-heading">
            <div>
              <h3>{selectedDay ? fullDate.format(selectedDay.date) : "Week overview"}</h3>
              <p role="status">{deadlineCount} {deadlineCount === 1 ? "deadline" : "deadlines"}</p>
            </div>
            {selectedDay && (
              <div className="assignments-day-actions">
                <button type="button" onClick={() => {
                  selectedButton.current?.focus();
                  setSelected(null);
                }}>Show week</button>
                <MorphingDialogTrigger origin="new-assignment-from-date" className="assignments-day-create"
                  onClick={event => onCreate(selectedDay.key, event.currentTarget)}
                  aria-label={"Add assignment for " + fullDate.format(selectedDay.date)}>
                  <Plus size={16} aria-hidden /> Add assignment
                </MorphingDialogTrigger>
              </div>
            )}
          </div>
          {entries.length ? (
            <ul className="assignments-deadline-list" aria-label="Pending deadlines">
              {entries.map(({ key, date, items }) => (
                <li key={key} className="assignments-deadline-group">
                  {!selectedDay && (
                    <time dateTime={key} data-today={key === today || undefined}>
                      <span>{key === today ? "Today" : weekday.format(date)}</span>
                      <strong>{monthDay.format(date)}</strong>
                    </time>
                  )}
                  <ul aria-label={fullDate.format(date)}>
                    {items.map(item => (
                      <li key={item.id} className="assignments-deadline-entry" data-subject-tone={subjectTone(item.subject)}>
                        <MorphingDialogTrigger origin={"deadline-" + item.id} className="assignments-deadline-card"
                          aria-label={"Edit " + item.title + ", " + item.subject}
                          onClick={event => onEdit(item, event.currentTarget)}>
                          <strong>{item.title}</strong><span>{item.subject}</span>
                          <Pencil size={14} aria-hidden />
                        </MorphingDialogTrigger>
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          ) : <p className="assignments-week-empty">{selectedDay ? "No deadlines on this date." : "No pending deadlines this week."}</p>}
        </div>
        {focus && (
          <section className="assignments-focus-panel" aria-labelledby="focus-title">
            <div>
              <h3 id="focus-title"><CircleDot size={15} aria-hidden />{active ? "In focus" : "Up next"}</h3>
              <p className="assignments-focus-title">{focus.title}</p>
              <div className="assignments-focus-meta">
                <SubjectLabel subject={focus.subject} />
                <span className={focus.dueDate < today ? "assignments-error" : undefined}>
                  {focus.dueDate < today ? "Overdue" : "Due"} <time dateTime={focus.dueDate}>{monthDay.format(offsetDate(focus.dueDate, 0))}</time>
                </span>
              </div>
            </div>
            <button type="button" className="assignments-focus-action" onClick={() => onAdvance(focus)} aria-label={action + ": " + focus.title}>
              <ActionIcon size={15} aria-hidden />{action}
            </button>
          </section>
        )}
      </section>
    </aside>
  );
}
