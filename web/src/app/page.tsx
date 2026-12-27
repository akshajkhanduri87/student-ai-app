import { Suspense } from "react";
import Dashboard from "./Dashboard";

async function WorkspacePage({ searchParams }: Pick<PageProps<"/">, "searchParams">) {
  const { view, date } = await searchParams;
  return <Dashboard view={view} date={typeof date === "string" ? date : undefined} />;
}

export default function Home({ searchParams }: PageProps<"/">) {
  return (
    <Suspense
      fallback={<p className="p-6" role="status">Loading workspace…</p>}
    >
      <WorkspacePage searchParams={searchParams} />
    </Suspense>
  );
}
