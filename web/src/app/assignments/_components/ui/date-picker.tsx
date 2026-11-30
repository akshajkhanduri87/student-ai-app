"use client";
import * as Popover from "@radix-ui/react-popover";
import { CalendarIcon } from "lucide-react";
import { useState } from "react";
import { Calendar } from "./calendar";
import { getLocalDate } from "../../_lib/assignments";

const format = new Intl.DateTimeFormat(undefined, { dateStyle: "medium" });

// Origin UI comp-511, controlled by the assignment draft. Use local noon for date-only values.
export function DatePicker({ value, onChange, id, error, container }: {
  value: string; onChange: (value: string) => void; id: string; error?: string; container: HTMLElement | null;
}) {
  const [open, setOpen] = useState(false);
  const date = value ? new Date(value + "T12:00:00") : undefined;
  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger asChild>
        <button id={id} type="button" className="assignments-date-trigger" data-invalid={error ? true : undefined}
          aria-describedby={error ? id + "-error" : undefined} aria-label={"Due date, " + (date ? format.format(date) : "pick a date")}>
          <span>{date ? format.format(date) : "Pick a date"}</span>
          <CalendarIcon size={16} aria-hidden />
        </button>
      </Popover.Trigger>
      {container && <Popover.Portal container={container}>
        <Popover.Content align="start" sideOffset={4} collisionPadding={12} className="assignments-calendar-popup"
          aria-label="Choose a due date" onEscapeKeyDown={event => event.stopPropagation()}>
          <Calendar mode="single" selected={date} defaultMonth={date} autoFocus
            onSelect={next => { if (next) { onChange(getLocalDate(next)); setOpen(false); } }} />
        </Popover.Content>
      </Popover.Portal>}
    </Popover.Root>
  );
}
