import { Folder, Settings, Sparkles } from "lucide-react";
import Link from "next/link";
import Sidebar from "./Sidebar";
import { CalendarAgenda, LiveOverview, SyncedAssignmentPreview } from "./demo/AssignmentViews";

function AssignmentTrackerPlaceholder() {
  return (
    <section className="panel tracker-panel" aria-labelledby="tracker-title">
      <div className="panel-heading">
        <h2 id="tracker-title">Assignment tracker</h2>
      </div>
      {/* Integration point for the shared AssignmentTracker component. */}
      <div className="tracker-slot">
        <p className="muted">The shared tracker is in development.</p>
      </div>
    </section>
  );
}

const plannedFeatures = {
  assistant: { title: "AI Assistant", icon: Sparkles, description: "Study planning and assignment breakdowns are planned for this space." },
  files: { title: "Files", icon: Folder, description: "This space will hold your notes, study materials, and class documents." },
  settings: { title: "Settings", icon: Settings, description: "Workspace preferences and notification controls are planned." },
};

function PlannedFeature({ view }: { view: keyof typeof plannedFeatures }) {
  const { title, icon: Icon, description } = plannedFeatures[view];

  return (
    <section className="panel feature-panel" aria-labelledby="feature-title">
      <span className="tracker-icon"><Icon size={26} aria-hidden="true" /></span>
      <h1 id="feature-title">{title}</h1>
      <p className="muted">{description}</p>
      <span className="progress-label">In development</span>
    </section>
  );
}

type WorkspaceView = "overview" | "assignments" | "calendar" | keyof typeof plannedFeatures;

function resolveWorkspaceView(view: string | string[] | undefined): WorkspaceView {
  switch (view) {
    case "assignments":
    case "calendar":
    case "assistant":
    case "files":
    case "settings":
      return view;
    default:
      return "overview";
  }
}

function WorkspaceContent({ view, date }: { view: WorkspaceView; date?: string }) {
  switch (view) {
    case "overview":
      return <LiveOverview><AssignmentTrackerPlaceholder /></LiveOverview>;
    case "assignments":
      return (
        <>
          <header className="section-heading">
            <h1 className="view-title">Tracker preview</h1>
            <Link className="text-link" href="/demo">Open assignment planner</Link>
          </header>
          <SyncedAssignmentPreview />
          <AssignmentTrackerPlaceholder />
        </>
      );
    case "calendar":
      return (
        <>
          <h1 className="view-title">Calendar</h1>
          <CalendarAgenda key={date} initialDate={date} />
        </>
      );
    default:
      return <PlannedFeature view={view} />;
  }
}

export default function Dashboard({ view, date }: { view?: string | string[]; date?: string }) {
  const activeView = resolveWorkspaceView(view);

  return (
    <div className="workspace-shell">
      <a className="skip-link" href="#main-content">Skip to content</a>
      <Sidebar activeView={activeView} />
      <div className="workspace-body">
        <main className="dashboard-content" id="main-content" tabIndex={-1}>
          <WorkspaceContent view={activeView} date={date} />
        </main>
      </div>
    </div>
  );
}
