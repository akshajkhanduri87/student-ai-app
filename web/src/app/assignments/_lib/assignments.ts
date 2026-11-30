export const assignmentPriorities = ["low", "medium", "high"] as const;
export const assignmentStatuses = ["to-do", "in-progress", "completed"] as const;

export type AssignmentPriority = (typeof assignmentPriorities)[number];
export type AssignmentStatus = (typeof assignmentStatuses)[number];

export type AssignmentInput = {
  title: string;
  subject: string;
  description?: string;
  dueDate: string;
  priority: AssignmentPriority;
  status: AssignmentStatus;
};

export type Assignment = AssignmentInput & {
  readonly id: string;
  readonly createdAt: string;
  readonly updatedAt: string;
};

export type AssignmentErrors = Partial<Record<keyof AssignmentInput, string>>;

type ValidationResult =
  | { ok: true; value: AssignmentInput }
  | { ok: false; errors: AssignmentErrors };

export type AssignmentFilters = Partial<
  Pick<AssignmentInput, "subject" | "priority" | "status">
>;

export type AssignmentSort = "due-date" | "latest" | "priority" | "recent";

const priorityOrder: Record<AssignmentPriority, number> = {
  high: 0,
  medium: 1,
  low: 2,
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isOneOf<T extends string>(choices: readonly T[], value: unknown): value is T {
  return choices.some((choice) => choice === value);
}

export function isAssignmentDate(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith("0000-")) {
    return false;
  }

  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function isTimestamp(value: unknown): value is string {
  if (typeof value !== "string") return false;

  const date = new Date(value);
  return Number.isFinite(date.getTime()) && date.toISOString() === value;
}

export function validateAssignmentInput(input: unknown): ValidationResult {
  const fields = isRecord(input) ? input : {};
  const title = typeof fields.title === "string" ? fields.title.trim() : "";
  const subject = typeof fields.subject === "string" ? fields.subject.trim() : "";
  const { description, dueDate, priority, status } = fields;
  const validDescription = description === undefined || typeof description === "string";
  const validDate = isAssignmentDate(dueDate);
  const validPriority = isOneOf(assignmentPriorities, priority);
  const validStatus = isOneOf(assignmentStatuses, status);

  if (!title || !subject || !validDescription || !validDate || !validPriority || !validStatus) {
    return {
      ok: false,
      errors: {
        ...(!title && { title: "Enter an assignment title." }),
        ...(!subject && { subject: "Enter a subject." }),
        ...(!validDescription && { description: "Enter a text description." }),
        ...(!validDate && { dueDate: "Choose a valid due date." }),
        ...(!validPriority && { priority: "Choose a priority." }),
        ...(!validStatus && { status: "Choose a status." }),
      },
    };
  }

  return {
    ok: true,
    value: { title, subject, description: description?.trim() || undefined, dueDate, priority, status },
  };
}

export function parseStoredAssignment(value: unknown): Assignment | null {
  if (!isRecord(value)) return null;

  const { id, createdAt, updatedAt } = value;
  if (
    typeof id !== "string" || !id || id.trim() !== id ||
    !isTimestamp(createdAt) || !isTimestamp(updatedAt) ||
    Date.parse(updatedAt) < Date.parse(createdAt)
  ) {
    return null;
  }

  const result = validateAssignmentInput(value);
  return result.ok ? { ...result.value, id, createdAt, updatedAt } : null;
}

export function getLocalDate(date = new Date()): string {
  const year = String(date.getFullYear()).padStart(4, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export function isAssignmentOverdue(
  assignment: Pick<Assignment, "dueDate" | "status">,
  today: string,
): boolean {
  return assignment.status !== "completed" && assignment.dueDate < today;
}

export function filterAssignments(
  assignments: readonly Assignment[],
  filters: AssignmentFilters,
): Assignment[] {
  const subject = filters.subject?.trim().toLowerCase();

  return assignments.filter((assignment) =>
    (!subject || assignment.subject.toLowerCase() === subject) &&
    (!filters.priority || assignment.priority === filters.priority) &&
    (!filters.status || assignment.status === filters.status),
  );
}

export function sortAssignments(
  assignments: readonly Assignment[],
  sort: AssignmentSort = "due-date",
): Assignment[] {
  return [...assignments].sort((first, second) => {
    const byDueDate = first.dueDate.localeCompare(second.dueDate);
    const byPriority = priorityOrder[first.priority] - priorityOrder[second.priority];

    if (sort === "latest") return -byDueDate || byPriority;
    if (sort === "recent") return second.createdAt.localeCompare(first.createdAt) || byDueDate || byPriority;
    return sort === "priority" ? byPriority || byDueDate : byDueDate || byPriority;
  });
}

export const assignmentViews = [
  { id: "all", label: "All assignments" },
  { id: "upcoming", label: "Upcoming" },
  { id: "overdue", label: "Overdue" },
  { id: "completed", label: "Completed" },
] as const;

export type AssignmentView = (typeof assignmentViews)[number]["id"];

export function visibleAssignments(assignments: readonly Assignment[], today: string, view: AssignmentView,
  query: string, filters: AssignmentFilters, sort: AssignmentSort) {
  const needle = query.trim().toLowerCase();
  const matches = filterAssignments(assignments, filters).filter(item => {
    if (view === "overdue" && !isAssignmentOverdue(item, today)) return false;
    if (view === "completed" && item.status !== "completed") return false;
    if (view === "upcoming" && (item.status === "completed" || item.dueDate < today)) return false;
    return !needle || [item.title, item.subject, item.description].some(text => text?.toLowerCase().includes(needle));
  });
  return sortAssignments(matches, sort);
}
