"""Student dashboard demo. Run with `python dashboard_demo.py` (Python 3.9+).

Open http://127.0.0.1:8000. Planner changes are kept in memory and reset
when you stop the server. Use fictional assignments for testing.
"""

import argparse
from dataclasses import dataclass
from datetime import date, timedelta
from html import escape
from http.server import BaseHTTPRequestHandler, HTTPServer
from secrets import compare_digest, token_urlsafe
from urllib.parse import parse_qs, urlsplit
from uuid import uuid4


@dataclass
class Assignment:
    id: str
    title: str
    due: date
    completed: bool = False


def sample_assignments(today):
    return [
        Assignment("history", "Outline history essay", today + timedelta(days=1)),
        Assignment("math", "Practice quadratic equations", today + timedelta(days=3)),
        Assignment("biology", "Submit cell diagram", today - timedelta(days=1)),
        Assignment("english", "Read chapter six", today - timedelta(days=2), True),
    ]


# 1. Main dashboard layout
def render_page(view, assignments, today, form_token):
    pages = {
        "overview": lambda: render_overview(assignments, today),
        "planner": lambda: render_planner(assignments, today, form_token),
        "calendar": lambda: render_calendar(assignments, today),
        "tracker": render_tracker,
    }
    content = pages[view]() if view in pages else render_placeholder(view)
    return f"""<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{NAVIGATION[view]} | Student workspace</title>
  <style>{STYLES}</style>
</head>
<body>
  <a class="skip-link" href="#main">Skip to content</a>
  <aside><p class="workspace">Student workspace</p>{render_navigation(view)}</aside>
  <main id="main" tabindex="-1">{content}</main>
</body>
</html>"""


# 2. Sidebar and navigation
NAVIGATION = {
    "overview": "Overview",
    "planner": "Planner",
    "calendar": "Calendar",
    "tracker": "Tracker preview",
    "files": "Files",
    "assistant": "AI Assistant",
    "settings": "Settings",
}


def render_navigation(active_view):
    links = []
    for view, label in NAVIGATION.items():
        current = ' aria-current="page"' if view == active_view else ""
        links.append(f'<li><a href="/?view={view}"{current}>{label}</a></li>')
    return f'<nav aria-label="Workspace"><ul>{"".join(links)}</ul></nav>'


def render_placeholder(view):
    descriptions = {
        "files": "Class files and study materials will live here.",
        "assistant": "Study planning and assignment breakdowns are planned.",
        "settings": "Workspace preferences and reminders are planned.",
    }
    return f"<h1>{NAVIGATION[view]}</h1><p>{descriptions[view]}</p>"


# 3. Overview page
def render_overview(assignments, today):
    due_today = [item for item in assignments if item.due == today and not item.completed]
    return f"""
<p class="eyebrow">{today.strftime('%A, %B')} {today.day}</p>
<h1>Hello, student</h1>
<p class="muted">Your daily overview uses fictional assignments and demo entries.</p>
{render_summary_cards(assignments, today)}
<section class="panel" aria-labelledby="today-heading">
  <h2 id="today-heading">Due today</h2>
  {render_assignment_list(due_today, today, empty='Nothing due today.')}
  <a href="/?view=planner">Open planner</a>
</section>
{render_tracker_section()}
"""


# 4. Upcoming, overdue, and completed cards
def render_summary_cards(assignments, today):
    next_week = today + timedelta(days=6)
    counts = (
        ("Upcoming", sum(not item.completed and today <= item.due <= next_week
                         for item in assignments), "Due in the next 7 days"),
        ("Overdue", sum(not item.completed and item.due < today
                        for item in assignments), "Past the due date"),
        ("Completed", sum(item.completed for item in assignments), "Marked complete"),
    )
    cards = "".join(
        f'<div class="card"><dt>{label}</dt><dd><strong>{count}</strong>'
        f'<span>{description}</span></dd></div>'
        for label, count, description in counts
    )
    return f'<section aria-label="Demo assignment totals"><dl class="cards">{cards}</dl></section>'


# 5. Assignment tracker integration section
def render_tracker_section():
    # Replace this section with the shared tracker when it is ready to integrate.
    return """<section class="panel" aria-labelledby="tracker-heading">
  <h2 id="tracker-heading">Assignment tracker</h2>
  <p class="muted">Placeholder for the shared AssignmentTracker component.</p>
</section>"""


def render_tracker():
    return f"<h1>Tracker preview</h1>{render_tracker_section()}"


# 6. Responsive design and shared visual styles
STYLES = """
:root { color: #1b2226; background: #f7f8f8; font: 100%/1.5 system-ui, sans-serif; }
* { box-sizing: border-box; }
body { margin: 0; min-height: 100vh; display: grid; grid-template-columns: 14rem minmax(0, 1fr); }
aside { background: #fff; border-right: 1px solid #dce2e4; padding: 1.5rem 1rem; }
.workspace { font-weight: 700; margin: 0 0 1.25rem; }
nav ul, .assignments { list-style: none; margin: 0; padding: 0; }
nav a { display: block; color: #39454b; padding: .5rem .65rem; border-radius: .4rem; text-decoration: none; }
nav a:hover, nav a[aria-current] { color: #17483d; background: #e5efeb; }
nav a[aria-current] { font-weight: 700; }
main { width: min(100%, 72rem); padding: clamp(1rem, 4vw, 3rem); overflow-wrap: anywhere; }
h1 { font-size: clamp(1.8rem, 5vw, 2.5rem); line-height: 1.15; margin: 0 0 .5rem; }
h2 { font-size: 1.125rem; margin: 0 0 .5rem; }
p { margin: 0 0 1rem; }
.eyebrow, .muted, dd span { color: #48555b; }
.eyebrow { font-size: .875rem; margin-bottom: .5rem; }
.cards { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: .75rem; margin: 1.25rem 0; }
.card, .panel { background: #fff; border: 1px solid #dce2e4; border-radius: .6rem; padding: 1rem; }
.panel { margin: 1rem 0; }
.panel > :last-child { margin-bottom: 0; }
dt { font-weight: 600; }
dd { margin: 0; }
dd strong { display: block; font-size: 1.8rem; font-variant-numeric: tabular-nums; }
dd span, .status { font-size: .875rem; }
.assignments li { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between;
                  gap: .5rem 1rem; padding: .75rem 0; border-bottom: 1px solid #dce2e4; }
.assignments li:last-child { border-bottom: 0; }
.status { display: block; color: #48555b; }
a { color: #165b48; }
.planner-form { display: flex; flex-wrap: wrap; align-items: end; gap: .75rem; }
.planner-form label { display: grid; gap: .25rem; }
.planner-form label:first-of-type { flex: 1 1 14rem; }
input, button { font: inherit; border: 1px solid #647477; border-radius: .4rem; padding: .5rem .65rem; }
input { width: 100%; min-width: 0; }
button { background: #fff; color: #17483d; cursor: pointer; }
button:hover { background: #e5efeb; }
:focus-visible { outline: 3px solid #125ba0; outline-offset: 3px; }
.skip-link { position: absolute; top: .5rem; left: .5rem; background: #fff; padding: .5rem; }
.skip-link:not(:focus) { clip-path: inset(50%); }
@media (max-width: 44rem) {
  body { grid-template-columns: minmax(0, 1fr); }
  aside { border-right: 0; border-bottom: 1px solid #dce2e4; padding: 1rem; }
  .workspace { margin-bottom: .5rem; }
  nav ul { display: flex; flex-wrap: wrap; }
}
@media (max-width: 30rem) { .cards { grid-template-columns: minmax(0, 1fr); } }
"""


# Planner and calendar share the same assignment list as the Overview.
def render_assignment_list(items, today, *, token=None, empty="No assignments yet."):
    if not items:
        return f'<p class="muted">{escape(empty)}</p>'
    rows = []
    for item in sorted(items, key=lambda assignment: assignment.due):
        status = "Completed" if item.completed else "Overdue" if item.due < today else "Open"
        action = ""
        if token is not None:
            label = "Reopen" if item.completed else "Mark complete"
            action = f'''<form method="post" action="/toggle">
  <input type="hidden" name="token" value="{token}">
  <input type="hidden" name="id" value="{escape(item.id, quote=True)}">
  <button aria-label="{label}: {escape(item.title, quote=True)}">{label}</button>
</form>'''
        due = item.due.strftime("%b") + f" {item.due.day}, {item.due.year}"
        rows.append(f'''<li><div><strong>{escape(item.title)}</strong>
  <span class="status"><time datetime="{item.due.isoformat()}">{due}</time> · {status}</span>
</div>{action}</li>''')
    return f'<ul class="assignments">{"".join(rows)}</ul>'


def render_planner(assignments, today, token):
    return f"""
<h1>Planner</h1>
<p class="muted">Use fictional assignments. Demo changes reset when the server stops.</p>
<section class="panel" aria-labelledby="add-heading">
  <h2 id="add-heading">Add an assignment</h2>
  <form class="planner-form" method="post" action="/add">
    <input type="hidden" name="token" value="{token}">
    <label>Assignment title <input name="title" maxlength="100" required></label>
    <label>Due date <input type="date" name="due" required></label>
    <button>Add assignment</button>
  </form>
</section>
<section class="panel" aria-labelledby="list-heading">
  <h2 id="list-heading">Assignments</h2>
  {render_assignment_list(assignments, today, token=token)}
</section>"""


def render_calendar(assignments, today):
    return f"""
<h1>Calendar</h1>
<section class="panel" aria-labelledby="agenda-heading">
  <h2 id="agenda-heading">Assignment agenda</h2>
  {render_assignment_list(assignments, today)}
</section>"""


# Local server. The per-run token protects assignment forms from other sites.
class DashboardServer(HTTPServer):
    def __init__(self, address):
        super().__init__(address, DashboardHandler)
        self.assignments = sample_assignments(date.today())
        self.form_token = token_urlsafe(24)


class DashboardHandler(BaseHTTPRequestHandler):
    def log_message(self, format, *args):
        pass

    def do_GET(self):
        url = urlsplit(self.path)
        view = parse_qs(url.query).get("view", ["overview"])[0]
        if url.path != "/" or view not in NAVIGATION:
            self.send_error(404)
            return
        body = render_page(view, self.server.assignments, date.today(), self.server.form_token)
        body = body.encode("utf-8")
        self.send_response(200)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_POST(self):
        if self.path not in ("/add", "/toggle"):
            self.send_error(404)
            return
        try:
            length = int(self.headers.get("Content-Length", "0"))
            if not 0 < length <= 4096:
                raise ValueError
            submitted = parse_qs(self.rfile.read(length).decode("utf-8"), max_num_fields=8)
            fields = {name: values[0] for name, values in submitted.items()}
        except ValueError:
            self.send_error(400, "Invalid form submission")
            return

        if not compare_digest(fields.get("token", "").encode(), self.server.form_token.encode()):
            self.send_error(403, "Open the planner and try again")
            return

        if self.path == "/add":
            try:
                title = fields.get("title", "").strip()
                due = date.fromisoformat(fields.get("due", ""))
                if not 1 <= len(title) <= 100:
                    raise ValueError
            except ValueError:
                self.send_error(400, "Enter a title and valid due date")
                return
            self.server.assignments.append(Assignment(uuid4().hex, title, due))
        else:
            item = next((item for item in self.server.assignments if item.id == fields.get("id")), None)
            if item is None:
                self.send_error(404, "Assignment not found")
                return
            item.completed = not item.completed

        self.send_response(303)
        self.send_header("Location", "/?view=planner")
        self.end_headers()


def main():
    parser = argparse.ArgumentParser(description="Run the local student dashboard demo.")
    parser.add_argument("--port", type=int, default=8000, help="Local port (default 8000)")
    args = parser.parse_args()
    with DashboardServer(("127.0.0.1", args.port)) as server:
        print(f"Student dashboard: http://127.0.0.1:{server.server_port}", flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == "__main__":
    main()
