import type { Metadata } from "next";
import Sidebar from "../Sidebar";
import DemoPlanner from "./DemoPlanner";

export const metadata: Metadata = {
  title: "Assignment Planner Demo",
  description: "Try a student assignment planner with sample assignments.",
};

export default function DemoPage() {
  return (
    <div className="workspace-shell">
      <a className="skip-link" href="#main-content">Skip to content</a>
      <Sidebar activeView="planner" />
      <div className="workspace-body"><DemoPlanner /></div>
    </div>
  );
}
