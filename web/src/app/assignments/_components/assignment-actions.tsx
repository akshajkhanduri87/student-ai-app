import { useRef, type RefObject } from "react";
import { Check, Ellipsis, Pencil, RotateCcw, Trash2 } from "lucide-react";
import type { Assignment } from "../_lib/assignments";
import { Menu, MenuItem, MenuPopup, MenuSeparator, MenuTrigger } from "./ui/menu";
import { MorphingDialogTrigger } from "./ui/morphing-dialog";

export function AssignmentActions({ item, onEdit, onComplete, onDelete, portal }: {
  item: Assignment;
  onEdit: (item: Assignment, trigger: HTMLButtonElement) => void;
  onComplete: (item: Assignment) => void;
  onDelete: (item: Assignment) => void;
  portal: RefObject<HTMLDivElement | null>;
}) {
  const trigger = useRef<HTMLButtonElement>(null);
  const editing = useRef(false);
  const done = item.status === "completed";
  const CompleteIcon = done ? RotateCcw : Check;
  return (
    <Menu modal={false}>
      <MenuTrigger ref={trigger} aria-label={"Actions for " + item.title} className="assignments-action-trigger"
        render={<MorphingDialogTrigger origin={"edit-" + item.id} aria-haspopup="menu" />}>
        <Ellipsis size={19} aria-hidden />
      </MenuTrigger>
      <MenuPopup align="end" portalProps={{ container: portal }} className="assignments-menu" aria-label={"Actions for " + item.title}
        finalFocus={() => { const restore = !editing.current; editing.current = false; return restore; }}>
        <MenuItem onClick={() => { if (trigger.current) { editing.current = true; onEdit(item, trigger.current); } }}>
          <Pencil size={16} aria-hidden />Edit
        </MenuItem>
        <MenuItem onClick={() => onComplete(item)}><CompleteIcon size={16} aria-hidden />{done ? "Reopen" : "Complete"}</MenuItem>
        <MenuSeparator />
        <MenuItem variant="destructive" onClick={() => onDelete(item)}><Trash2 size={16} aria-hidden />Delete</MenuItem>
      </MenuPopup>
    </Menu>
  );
}
