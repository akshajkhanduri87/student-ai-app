"use client";

import { useId, useLayoutEffect, useRef, useState } from "react";
import { Plus } from "lucide-react";
import { getSampleAssignments } from "../_lib/assignment-samples";
import { assignmentViews, sortAssignments, visibleAssignments, type AssignmentFilters, type AssignmentSort, type AssignmentView, type Assignment } from "../_lib/assignments";
import { useAssignments } from "../_lib/use-assignments";
import { useLocalDate } from "../_lib/use-local-date";
import { AssignmentAgenda } from "./assignment-agenda";
import { AssignmentForm } from "./assignment-form";
import { AssignmentList } from "./assignment-list";
import { MorphingDialog, MorphingDialogTrigger } from "./ui/morphing-dialog";
import { ToastProvider, toastManager } from "./ui/toast";
import AnimatedTabs from "./ui/animated-tabs";
import { AssignmentToolbar } from "./assignment-toolbar";
import { WorkloadOverview, workloadCounts } from "./workload-overview";

type Editor = { mode: "create"; dueDate?: string } | { mode: "edit"; assignment: Assignment };

export function AssignmentsClient() {
  const { assignments, isLoading, loadError, saveError, createAssignment, createAssignments, updateAssignment, deleteAssignment } = useAssignments();
  const today = useLocalDate();
  const portal = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const primaryCreateButton = useRef<HTMLButtonElement>(null);
  const editorTrigger = useRef<HTMLButtonElement>(null);
  const [editor, setEditor] = useState<(Editor & { origin: string }) | null>(null);
  const ready = !isLoading && today !== null;

  const orderedAssignments = sortAssignments(assignments);
  const [view, setView] = useState<AssignmentView>("all");
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState<AssignmentFilters>({});
  const [sort, setSort] = useState<AssignmentSort>("due-date");
  const tabsId = useId();
  const panelId = tabsId + "-results";
  const results = today ? visibleAssignments(assignments, today, view, search, filters, sort) : [];
  const hasFilters = Boolean(search.trim() || filters.subject || filters.priority || filters.status);
  const allCompleted = assignments.length > 0 && assignments.every(item => item.status === "completed");
  const subjects = [...new Map(assignments.map(({ subject }) => [subject.toLowerCase(), subject])).values()].sort((a, b) => a.localeCompare(b));

  function resetView() {
    heading.current?.focus();
    setView("all");
    setSearch("");
    setFilters({});
  }

  function openEditor(nextEditor: Editor, trigger: HTMLButtonElement) {
    editorTrigger.current = trigger;
    setEditor({ ...nextEditor, origin: trigger.dataset.dialogOrigin ?? "new-assignment" });
  }

  useLayoutEffect(() => {
    if (editor || !editorTrigger.current) return;
    const trigger = editorTrigger.current;
    editorTrigger.current = null;
    if (trigger.isConnected) trigger.focus();
    else primaryCreateButton.current?.focus();
  }, [editor]);

  function notify(outcome: ReturnType<typeof updateAssignment>, message: string, assignmentTitle?: string) {
    if (outcome.ok) {
      const undo = outcome.undo;
      const isDeletion = message === "Assignment deleted";
      const toastId = toastManager.add({
        id: !outcome.saved && !undo ? "assignment-storage" : undefined,
        title: outcome.saved ? message : "Changes are only available in this tab.",
        description: outcome.saved ? (undo ? assignmentTitle : undefined) : message,
        type: outcome.saved ? "success" : "error",
        timeout: undo ? 12_000 : undefined,
        actionProps: undo ? {
          children: "Undo",
          "aria-label": `Undo ${isDeletion ? "deletion" : "completion"}${assignmentTitle ? " of " + assignmentTitle : ""}`,
          onClick: event => {
            if (event.currentTarget === document.activeElement) heading.current?.focus({ preventScroll: true });
            toastManager.close(toastId);
            notify(undo(), isDeletion ? "Assignment restored" : "Completion undone");
          },
        } : undefined,
      });
    } else if (!outcome.errors) {
      toastManager.add({ title: outcome.message, type: "error" });
    }
    return outcome;
  }

  function toggle(item: Assignment, fromList = false) {
    const reopen = item.status === "completed";
    const status = reopen ? "to-do" : "completed";
    const rowLosesFocus = results.some(result => result.id === item.id) && today &&
      !visibleAssignments([{ ...item, status }], today, view, search, filters, sort).length;
    const result = notify(updateAssignment(item.id, { status }), reopen ? "Assignment reopened" : "Assignment completed", item.title);
    if (result.ok && fromList && (rowLosesFocus || view === "all")) heading.current?.focus();
  }

  function editAssignment(item: Assignment, trigger: HTMLButtonElement) {
    openEditor({ mode: "edit", assignment: item }, trigger);
  }

  function advanceFocus(item: Assignment) {
    if (item.status !== "in-progress") {
      notify(updateAssignment(item.id, { status: "in-progress" }), "Assignment started");
      return;
    }
    toggle(item);
    if (assignments.every(other => other.id === item.id || other.status === "completed")) {
      heading.current?.focus();
    }
  }

  function confirmDelete(item: Assignment) {
    if (window.confirm('Delete “' + item.title + '”? This removes it from your assignments.')) {
      notify(deleteAssignment(item.id), "Assignment deleted", item.title);
      heading.current?.focus();
    }
  }

  return (
    <ToastProvider>
      <MorphingDialog>
        <div ref={portal} />
        <header className="assignments-header">
          <h1>Assignments</h1>
          <MorphingDialogTrigger origin="new-assignment" ref={primaryCreateButton} type="button" disabled={!ready} aria-haspopup="dialog"
            onClick={(event) => openEditor({ mode: "create" }, event.currentTarget)} className="assignments-primary">
            <Plus size={16} aria-hidden />New assignment
          </MorphingDialogTrigger>
        </header>
        <WorkloadOverview counts={ready ? workloadCounts(assignments, today) : null} />
        <div className="assignments-columns">
          <section aria-labelledby="assignment-list-title" className="assignments-sheet">
            <div className="assignments-sheet-heading">
              <h2 ref={heading} tabIndex={-1} id="assignment-list-title" className="assignments-list-title">Coursework</h2>
              {ready && <a className="assignments-planner-link" href="#week-title">Weekly planner</a>}
            </div>
            <AnimatedTabs tabs={[...assignmentViews]} activeTab={view} layoutId={tabsId} panelId={panelId}
              onChange={id => setView(id as AssignmentView)} />
            <AssignmentToolbar subjects={subjects} search={search} onSearch={setSearch} filters={filters}
              onFilters={setFilters} sort={sort} onSort={setSort} />
            <div role="tabpanel" tabIndex={0} id={panelId} aria-labelledby={tabsId + "-tab-" + view}>
              <span role="status" className="sr-only">{ready && results.length + " matching assignments"}</span>
              {loadError && <p role="status" className="assignments-warning text-sm">{loadError}</p>}
              {saveError && !editor && <p className="assignments-error text-sm">{saveError}</p>}
              {!ready ? (
                <p role="status" className="assignments-empty">Loading assignments…</p>
              ) : results.length > 0 ? (
                <>
                  {allCompleted && view === "all" && !hasFilters && <p className="assignments-all-complete">All assignments are complete.</p>}
                  <AssignmentList portal={portal} assignments={results} view={view} today={today}
                    revealCompleted={hasFilters} onComplete={item => toggle(item, true)}
                    onEdit={editAssignment} onDelete={confirmDelete} />
                </>
              ) : assignments.length > 0 ? (
                <div className="assignments-empty">
                  <h3>{hasFilters ? "No matching assignments" : view === "upcoming" ? "No upcoming assignments" : view === "overdue" ? "No overdue assignments" : "No completed assignments"}</h3>
                  {hasFilters ? <button type="button" className="assignments-empty-link" onClick={resetView}>Reset view and filters</button> :
                    <button type="button" className="assignments-empty-link" onClick={() => {
                      setView(allCompleted ? "completed" : "all");
                      heading.current?.focus();
                    }}>{allCompleted ? "View completed assignments" : "View all assignments"}</button>}
                </div>
              ) : (
                <div className="assignments-empty">
                  <h3 className="text-lg font-semibold">{loadError ? "No readable assignments" : "No assignments yet"}</h3>
                  {loadError === null && (
                    <>
                      <p className="assignments-muted text-sm">Add an assignment to start tracking deadlines.</p>
                      {process.env.NODE_ENV === "development" && (
                        <button type="button" className="assignments-empty-link"
                          onClick={() => { notify(createAssignments(getSampleAssignments()), "Sample assignments loaded"); heading.current?.focus(); }}>
                        Load sample assignments
                        </button>
                      )}
                    </>
                  )}
                </div>
              )}
            </div>
          </section>
          {ready && (
            <AssignmentAgenda
              assignments={orderedAssignments}
              today={today}
              onAdvance={advanceFocus}
              onEdit={editAssignment}
              onCreate={(dueDate, trigger) => openEditor({ mode: "create", dueDate }, trigger)}
            />
          )}
        </div>
        {editor && (
          <AssignmentForm
            {...editor}
            subjects={subjects}
            onSubmit={input => {
              if (editor.mode === "create") return notify(createAssignment(input), "Assignment created");
              const outcome = updateAssignment(editor.assignment.id, input);
              return notify(outcome, outcome.undo ? "Assignment completed" : "Assignment updated", input.title);
            }}
            onDismiss={() => setEditor(null)}
          />
        )}
      </MorphingDialog>
    </ToastProvider>
  );
}
