"use client";

import {
  BookOpen,
  CalendarDays,
  ClipboardList,
  Folder,
  LayoutGrid,
  ListTodo,
  Menu,
  Settings,
  Sparkles,
  X,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useRef } from "react";

const navigation = [
  { id: "overview", label: "Overview", href: "/", icon: LayoutGrid },
  { id: "planner", label: "Planner", href: "/demo", icon: ListTodo },
  { id: "calendar", label: "Calendar", href: "/?view=calendar", icon: CalendarDays },
  { id: "assignments", label: "Tracker preview", href: "/?view=assignments", icon: ClipboardList },
  { id: "files", label: "Files", href: "/?view=files", icon: Folder },
  { id: "assistant", label: "AI Assistant", href: "/?view=assistant", icon: Sparkles },
  { id: "settings", label: "Settings", href: "/?view=settings", icon: Settings },
] as const;

type WorkspaceView = (typeof navigation)[number]["id"];

type SidebarProps = {
  activeView: WorkspaceView;
};

function WorkspaceName() {
  return (
    <span className="workspace-name">
      <span className="workspace-mark"><BookOpen size={19} aria-hidden="true" /></span>
      Student workspace
    </span>
  );
}

function Navigation({
  activeView,
  onNavigate,
}: SidebarProps & { onNavigate?: () => void }) {
  return (
    <nav aria-label="Workspace">
      <ul className="nav-list">
        {navigation.map(({ id, label, href, icon: Icon }) => (
            <li key={id} className={id === "files" ? "nav-secondary-start" : undefined}>
              <Link
                className="nav-link"
                href={href}
                aria-current={id === activeView ? "page" : undefined}
                onNavigate={onNavigate}
              >
                <Icon size={19} strokeWidth={1.8} aria-hidden="true" />
                <span>{label}</span>
              </Link>
            </li>
        ))}
      </ul>
    </nav>
  );
}

function DemoProfile() {
  return (
    <div className="demo-profile">
      <span className="profile-avatar" aria-hidden="true">J</span>
      <div>
        <p>Jamie Park</p>
        <span>Demo student</span>
      </div>
    </div>
  );
}

export default function Sidebar({ activeView }: SidebarProps) {
  const drawerRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 48rem)");
    function closeOnDesktop(event: MediaQueryListEvent) {
      if (event.matches) drawerRef.current?.close();
    }
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, []);

  return (
    <>
      <aside className="desktop-rail">
        <WorkspaceName />
        <Navigation activeView={activeView} />
        <DemoProfile />
      </aside>

      <header className="mobile-bar">
        <WorkspaceName />
        <button
          className="icon-button"
          type="button"
          aria-label="Open navigation"
          aria-haspopup="dialog"
          aria-controls="workspace-drawer"
          onClick={() => drawerRef.current?.showModal()}
        >
          <Menu size={22} aria-hidden="true" />
        </button>
      </header>

      <dialog
        ref={drawerRef}
        className="mobile-drawer"
        id="workspace-drawer"
        aria-label="Workspace navigation"
      >
        <div className="drawer-content">
          <div className="drawer-header">
            <WorkspaceName />
            <form method="dialog">
              <button className="icon-button" type="submit" aria-label="Close navigation">
                <X size={22} aria-hidden="true" />
              </button>
            </form>
          </div>
          <Navigation activeView={activeView} onNavigate={() => drawerRef.current?.close()} />
          <DemoProfile />
        </div>
      </dialog>
    </>
  );
}
