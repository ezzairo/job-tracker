import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowUpRight,
  BriefcaseBusiness,
  CalendarDays,
  Check,
  ClipboardList,
  ExternalLink,
  LayoutDashboard,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { api } from "./api";
import ApplicationForm from "./ApplicationForm";
import { statuses } from "./types";
import type { Application, Status } from "./types";
import "./App.css";
const dateLabel = (date: string | null) =>
  date
    ? new Intl.DateTimeFormat("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }).format(new Date(`${date}T12:00:00`))
    : "—";
const statusClass = (status: Status) =>
  status.toLowerCase().replaceAll(" ", "-");
function localToday() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
export default function App() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Status | "All">("All");
  const [view, setView] = useState<"overview" | "applications">("overview");
  const [editing, setEditing] = useState<Application | null | undefined>(
    undefined,
  );
  const [deleting, setDeleting] = useState<Application | null>(null);
  const [busy, setBusy] = useState(false);
  const listHeading = useRef<HTMLHeadingElement>(null);
  const [editingFocus, setEditingFocus] = useState<"company" | "follow_up_on">(
    "company",
  );
  function openEditor(
    application: Application | null,
    focus: "company" | "follow_up_on" = "company",
  ) {
    setEditingFocus(focus);
    setEditing(application);
  }
  function openApplications(status: Status | "All" = "All") {
    setSearch("");
    setFilter(status);
    setView("applications");
  }
  useEffect(() => {
    if (view === "applications") listHeading.current?.focus();
  }, [view]);
  const deleteDialog = useRef<HTMLDialogElement>(null);
  async function load() {
    setLoading(true);
    setError("");
    try {
      setApplications(await api.list());
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not load applications.",
      );
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    void load();
  }, []);
  useEffect(() => {
    if (deleting) deleteDialog.current?.showModal();
    else deleteDialog.current?.close();
  }, [deleting]);
  const filtered = useMemo(
    () =>
      applications.filter(
        (a) =>
          (filter === "All" || a.status === filter) &&
          `${a.company} ${a.position} ${a.location ?? ""}`
            .toLowerCase()
            .includes(search.toLowerCase()),
      ),
    [applications, filter, search],
  );
  const count = (status: Status) =>
    applications.filter((a) => a.status === status).length;
  const followUps = applications
    .filter((a) => a.follow_up_on && !["Offer", "Rejected"].includes(a.status))
    .sort((a, b) => a.follow_up_on!.localeCompare(b.follow_up_on!))
    .slice(0, 3);
  function saved(application: Application) {
    setApplications((previous) => [
      application,
      ...previous.filter((a) => a.id !== application.id),
    ]);
    setEditing(undefined);
    setNotice("Application saved.");
    setError("");
  }
  async function remove() {
    if (!deleting) return;
    setBusy(true);
    setError("");
    try {
      await api.remove(deleting.id);
      setApplications((previous) =>
        previous.filter((a) => a.id !== deleting.id),
      );
      setDeleting(null);
      setNotice("Application deleted.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not delete application.",
      );
      setDeleting(null);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="workspace">
      <aside className="sidebar">
        <a href="#" className="brand" onClick={() => setView("overview")}>
          <span className="brand-icon">
            <BriefcaseBusiness size={21} />
          </span>
          nextstep<span className="brand-dot">.</span>
        </a>
        <div className="workspace-label">YOUR CAREER WORKSPACE</div>
        <nav aria-label="Main navigation">
          <button
            className={view === "overview" ? "selected" : ""}
            onClick={() => setView("overview")}
          >
            <LayoutDashboard size={18} /> Overview
          </button>
          <button
            className={view === "applications" ? "selected" : ""}
            onClick={() => openApplications()}
          >
            <ClipboardList size={18} /> Applications{" "}
            <span>{applications.length}</span>
          </button>
        </nav>
        <div className="sidebar-note">
          <span className="little-star">✳</span>
          <strong>One step closer.</strong>
          <p>Every application is a new possibility. Keep moving.</p>
        </div>
        <div className="sidebar-footer">
          <div className="avatar">ME</div>
          <div>
            <strong>Mohamed's workspace</strong>
            <small>Ausbildung journey</small>
          </div>
        </div>
      </aside>
      <main>
        <header className="topbar">
          <div>
            Workspace <span>/</span>{" "}
            <strong>{view === "overview" ? "Overview" : "Applications"}</strong>
          </div>
          <span className="local-label">
            <span /> Personal workspace
          </span>
        </header>
        <section className="page-heading">
          <div>
            <div className="eyebrow">YOUR NEXT CHAPTER STARTS HERE</div>
            <h1>
              {view === "overview"
                ? "A little progress. Every day."
                : "Your next opportunity."}
            </h1>
            <p>
              Keep your applications organized. Make room for what comes next.
            </p>
          </div>
          <button
            className="btn btn-primary add-button"
            onClick={() => openEditor(null)}
          >
            <Plus size={18} /> New application
          </button>
        </section>
        {notice && (
          <div className="notice" role="status">
            <Check size={17} />
            {notice}
            <button
              className="dismiss"
              aria-label="Dismiss notification"
              onClick={() => setNotice("")}
            >
              ×
            </button>
          </div>
        )}
        {error && (
          <div className="alert alert-danger" role="alert">
            {error}{" "}
            <button
              className="btn btn-sm btn-outline-danger ms-2"
              onClick={() => void load()}
            >
              Retry loading
            </button>
          </div>
        )}
        {view === "overview" && (
          <>
            <section className="stats-grid" aria-label="Application statistics">
              {[
                {
                  label: "Total applications",
                  filter: "All" as const,
                  value: applications.length,
                  caption: "Opportunities on your radar",
                  icon: <ClipboardList size={18} />,
                },
                {
                  label: "Applied",
                  filter: "Applied" as const,
                  value: count("Applied"),
                  caption: "Your next chapter is out there",
                  icon: <ArrowUpRight size={18} />,
                },
                {
                  label: "Interviews",
                  filter: "Interview" as const,
                  value: count("Interview"),
                  caption: "A chance to tell your story",
                  icon: <CalendarDays size={18} />,
                },
                {
                  label: "Offers",
                  filter: "Offer" as const,
                  value: count("Offer"),
                  caption: "Hard work opening doors",
                  icon: <Check size={18} />,
                },
              ].map((stat) => (
                <button
                  type="button"
                  className="stat-card"
                  key={stat.label}
                  onClick={() => openApplications(stat.filter)}
                  disabled={loading}
                  aria-label={`View ${stat.filter === "All" ? "all" : stat.filter.toLowerCase()} applications`}
                >
                  <div>
                    <span>{stat.label}</span>
                    {stat.icon}
                  </div>
                  <strong>
                    {loading ? "—" : stat.value.toString().padStart(2, "0")}
                  </strong>
                  <small>{stat.caption}</small>
                  <span className="card-action">
                    View applications <ArrowUpRight size={13} />
                  </span>
                </button>
              ))}
            </section>
            <section className="insights-grid">
              <article className="panel pipeline">
                <div className="section-heading">
                  <div>
                    <h2>Your application journey</h2>
                    <p>Select a status to view its applications.</p>
                  </div>
                  <span className="period-caption">
                    All recorded applications
                  </span>
                </div>
                <div className="pipeline-bars">
                  {statuses.map((status) => (
                    <button
                      type="button"
                      className="pipeline-column"
                      key={status}
                      disabled={loading}
                      onClick={() => openApplications(status)}
                      aria-label={`Show ${status.toLowerCase()} applications`}
                    >
                      <strong>{count(status)}</strong>
                      <span
                        className={`pipeline-bar ${statusClass(status)}`}
                        style={{
                          height: `${Math.max(5, (count(status) / Math.max(1, applications.length)) * 90)}px`,
                        }}
                      />
                      <span>{status}</span>
                    </button>
                  ))}
                </div>
              </article>
              <article className="panel followups">
                <div className="section-heading">
                  <div>
                    <h2>Coming up next</h2>
                    <p>Your follow-up dates.</p>
                  </div>
                  <CalendarDays size={19} />
                </div>
                {followUps.length ? (
                  followUps.map((a) => (
                    <button
                      className="followup-item"
                      key={a.id}
                      onClick={() => openEditor(a)}
                    >
                      <span className="date-block">
                        {new Date(`${a.follow_up_on}T12:00:00`).getDate()}
                        <small>
                          {new Date(
                            `${a.follow_up_on}T12:00:00`,
                          ).toLocaleDateString("en-GB", { month: "short" })}
                        </small>
                      </span>
                      <span>
                        <strong>{a.company}</strong>
                        <small>
                          {a.follow_up_on! < localToday() ? "Overdue · " : ""}
                          {a.position}
                        </small>
                      </span>
                      <ArrowUpRight size={16} />
                    </button>
                  ))
                ) : (
                  <div className="followup-empty">
                    No follow-ups yet.
                    <br />
                    <span>
                      Open an application and use “Set follow-up” to choose a
                      date.
                    </span>
                    <button
                      type="button"
                      className="btn btn-light mt-3"
                      disabled={loading}
                      onClick={() =>
                        applications.length
                          ? openApplications()
                          : openEditor(null)
                      }
                    >
                      {applications.length
                        ? "Choose an application"
                        : "Add an application"}
                    </button>
                  </div>
                )}
              </article>
            </section>
          </>
        )}
        <section
          className="panel application-panel"
          aria-labelledby="applications-heading"
        >
          <div className="section-heading">
            <div>
              <h2 id="applications-heading" ref={listHeading} tabIndex={-1}>
                Your applications{" "}
                <span className="count-badge">{applications.length}</span>
              </h2>
              <p>Open a company to edit it. Use Set follow-up to add a date.</p>
            </div>
            <div className="search-box">
              <Search size={17} />
              <input
                type="search"
                aria-label="Search applications"
                placeholder="Search company, role, location…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
          <div className="filter-tabs" aria-label="Filter by status">
            {(["All", ...statuses] as const).map((status) => (
              <button
                key={status}
                aria-pressed={filter === status}
                className={filter === status ? "active" : ""}
                onClick={() => setFilter(status)}
              >
                {status === "All" ? "All applications" : status}
              </button>
            ))}
          </div>
          {loading ? (
            <div className="empty-state" role="status">
              Loading your applications…
            </div>
          ) : !filtered.length ? (
            <div className="empty-state">
              <div className="empty-icon">
                <BriefcaseBusiness size={26} />
              </div>
              <h3>
                {applications.length
                  ? "No matching applications"
                  : "Your journey starts with one application."}
              </h3>
              <p>
                {applications.length
                  ? "Try another search or status filter."
                  : "Save an opportunity and keep your next steps in one place."}
              </p>
              {!applications.length && (
                <button
                  className="btn btn-primary mt-3"
                  onClick={() => openEditor(null)}
                >
                  Add your first application
                </button>
              )}
            </div>
          ) : (
            <div className="table-responsive">
              <table className="application-table">
                <thead>
                  <tr>
                    <th>COMPANY & ROLE</th>
                    <th>STATUS</th>
                    <th>APPLIED</th>
                    <th>FOLLOW-UP</th>
                    <th>
                      <span className="visually-hidden">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((a) => (
                    <tr key={a.id}>
                      <td>
                        <div className="company-cell">
                          <span className="company-avatar">
                            {a.company.slice(0, 2).toUpperCase()}
                          </span>
                          <div>
                            <button
                              className="company-name"
                              onClick={() => openEditor(a)}
                            >
                              {a.company}
                            </button>
                            <div className="role-name">
                              {a.position}
                              {a.location && ` · ${a.location}`}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span
                          className={`status-badge ${statusClass(a.status)}`}
                        >
                          <i />
                          {a.status}
                        </span>
                      </td>
                      <td>{dateLabel(a.applied_on)}</td>
                      <td>
                        <button
                          type="button"
                          className="followup-date"
                          aria-label={`${a.follow_up_on ? "Change" : "Set"} follow-up for ${a.company}`}
                          onClick={() => openEditor(a, "follow_up_on")}
                        >
                          <span
                            className={
                              a.follow_up_on &&
                              a.follow_up_on < localToday() &&
                              !["Offer", "Rejected"].includes(a.status)
                                ? "overdue"
                                : ""
                            }
                          >
                            {a.follow_up_on
                              ? dateLabel(a.follow_up_on)
                              : "Set follow-up"}
                          </span>
                          <CalendarDays size={13} />
                        </button>
                      </td>
                      <td>
                        <div className="row-actions">
                          {a.job_url && (
                            <a
                              className="icon-button"
                              href={a.job_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`Open job at ${a.company}`}
                            >
                              <ExternalLink size={16} />
                            </a>
                          )}
                          <button
                            className="icon-button"
                            aria-label={`Edit ${a.company}`}
                            onClick={() => openEditor(a)}
                          >
                            <Pencil size={16} />
                          </button>
                          <button
                            className="icon-button delete-button"
                            aria-label={`Delete ${a.company}`}
                            onClick={() => setDeleting(a)}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <div className="table-footer">
            <span>
              Showing {filtered.length} of {applications.length} applications
            </span>
            <span>Small steps. Real progress. ↗</span>
          </div>
        </section>
        <footer className="page-footer">
          Built by Mohamed Ezzairoudy <span>·</span> Job Tracker / Portfolio
          project
        </footer>
      </main>
      {editing !== undefined && (
        <ApplicationForm
          application={editing}
          initialFocus={editingFocus}
          onClose={() => setEditing(undefined)}
          onSaved={saved}
        />
      )}
      <dialog
        ref={deleteDialog}
        className="delete-dialog"
        aria-labelledby="delete-title"
        onCancel={(e) => {
          e.preventDefault();
          if (!busy) setDeleting(null);
        }}
      >
        <h2 id="delete-title">Delete this application?</h2>
        <p>
          {deleting?.company} — {deleting?.position}
        </p>
        <p>This cannot be undone.</p>
        <div className="dialog-actions">
          <button
            className="btn btn-light"
            disabled={busy}
            onClick={() => setDeleting(null)}
          >
            Keep application
          </button>
          <button
            className="btn btn-danger"
            disabled={busy}
            onClick={() => void remove()}
          >
            {busy ? "Deleting…" : "Delete application"}
          </button>
        </div>
      </dialog>
    </div>
  );
}
