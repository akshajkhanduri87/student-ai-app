import {
  type Assignment,
  type AssignmentErrors,
  type AssignmentInput,
  parseStoredAssignment,
  validateAssignmentInput,
} from "./assignments";

const storageKey = "student-ai:assignments";
const storageVersion = 1;
const invalidStorageMessage =
  "Some saved assignment data could not be read. The original data was kept. Changes will only last until you leave this page.";

type AssignmentStorage = Pick<Storage, "getItem" | "setItem">;

type Snapshot = {
  assignments: readonly Assignment[];
  isLoading: boolean;
  loadError: string | null;
  saveError: string | null;
};

type MutationResult =
  | { ok: true; saved: boolean }
  | { ok: false; message: string; errors?: AssignmentErrors };

type UndoableMutationResult = MutationResult & { undo?: () => MutationResult };

const initialSnapshot: Snapshot = {
  assignments: [],
  isLoading: true,
  loadError: null,
  saveError: null,
};

function decodeAssignments(raw: string | null): { assignments: Assignment[]; damaged: boolean } {
  if (raw === null) return { assignments: [], damaged: false };

  let payload: { version?: unknown; assignments?: unknown } | null;
  try {
    payload = JSON.parse(raw);
  } catch {
    return { assignments: [], damaged: true };
  }

  if (payload?.version !== storageVersion || !Array.isArray(payload.assignments)) {
    return { assignments: [], damaged: true };
  }

  const assignments: Assignment[] = [];
  const ids = new Set<string>();
  for (const entry of payload.assignments) {
    const assignment = parseStoredAssignment(entry);
    if (assignment && !ids.has(assignment.id)) {
      assignments.push(assignment);
      ids.add(assignment.id);
    }
  }

  return { assignments, damaged: assignments.length !== payload.assignments.length };
}

export function createAssignmentStore(getStorage: () => AssignmentStorage = () => window.localStorage) {
  let snapshot = initialSnapshot;
  // Undefined means that this session has no safely writable baseline.
  let savedRaw: string | null | undefined;
  const listeners = new Set<() => void>();

  function publish(next: Snapshot) {
    snapshot = next;
    for (const listener of listeners) listener();
  }

  function load() {
    try {
      const raw = getStorage().getItem(storageKey);
      const { assignments, damaged } = decodeAssignments(raw);
      if (!damaged) savedRaw = raw;

      publish({
        assignments,
        isLoading: false,
        loadError: damaged ? invalidStorageMessage : null,
        saveError: null,
      });
    } catch {
      publish({
        ...initialSnapshot,
        isLoading: false,
        loadError: "Browser storage is unavailable. Changes will only last until you leave this page.",
      });
    }
  }

  function commit(assignments: readonly Assignment[]): { ok: true; saved: boolean } {
    let saveError: string | null = null;

    if (savedRaw === undefined) {
      saveError = "Changes could not be saved to browser storage.";
    } else {
      try {
        const storage = getStorage();
        if (storage.getItem(storageKey) === savedRaw) {
          const raw = JSON.stringify({ version: storageVersion, assignments });
          storage.setItem(storageKey, raw);
          savedRaw = raw;
        } else {
          saveError = "Saved assignments changed outside this page. Your latest changes are only available here until you reload or leave.";
        }
      } catch {
        saveError = "Browser storage could not save your changes. They are only available until you leave this page.";
      }
    }

    publish({ ...snapshot, assignments, saveError });
    return { ok: true, saved: saveError === null };
  }

  function createAssignments(inputs: readonly AssignmentInput[]): MutationResult {
    if (snapshot.isLoading) return { ok: false, message: "Wait for assignments to load." };
    if (inputs.length === 0) return { ok: false, message: "Provide at least one assignment." };

    const now = new Date().toISOString();
    const additions: Assignment[] = [];
    for (const input of inputs) {
      const result = validateAssignmentInput(input);
      if (!result.ok) return { ok: false, message: "Check the assignment fields.", errors: result.errors };

      additions.push({ ...result.value, id: crypto.randomUUID(), createdAt: now, updatedAt: now });
    }

    return commit([...snapshot.assignments, ...additions]);
  }

  function updateAssignment(id: string, changes: Partial<AssignmentInput>): UndoableMutationResult {
    if (snapshot.isLoading) return { ok: false, message: "Wait for assignments to load." };

    const current = snapshot.assignments.find((assignment) => assignment.id === id);
    if (!current) return { ok: false, message: "Assignment could not be found." };

    const result = validateAssignmentInput({ ...current, ...changes });
    if (!result.ok) return { ok: false, message: "Check the assignment fields.", errors: result.errors };

    const updated: Assignment = {
      ...current,
      ...result.value,
      updatedAt: new Date(Math.max(Date.now(), Date.parse(current.updatedAt))).toISOString(),
    };

    const outcome = commit(snapshot.assignments.map((assignment) => assignment.id === id ? updated : assignment));
    if (current.status === "completed" || updated.status !== "completed") return outcome;

    return {
      ...outcome,
      undo() {
        // A later edit, reopening, or deletion invalidates this completion's undo.
        if (!snapshot.assignments.includes(updated)) {
          return { ok: false, message: "This assignment changed after completion." };
        }
        return updateAssignment(id, { status: current.status });
      },
    };
  }

  function deleteAssignment(id: string): UndoableMutationResult {
    if (snapshot.isLoading) return { ok: false, message: "Wait for assignments to load." };

    const index = snapshot.assignments.findIndex((assignment) => assignment.id === id);
    if (index < 0) {
      return { ok: false, message: "Assignment could not be found." };
    }

    const remaining = [...snapshot.assignments];
    const [removed] = remaining.splice(index, 1);
    const outcome = commit(remaining);
    let restored = false;
    return {
      ...outcome,
      undo() {
        if (restored || snapshot.assignments.some(assignment => assignment.id === id)) {
          return { ok: false, message: "This assignment has already been restored." };
        }
        restored = true;
        const assignments = [...snapshot.assignments];
        assignments.splice(index, 0, removed);
        return commit(assignments);
      },
    };
  }

  return {
    subscribe(listener: () => void) {
      listeners.add(listener);
      if (snapshot.isLoading) load();

      return () => { listeners.delete(listener); };
    },
    getSnapshot: () => snapshot,
    getServerSnapshot: () => initialSnapshot,
    createAssignment: (input: AssignmentInput) => createAssignments([input]),
    createAssignments,
    updateAssignment,
    deleteAssignment,
  };
}
