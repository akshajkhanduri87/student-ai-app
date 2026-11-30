import { ChevronDown, CircleDot, SignalHigh, SignalLow, SignalMedium } from "lucide-react";
import { Fragment, type RefObject } from "react";
import { AssignmentActions } from "./assignment-actions";
import { SubjectLabel } from "./assignment-agenda";
import { statusLabels } from "./assignment-toolbar";
import { AnimatedCheckbox } from "./ui/animated-checkbox";
import { isAssignmentOverdue, type Assignment, type AssignmentView } from "../_lib/assignments";

const priorityIcons = { low: SignalLow, medium: SignalMedium, high: SignalHigh };
const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeZone: "UTC" });
const sectionNames = ["Overdue", "Due today", "Upcoming", "Completed"] as const;

function sectionName(item: Assignment, today: string) {
  if (item.status === "completed") return "Completed";
  if (isAssignmentOverdue(item, today)) return "Overdue";
  return item.dueDate === today ? "Due today" : "Upcoming";
}

type ListProps = {
  assignments: readonly Assignment[];
  today: string;
  view: AssignmentView;
  revealCompleted: boolean;
  portal: RefObject<HTMLDivElement | null>;
  onComplete: (assignment: Assignment) => void;
  onEdit: (assignment: Assignment, trigger: HTMLButtonElement) => void;
  onDelete: (assignment: Assignment) => void;
};

export function AssignmentList({ assignments, today, view, revealCompleted, portal, onComplete, onEdit, onDelete }: ListProps) {
  function renderRows(items: readonly Assignment[], label: string, dateIsGroupLabel = false) {
    return (
      <ul aria-label={label}>
        {items.map(item => {
          const completed = item.status === "completed";
          const PriorityIcon = priorityIcons[item.priority];

          return (
            <li key={item.id} className="assignments-row" data-status={item.status}>
              <AnimatedCheckbox checked={completed} label={item.title + " completed"} onChange={() => onComplete(item)} />
              <div className="assignments-task">
                <h4>{item.title}</h4>
                <div className="assignments-task-meta">
                  <SubjectLabel subject={item.subject} />
                  <time dateTime={item.dueDate} className={dateIsGroupLabel ? "sr-only" : "assignments-task-date"}>
                    <span className="sr-only">Due </span>{dateFormat.format(new Date(item.dueDate + "T00:00:00Z"))}
                  </time>
                  <span className="assignments-task-priority" data-priority={item.priority}>
                    <PriorityIcon size={15} aria-hidden />{item.priority}<span className="sr-only"> priority</span>
                  </span>
                  {item.status === "in-progress" && (
                    <span className="assignments-task-status"><CircleDot size={14} aria-hidden />{statusLabels[item.status]}</span>
                  )}
                </div>
              </div>
              <AssignmentActions item={item} onEdit={onEdit} onComplete={onComplete} onDelete={onDelete} portal={portal} />
            </li>
          );
        })}
      </ul>
    );
  }

  if (view !== "all") {
    const label = view === "completed" ? "Completed" : view === "overdue" ? "Overdue" : "Upcoming";
    return (
      <div className="assignments-task-groups">
        <h3 className="assignments-group-header" data-group={label}>{label} <span className="assignments-group-count">{assignments.length}</span></h3>
        {renderRows(assignments, label)}
      </div>
    );
  }

  return (
    <div className="assignments-task-groups">
      {sectionNames.map(name => {
        const items = assignments.filter(item => sectionName(item, today) === name);
        if (!items.length) return null;

        if (name === "Completed") {
          return (
            <details key={revealCompleted ? "completed-matches" : name} className="assignments-completed-group" open={revealCompleted || undefined}>
              <summary className="assignments-group-header">
                <span>Completed</span><span className="assignments-group-count">{items.length}</span>
                <ChevronDown size={16} aria-hidden />
              </summary>
              {renderRows(items, name)}
            </details>
          );
        }

        return (
          <Fragment key={name}>
            <h3 className="assignments-group-header" data-group={name}>{name} <span className="assignments-group-count">{items.length}</span></h3>
            {renderRows(items, name, name === "Due today")}
          </Fragment>
        );
      })}
    </div>
  );
}
