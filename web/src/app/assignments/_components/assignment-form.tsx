import { CircleCheck, CircleDashed, CircleDot, X } from "lucide-react";
import { Combobox, ComboboxInput, ComboboxItem, ComboboxList, ComboboxPopup } from "./ui/combobox";
import { DatePicker } from "./ui/date-picker";
import { AnimatedBackground } from "./ui/animated-background";
import { MorphingDialogContainer, MorphingDialogContent } from "./ui/morphing-dialog";
import { type FormEvent, type ReactNode, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import {
  assignmentPriorities,
  assignmentStatuses,
  type Assignment,
  type AssignmentErrors,
  type AssignmentInput,
  validateAssignmentInput,
} from "../_lib/assignments";
import type { useAssignments } from "../_lib/use-assignments";

type SaveResult = ReturnType<ReturnType<typeof useAssignments>["createAssignment"]>;
type AssignmentFormProps = {
  origin: string;
  subjects: readonly string[];
  onSubmit: (input: AssignmentInput) => SaveResult;
  onDismiss: () => void;
} & ({ mode: "create"; dueDate?: string } | { mode: "edit"; assignment: Assignment });

const defaults: AssignmentInput = {
  title: "",
  subject: "",
  dueDate: "",
  priority: "medium",
  status: "to-do",
  description: "",
};

const fields = ["title", "subject", "dueDate", "priority", "status", "description"] as const;

const statusOptions = {
  "to-do": { label: "To do", icon: CircleDashed },
  "in-progress": { label: "In progress", icon: CircleDot },
  completed: { label: "Completed", icon: CircleCheck },
};

const fieldControl = "assignments-field w-full min-w-0";
const buttonFocus = "focus-visible:outline-2 focus-visible:outline-offset-2";
const secondaryButton = "assignments-secondary " + buttonFocus;
const primaryButton = "assignments-primary";

function FormField({ id, label, error, children }: {
  id: string;
  label: ReactNode;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div className="min-w-0 space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium">{label}</label>
      {children}
      {error && <p id={id + "-error"} className="text-sm assignments-error">{error}</p>}
    </div>
  );
}

export function AssignmentForm(props: AssignmentFormProps) {
  const { mode, subjects, onSubmit, onDismiss } = props;
  const initial = mode === "edit" ? props.assignment : { ...defaults, dueDate: props.dueDate ?? defaults.dueDate };
  const id = useId();
  const [draft, setDraft] = useState<AssignmentInput>(() => ({
    title: initial.title, subject: initial.subject, dueDate: initial.dueDate,
    priority: initial.priority, status: initial.status, description: initial.description ?? "",
  }));
  const [portal, setPortal] = useState<HTMLDivElement | null>(null);
  const typed = draft.subject.trim();
  const subjectItems = subjects.some(subject => subject.toLowerCase() === typed.toLowerCase()) || !typed
    ? subjects : [...subjects, typed];
  const { priority, status } = draft;
  const formRef = useRef<HTMLFormElement>(null);
  const titleRef = useRef<HTMLInputElement>(null);
  const keepEditingRef = useRef<HTMLButtonElement>(null);
  const previousFocus = useRef<HTMLElement | null>(null);
  const invalidField = useRef<keyof AssignmentInput | null>(null);
  const closing = useRef(false);
  const [visible, setVisible] = useState(true);
  const dirty = visible && fields.some(name => (draft[name] ?? "") !== (initial[name] ?? ""));
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const [errors, setErrors] = useState<AssignmentErrors>({});
  const [submitError, setSubmitError] = useState("");
  useLayoutEffect(() => {
    if (confirmDiscard) {
      keepEditingRef.current?.focus();
    } else if (previousFocus.current) {
      const target = previousFocus.current.isConnected ? previousFocus.current : titleRef.current;
      previousFocus.current = null;
      target?.focus();
    }
  }, [confirmDiscard]);

  useLayoutEffect(() => {
    const name = invalidField.current;
    if (!name) return;
    invalidField.current = null;
    document.getElementById(id + "-" + name)?.focus();
  }, [errors, id]);

  useEffect(() => {
    if (!dirty) return;
    function warnBeforeLeaving(event: BeforeUnloadEvent) {
      event.preventDefault();
      event.returnValue = true;
    }
    window.addEventListener("beforeunload", warnBeforeLeaving);
    return () => window.removeEventListener("beforeunload", warnBeforeLeaving);
  }, [dirty]);

  function inputProps(name: keyof AssignmentInput) {
    const fieldId = id + "-" + name;
    return {
      id: fieldId,
      name,
      "aria-invalid": errors[name] ? true : undefined,
      "aria-describedby": errors[name] ? fieldId + "-error" : undefined,
    };
  }

  function change<K extends keyof AssignmentInput>(name: K, value: AssignmentInput[K]) {
    const next = { ...draft, [name]: value };
    setDraft(next);
    if (submitError) setSubmitError("");
    if (Object.keys(errors).length) {
      const result = validateAssignmentInput(next);
      setErrors(result.ok ? {} : result.errors);
    }
  }

  function beginClose() {
    closing.current = true;
    setVisible(false);
  }

  function requestClose() {
    const form = formRef.current;
    if (closing.current || confirmDiscard || !form) return;
    if (dirty) {
      previousFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      setConfirmDiscard(true);
    } else {
      beginClose();
    }
  }

  function keepEditing() {
    setConfirmDiscard(false);
  }

  function showFieldErrors(nextErrors: AssignmentErrors) {
    invalidField.current = fields.find((name) => nextErrors[name]) ?? null;
    setErrors(nextErrors);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (closing.current || confirmDiscard) return;

    const result = validateAssignmentInput(draft);
    if (!result.ok) {
      showFieldErrors(result.errors);
      return;
    }

    const outcome = onSubmit(result.value);
    if (outcome.ok) {
      beginClose();
    } else if (outcome.errors) {
      showFieldErrors(outcome.errors);
    } else {
      setSubmitError(outcome.message);
    }
  }

  const title = mode === "create" ? "New assignment" : "Edit assignment";

  return (
    <MorphingDialogContainer labelledBy={id + "-heading"} initialFocus={() => titleRef.current?.focus()}
      onCancel={() => { if (confirmDiscard) keepEditing(); else requestClose(); }}>
      <div ref={setPortal} />
      <MorphingDialogContent origin={props.origin} closing={!visible} onDismiss={onDismiss}>
        <form ref={formRef} noValidate autoComplete="off"
          onSubmit={handleSubmit}
          onKeyDown={(event) => {
            if (event.key === "Enter" && (event.metaKey || event.ctrlKey) && !event.nativeEvent.isComposing) {
              event.preventDefault();
              if (!event.repeat && !confirmDiscard && !closing.current) event.currentTarget.requestSubmit();
            }
          }}
          className="assignments-form-surface flex max-h-[92dvh] flex-col overflow-hidden sm:max-h-[calc(100dvh-2rem)]"
        >
          <header className="assignments-form-header flex shrink-0 items-start justify-between gap-4 py-4 pr-3 pl-5 sm:py-5 sm:pr-4 sm:pl-6">
            <div className="min-w-0 self-center">
              <h2 id={id + "-heading"} className="text-2xl font-semibold tracking-tight">{title}</h2>
            </div>
            <button type="button" disabled={confirmDiscard} aria-label="Close assignment form" onClick={requestClose}
              className={"assignments-action-trigger shrink-0 disabled:opacity-40 " + buttonFocus}>
              <X size={19} aria-hidden />
            </button>
          </header>

          <div inert={confirmDiscard} className="min-h-0 space-y-4 overflow-y-auto overscroll-contain px-5 py-4 sm:px-6 sm:py-5">
            <div role="status" className="sr-only">
              {Object.keys(errors).length > 0 && "Check the highlighted assignment fields."}
            </div>
            <FormField id={id + "-title"} label="Assignment title" error={errors.title}>
              <input {...inputProps("title")} ref={titleRef} required value={draft.title} onChange={event => change("title", event.target.value)} placeholder="e.g. Chemistry moles practice…" className={fieldControl + " min-h-11"} />
            </FormField>
            <FormField id={id + "-subject"} label="Subject" error={errors.subject}>
              <Combobox<string> items={subjectItems} value={draft.subject || null} inputValue={draft.subject}
                onValueChange={value => { if (value !== null) change("subject", value); }}
                onInputValueChange={(value, details) => {
                  if (details.reason === "input-change" || details.reason === "input-clear") change("subject", value);
                }}>
                <ComboboxInput {...inputProps("subject")} required placeholder="Choose or enter a subject…"
                  className={fieldControl + " min-h-11 pr-10"} />
                {portal && <ComboboxPopup portalProps={{ container: portal }}>
                  <ComboboxList>{(subject: string) => <ComboboxItem key={subject} value={subject}>{subject}</ComboboxItem>}</ComboboxList>
                  {subjectItems.length === 0 && <p className="assignments-subject-hint">Type a subject to add it.</p>}
                </ComboboxPopup>}
              </Combobox>
            </FormField>
            <FormField id={id + "-dueDate"} label="Due date" error={errors.dueDate}>
              <DatePicker id={id + "-dueDate"} value={draft.dueDate} error={errors.dueDate} container={portal}
                onChange={date => change("dueDate", date)} />
            </FormField>
            <fieldset>
              <legend className="mb-1.5 text-sm font-medium">Priority</legend>
              <div className="assignments-segments">
                <AnimatedBackground value={priority}>
                  {assignmentPriorities.map(option => (
                    <label key={option} data-id={option}>
                      <input type="radio" name="priority" value={option} checked={priority === option}
                        onChange={() => change("priority", option)} className="sr-only" />
                      {option[0].toUpperCase() + option.slice(1)}
                    </label>
                  ))}
                </AnimatedBackground>
              </div>
            </fieldset>
            <fieldset>
              <legend className="mb-1.5 text-sm font-medium">Status</legend>
              <div className="assignments-segments">
                <AnimatedBackground value={status}>
                  {assignmentStatuses.map(option => {
                    const { label, icon: Icon } = statusOptions[option];
                    return (
                      <label key={option} data-id={option}>
                        <input type="radio" name="status" value={option} checked={status === option}
                          onChange={() => change("status", option)} className="sr-only" />
                        <Icon size={14} aria-hidden />{label}
                      </label>
                    );
                  })}
                </AnimatedBackground>
              </div>
            </fieldset>

            <FormField id={id + "-description"} label={<>Description <span className="font-normal assignments-muted">(optional)</span></>} error={errors.description}>
              <textarea {...inputProps("description")} value={draft.description ?? ""} onChange={event => change("description", event.target.value)} rows={2}
                placeholder="Add instructions, notes, or details…" className={fieldControl + " block min-h-20 resize-y py-2.5"} />
            </FormField>
            {submitError && <p role="alert" className="text-sm assignments-error">{submitError}</p>}
          </div>

          <footer className="assignments-form-footer shrink-0 px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-6 sm:py-4">
            {confirmDiscard ? (
              <>
                <p id={id + "-discard"} className="mb-2 text-sm assignments-muted">Changes you haven’t submitted will be lost.</p>
                <div className="flex flex-wrap justify-end gap-2">
                  <button ref={keepEditingRef} type="button" aria-describedby={id + "-discard"} onClick={keepEditing} className={primaryButton}>Keep editing</button>
                  <button type="button" onClick={beginClose} className={secondaryButton + " assignments-error"}>Discard changes</button>
                </div>
              </>
            ) : (
              <div className="flex flex-wrap justify-end gap-2">
                <button type="button" onClick={requestClose} className={secondaryButton}>Cancel</button>
                <button type="submit" aria-keyshortcuts="Meta+Enter Control+Enter" className={primaryButton}>
                  {mode === "create" ? "Create assignment" : "Save changes"}
                  <kbd aria-hidden className="assignments-shortcut">⌘ / Ctrl ↵</kbd>
                </button>
              </div>
            )}
          </footer>
        </form>
      </MorphingDialogContent>
    </MorphingDialogContainer>
  );
}
