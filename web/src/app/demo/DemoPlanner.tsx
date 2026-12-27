"use client";

import { Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import {
  dateFromToday, dateIsValid, dueLabel, getAssignmentCounts, updateAssignments,
  useDemoAssignments, type DemoAssignment, type PlannerSnapshot,
} from "./planner-store";
import "./demo.css";

type Filter = "Open" | "Completed" | "All";

const filters: Filter[] = ["Open", "Completed", "All"];

function PlannerContent({ assignments, storageAvailable }: PlannerSnapshot) {
  const [filter, setFilter] = useState<Filter>("Open");
  const [notice, setNotice] = useState<{ text: string; removed?: DemoAssignment; addedDueDate?: string }>();
  const [formError, setFormError] = useState("");
  const removed = notice?.removed;
  const titleRef = useRef<HTMLInputElement>(null);
  const listHeading = useRef<HTMLHeadingElement>(null);
  const today = dateFromToday();
  const { open: openCount, upcoming, overdue, completed } = getAssignmentCounts(assignments, today, dateFromToday(6));
  const items = assignments
    .filter((item) => filter === "All" || item.done === (filter === "Completed"))
    .toSorted((first, second) => Number(first.done) - Number(second.done) || first.due.localeCompare(second.due));

  function addAssignment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    const title = String(fields.get("title") ?? "").trim();
    const subject = String(fields.get("subject") ?? "").trim();
    const due = String(fields.get("due") ?? "");

    if (!title || !dateIsValid(due)) {
      setFormError("Enter an assignment name and a valid due date.");
      if (!title) titleRef.current?.focus();
      return;
    }

    updateAssignments((current) => [...current, { id: crypto.randomUUID(), title, subject, due, done: false }]);
    if (filter === "Completed") setFilter("Open");
    setFormError("");
    setNotice({ text: "Assignment added.", addedDueDate: due });
    form.reset();
    titleRef.current?.focus();
  }

  function toggle(item: DemoAssignment, done: boolean) {
    updateAssignments((current) => current.map((entry) => entry.id === item.id ? { ...entry, done } : entry));
    setNotice({ text: done ? `Completed: ${item.title}.` : `Reopened: ${item.title}.` });
    if (filter !== "All") listHeading.current?.focus();
  }

  function remove(item: DemoAssignment) {
    updateAssignments((current) => current.filter((entry) => entry.id !== item.id));
    setNotice({ text: `Removed: ${item.title}.`, removed: item });
    listHeading.current?.focus();
  }

  function restore(item: DemoAssignment) {
    updateAssignments((current) => current.some((entry) => entry.id === item.id) ? current : [...current, item]);
    setNotice({ text: "Assignment restored." });
    listHeading.current?.focus();
  }

  return (
    <>
      {!storageAvailable ? <p className="demo-planner-warning" role="status">Browser storage is unavailable. Changes will last until you reload.</p> : null}
      <dl className="demo-planner-summary">
        <div><dt>Due in the next 7 days</dt><dd>{upcoming}</dd></div>
        <div><dt>Overdue</dt><dd data-overdue={overdue > 0 ? "" : undefined}>{overdue}</dd></div>
        <div><dt>Completed</dt><dd>{completed}</dd></div>
      </dl>
      <div className="demo-planner-columns">
        <section aria-labelledby="demo-list-title" className="demo-planner-list-section">
          <div className="demo-planner-section-header">
            <h2 id="demo-list-title" tabIndex={-1} ref={listHeading}>Your assignments <span>{openCount} open</span></h2>
            <div className="demo-planner-filters" role="group" aria-label="Filter assignments">
              {filters.map((option) => (
                <button key={option} type="button" aria-pressed={filter === option} onClick={() => setFilter(option)}>{option}</button>
              ))}
            </div>
          </div>
          <div className="demo-planner-notice">
            <span role="status">{notice?.text}</span>
            {removed ? <button type="button" onClick={() => restore(removed)}>Undo</button> : null}
            {notice?.addedDueDate ? (
              <Link className="text-link" href={`/?view=calendar&date=${notice.addedDueDate}`}>See on calendar</Link>
            ) : null}
          </div>
          {items.length ? (
            <ul className="demo-planner-assignment-list">
              {items.map((item) => (
                <li key={item.id} className="demo-planner-assignment">
                  <label className="demo-planner-assignment-label">
                    <input type="checkbox" checked={item.done} onChange={(event) => toggle(item, event.target.checked)} />
                    <span className="demo-planner-assignment-text">
                      <span className="demo-planner-assignment-title" data-done={item.done ? "" : undefined}>{item.title}</span>
                      <span className="demo-planner-assignment-meta">
                        {item.subject ? <span>{item.subject}</span> : null}
                        <time dateTime={item.due} data-overdue={!item.done && item.due < today ? "" : undefined}>
                          {item.done ? "Completed" : dueLabel(item.due, today)}
                        </time>
                      </span>
                    </span>
                  </label>
                  <button type="button" className="demo-planner-remove" aria-label={`Remove ${item.title}`} onClick={() => remove(item)}>
                    <Trash2 size={16} aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="demo-planner-empty">
              {filter === "Completed" ? "No completed assignments yet." : "Nothing on this list. Add an assignment to get started."}
            </p>
          )}
        </section>

        <section className="demo-planner-form-panel" aria-labelledby="demo-form-title">
          <h2 id="demo-form-title">Add an assignment</h2>
          <form onSubmit={addAssignment}>
            <label>Assignment name
              <input ref={titleRef} id="demo-assignment-name" name="title" placeholder="e.g. Read chapter 4" maxLength={100} required />
            </label>
            <label>Class <span>(optional)</span>
              <input name="subject" placeholder="e.g. English" maxLength={45} />
            </label>
            <label>Due date
              <input name="due" type="date" defaultValue={today} min="0001-01-01" max="9999-12-31" required />
            </label>
            {formError ? <p className="demo-planner-warning" role="alert">{formError}</p> : null}
            <button type="submit" className="demo-planner-add"><Plus size={17} aria-hidden="true" /> Add assignment</button>
          </form>
        </section>
      </div>
    </>
  );
}

export default function DemoPlanner() {
  const snapshot = useDemoAssignments();

  return (
    <main className="demo-planner-main" id="main-content" tabIndex={-1}>
      <header className="demo-planner-intro">
        <div>
          <h1>Assignment planner</h1>
          <p>Assignments appear in your calendar and are saved in this browser.</p>
        </div>
        {snapshot ? (
          <a href="#demo-assignment-name" className="demo-planner-new-link"><Plus size={16} aria-hidden="true" /> New assignment</a>
        ) : null}
      </header>
      {snapshot ? <PlannerContent {...snapshot} /> : <p role="status">Loading assignments…</p>}
    </main>
  );
}
