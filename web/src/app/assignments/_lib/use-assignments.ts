import { useState, useSyncExternalStore } from "react";
import { createAssignmentStore } from "./assignment-store";

export function useAssignments() {
  const [store] = useState(() => createAssignmentStore());
  const snapshot = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getServerSnapshot);

  return {
    ...snapshot,
    createAssignment: store.createAssignment,
    createAssignments: store.createAssignments,
    updateAssignment: store.updateAssignment,
    deleteAssignment: store.deleteAssignment,
  };
}
