import { BookOpen, CircleDot, Flag, Search } from "lucide-react";
import { FilterToolbar, type FilterChip, type FilterField } from "./ui/filter-toolbar";
import { assignmentPriorities, assignmentStatuses, type AssignmentFilters, type AssignmentSort } from "../_lib/assignments";

export const statusLabels = { "to-do": "To do", "in-progress": "In progress", completed: "Completed" };
const priorityLabels = { low: "Low", medium: "Medium", high: "High" };
const sorts = { "due-date": "Nearest due date", latest: "Latest due date", priority: "Priority", recent: "Recently created" } as const;

type Props = {
  subjects: string[];
  search: string;
  onSearch: (query: string) => void;
  filters: AssignmentFilters;
  onFilters: (filters: AssignmentFilters) => void;
  sort: AssignmentSort;
  onSort: (value: AssignmentSort) => void;
};

export function AssignmentToolbar({ subjects, search, onSearch, filters, onFilters, sort, onSort }: Props) {
  const fields: FilterField[] = [
    { id: "subject", label: "Subject", icon: <BookOpen size={16} aria-hidden />, options: subjects },
    { id: "priority", label: "Priority", icon: <Flag size={16} aria-hidden />, options: assignmentPriorities.map(value => priorityLabels[value]) },
    { id: "status", label: "Status", icon: <CircleDot size={16} aria-hidden />, options: assignmentStatuses.map(value => statusLabels[value]) },
  ];
  const chips: FilterChip[] = [];
  if (filters.subject) chips.push({ id: "subject", label: "Subject", value: filters.subject });
  if (filters.priority) chips.push({ id: "priority", label: "Priority", value: priorityLabels[filters.priority] });
  if (filters.status) chips.push({ id: "status", label: "Status", value: statusLabels[filters.status] });

  function add({ id, value }: FilterChip) {
    if (id === "subject") onFilters({ ...filters, subject: value });
    if (id === "priority") onFilters({ ...filters, priority: assignmentPriorities.find(key => priorityLabels[key] === value) });
    if (id === "status") onFilters({ ...filters, status: assignmentStatuses.find(key => statusLabels[key] === value) });
  }

  return (
    <div className="assignments-tools">
      <FilterToolbar filters={chips} onRemove={id => onFilters({ ...filters, [id]: undefined })}
        onClearAll={() => onFilters({})} label="Assignment filters and sorting" addFilter={{ fields, onAdd: add }}>
        <label className="assignments-search">
          <Search size={16} aria-hidden />
          <input type="search" name="search" value={search} onChange={event => onSearch(event.target.value)}
            aria-label="Search assignments" autoComplete="off" placeholder="Search assignments…" />
        </label>
        <label className="assignments-sort"><span>Sort by</span>
          <select name="sort" value={sort} onChange={event => onSort(event.target.value as AssignmentSort)}>
            {Object.entries(sorts).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
      </FilterToolbar>
    </div>
  );
}
