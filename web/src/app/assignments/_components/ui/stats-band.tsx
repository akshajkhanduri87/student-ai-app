import { useRef, type CSSProperties } from "react";
import { useInView, useReducedMotion } from "motion/react";
import { SlidingNumber } from "./sliding-number";

type Stat = { key: string; label: string; value?: number; detail?: string };

// Divided Stats Band from Arc. The metric slot uses a single Sliding Number.
export function StatsBand({ stats }: { stats: Stat[] }) {
  const list = useRef<HTMLDListElement>(null);
  const inView = useInView(list, { once: true, amount: .4 });
  const reduced = useReducedMotion();
  return (
    <section className="assignments-band" data-layout="divided" data-in-view={inView || reduced ? "" : undefined} aria-label="Workload overview">
      <dl ref={list} className="assignments-stat-grid" data-count={Math.min(stats.length, 4)}>
        {stats.map((stat, index) => <div key={stat.key} className="assignments-stat" data-tone={stat.key}
          style={{ "--i": index } as CSSProperties}>
          <dt className="assignments-stat-label">{stat.label}</dt>
          <dd className="assignments-stat-figure">
            {stat.value === undefined ? "—" : <>
              <span className="sr-only">{stat.value}</span>
              <div aria-hidden="true"><SlidingNumber value={stat.value} /></div>
            </>}
          </dd>
          {stat.detail && <dd className="assignments-stat-detail">{stat.detail}</dd>}
        </div>)}
      </dl>
    </section>
  );
}
