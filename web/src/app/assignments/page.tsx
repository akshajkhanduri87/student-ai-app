import type { Metadata } from "next";
import { AssignmentsClient } from "./_components/assignments-client";
import "./assignment-workspace.css";

export const metadata: Metadata = {
  title: "Assignments",
  description: "View your assignments, due dates, and progress.",
};

export default function AssignmentsPage() {
  return (
    <main className="assignments-workspace w-full">
      <div className="assignments-container">
        <AssignmentsClient />
      </div>
    </main>
  );
}
