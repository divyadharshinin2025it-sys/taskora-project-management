import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  FolderKanban,
  Plus,
  Users,
} from "lucide-react";
import AppShell from "../components/common/AppShell";
import Modal from "../components/common/Modal";
import ProjectCard from "../components/dashboard/ProjectCard";
import StatCard from "../components/dashboard/StatCard";
import { supabase } from "../supabase";
import "../Dashboard.css";

const Dashboard = () => {
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [taskError, setTaskError] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [form, setForm] = useState({ name: "", description: "", deadline: "" });

  const loadWorkspaceData = async () => {
    const [projectResult, taskResult] = await Promise.all([
      supabase.from("projects").select("*").order("created_at", { ascending: false }),
      supabase
        .from("tasks")
        .select("id, title, status, created_at, due_date")
        .order("created_at", { ascending: false }),
    ]);
    if (projectResult.error) throw projectResult.error;
    return {
      projects: projectResult.data || [],
      tasks: taskResult.data || [],
      taskError: taskResult.error,
    };
  };

  const fetchWorkspace = async () => {
    try {
      const workspace = await loadWorkspaceData();
      setProjects(workspace.projects);
      setTasks(workspace.tasks);
      setError("");
      if (workspace.taskError) {
        console.error("Unable to load dashboard tasks:", workspace.taskError);
        setTaskError(workspace.taskError.message);
      } else {
        setTaskError("");
      }
    } catch (requestError) {
      console.error("Unable to load dashboard data:", requestError);
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to load workspace data."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    loadWorkspaceData()
      .then((workspace) => {
        if (!active) return;
        setProjects(workspace.projects);
        setTasks(workspace.tasks);
        if (workspace.taskError) {
          console.error("Unable to load dashboard tasks:", workspace.taskError);
          setTaskError(workspace.taskError.message);
        }
      })
      .catch((requestError) => {
        if (!active) return;
        console.error("Unable to load dashboard data:", requestError);
        setError(
          requestError instanceof Error
            ? requestError.message
            : "Unable to load workspace data."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  const reloadWorkspace = () => {
    setLoading(true);
    setError("");
    setTaskError("");
    return fetchWorkspace();
  };

  const upcomingDeadlines = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return projects
      .filter((project) => project.deadline)
      .map((project) => ({
        ...project,
        deadlineDate: new Date(`${project.deadline}T00:00:00`),
      }))
      .filter((project) => !Number.isNaN(project.deadlineDate.getTime()))
      .sort((a, b) => a.deadlineDate - b.deadlineDate)
      .slice(0, 4)
      .map((project) => ({
        ...project,
        isOverdue: project.deadlineDate < today,
      }));
  }, [projects]);

  const activity = useMemo(() => [
    ...projects.map((project) => ({
      id: `project-${project.id}`,
      title: project.name,
      detail: `Project created · ${project.status || "No status"}`,
      date: project.created_at,
      icon: FolderKanban,
    })),
    ...tasks.map((task) => ({
      id: `task-${task.id}`,
      title: task.title,
      detail: `Task created · ${task.status || "No status"}`,
      date: task.created_at,
      icon: CheckCircle2,
    })),
  ].filter((item) => item.date && !Number.isNaN(new Date(item.date).getTime()))
    .sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0))
    .slice(0, 5), [projects, tasks]);

  const stats = [
    {
      title: "Total Projects",
      value: projects.length,
      note: "In this workspace",
      icon: FolderKanban,
      tone: "sage",
    },
    {
      title: "Completed Tasks",
      value: tasks.filter((task) => task.status === "Completed").length,
      note: taskError ? "Task data unavailable" : "Based on your tasks",
      icon: CheckCircle2,
      tone: "mint",
    },
    {
      title: "In Progress",
      value: projects.filter((project) =>
        project.status?.toLowerCase() === "in progress"
      ).length,
      note: "Active projects",
      icon: Clock3,
      tone: "sand",
    },
    {
      title: "Team Members",
      value: projects.reduce(
        (total, project) => total + Number(project.members || 0),
        0
      ),
      note: "Across listed projects",
      icon: Users,
      tone: "sage",
    },
  ];

  const handleCreateProject = async (event) => {
    event.preventDefault();
    setSaving(true);
    setFormError("");
    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError) {
        setFormError(authError.message);
        return;
      }
      if (!user) {
        setFormError("You must be signed in to create a project.");
        return;
      }

      const { error: insertError } = await supabase.from("projects").insert([{
        name: form.name.trim(),
        description: form.description.trim(),
        progress: 0,
        members: 1,
        deadline: form.deadline || null,
        status: "In Progress",
        created_by: user.id,
      }]);

      if (insertError) {
        setFormError(insertError.message);
        return;
      }

      setForm({ name: "", description: "", deadline: "" });
      setShowCreate(false);
      await reloadWorkspace();
    } catch (requestError) {
      console.error("Project creation failed:", requestError);
      setFormError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to create the project."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppShell>
      <section className="page-section dashboard-page">
        <div className="section-title-row">
          <div>
            <span className="eyebrow">AT A GLANCE</span>
            <h2>Workspace Overview</h2>
          </div>
          <span className="updated-note"><span className="live-dot" /> Live from Supabase</span>
        </div>

        <div className="stats-grid">
          {stats.map((stat) => <StatCard key={stat.title} {...stat} loading={loading} />)}
        </div>

        <div className="dashboard-columns">
          <section className="content-panel recent-projects-panel">
            <div className="panel-heading">
              <div>
                <span className="eyebrow">YOUR WORKSPACE</span>
                <h2>Recent Projects</h2>
              </div>
              <button type="button" className="text-button" onClick={() => navigate("/projects")}>
                All projects <ArrowRight size={15} />
              </button>
            </div>
            {loading ? (
              <div className="projects-grid project-skeleton-grid" role="status" aria-label="Loading recent projects">
                {[0, 1].map((index) => (
                  <div className="project-skeleton-card" key={index} aria-hidden="true">
                    <div className="project-skeleton-top">
                      <span className="skeleton-shape skeleton-project-mark" />
                      <span className="skeleton-shape skeleton-status" />
                    </div>
                    <span className="skeleton-shape skeleton-project-title" />
                    <span className="skeleton-shape skeleton-project-description" />
                    <span className="skeleton-shape skeleton-project-description skeleton-project-description-short" />
                    <div className="project-skeleton-progress">
                      <span className="skeleton-shape skeleton-progress-label" />
                      <span className="skeleton-shape skeleton-progress-track" />
                    </div>
                    <div className="project-skeleton-meta">
                      <span className="skeleton-shape skeleton-meta-item" />
                      <span className="skeleton-shape skeleton-meta-item" />
                    </div>
                  </div>
                ))}
              </div>
            ) : error ? (
              <div className="empty-state empty-state-error">
                <p>{error}</p>
                <button type="button" className="button button-secondary" onClick={reloadWorkspace}>Try again</button>
              </div>
            ) : projects.length ? (
              <div className="projects-grid">
                {projects.slice(0, 2).map((project) => (
                  <ProjectCard
                    key={project.id}
                    project={project}
                    onView={() => navigate(`/projects?project=${encodeURIComponent(project.id)}`)}
                  />
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <div className="empty-state-icon"><FolderKanban size={22} /></div>
                <strong>Your first project starts here</strong>
                <p>Create a project and give your team a clear place to begin.</p>
                <button type="button" className="button button-secondary" onClick={() => setShowCreate(true)}>
                  <Plus size={16} /> Create project
                </button>
              </div>
            )}
          </section>

          <div className="dashboard-side-column">
            <section className="content-panel deadlines-panel">
              <div className="panel-heading">
                <div>
                  <span className="eyebrow">PLAN AHEAD</span>
                  <h2>Upcoming deadlines</h2>
                </div>
                <CalendarDays size={18} className="panel-heading-icon" aria-hidden="true" />
              </div>
              {upcomingDeadlines.length ? (
                <ul className="deadline-list">
                  {upcomingDeadlines.map((project) => (
                    <li key={project.id}>
                      <CalendarDays
                        size={15}
                        className={`deadline-icon${project.isOverdue ? " is-overdue" : ""}`}
                        aria-hidden="true"
                      />
                      <div>
                        <strong>{project.name}</strong>
                        <span>{project.isOverdue ? "Past due" : "Project deadline"}</span>
                      </div>
                      <time className={project.isOverdue ? "text-danger" : ""}>
                        {project.deadlineDate.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                      </time>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="compact-empty">
                  <CalendarDays size={19} />
                  <p>No project deadlines added yet.</p>
                </div>
              )}
            </section>

            <section className="content-panel activity-panel">
              <div className="panel-heading">
                <div>
                  <span className="eyebrow">LATEST PROJECTS & TASKS</span>
                  <h2>Workspace activity</h2>
                </div>
              </div>
              {activity.length ? (
                <ul className="activity-list">
                  {activity.map((item) => {
                    const Icon = item.icon;
                    return (
                      <li key={item.id}>
                        <span className="activity-icon"><Icon size={15} /></span>
                        <div>
                          <strong>{item.title}</strong>
                          <span>{item.detail}</span>
                        </div>
                        <time>
                          {item.date
                            ? new Date(item.date).toLocaleDateString("en-IN", { day: "numeric", month: "short" })
                            : "Recently"}
                        </time>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <div className="compact-empty">
                  <Clock3 size={19} />
                  <p>New projects and tasks will appear here.</p>
                </div>
              )}
            </section>
          </div>
        </div>
      </section>

      {showCreate && (
        <Modal
          title="Create a project"
          description="Start with the essentials. You can refine the details later."
          onClose={() => !saving && setShowCreate(false)}
        >
          <form className="form-stack" onSubmit={handleCreateProject}>
            <label className="field-label" htmlFor="dashboard-project-name">Project name</label>
            <input id="dashboard-project-name" className="form-control" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required maxLength={120} placeholder="e.g. Website refresh" />
            <label className="field-label" htmlFor="dashboard-project-description">Description</label>
            <textarea id="dashboard-project-description" className="form-control" rows="3" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} placeholder="What are you working toward?" />
            <label className="field-label" htmlFor="dashboard-project-deadline">Deadline</label>
            <input id="dashboard-project-deadline" className="form-control" type="date" value={form.deadline} onChange={(event) => setForm({ ...form, deadline: event.target.value })} />
            {formError && <p className="form-alert">{formError}</p>}
            <div className="form-actions">
              <button type="button" className="button button-secondary" onClick={() => setShowCreate(false)} disabled={saving}>Cancel</button>
              <button type="submit" className="button button-primary" disabled={saving}>
                {saving ? "Creating…" : "Create project"}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </AppShell>
  );
};

export default Dashboard;
