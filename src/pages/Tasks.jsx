import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  Check,
  CheckCircle2,
  Circle,
  Flag,
  FolderKanban,
  ListTodo,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import AppShell from "../components/common/AppShell";
import Modal from "../components/common/Modal";
import { supabase } from "../supabase";
import "../Dashboard.css";

const initialForm = {
  title: "",
  description: "",
  project_id: "",
  priority: "Medium",
  status: "Pending",
  due_date: "",
};
const taskStatuses = ["Pending", "In Progress", "Completed"];

const Tasks = () => {
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [projectOptionsError, setProjectOptionsError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const requestTasks = () => supabase
    .from("tasks")
    .select(`*, project:projects (name)`)
    .order("created_at", { ascending: false });

  const requestProjectOptions = () => supabase
    .from("projects")
    .select("id, name")
    .order("created_at", { ascending: false });

  const fetchTasks = async () => {
    try {
      const { data, error: taskError } = await requestTasks();
      if (taskError) throw taskError;
      setTasks(data || []);
      setError("");
    } catch (requestError) {
      console.error("Unable to load tasks:", requestError);
      setError(
        requestError instanceof Error ? requestError.message : "Unable to load tasks."
      );
      setTasks([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    Promise.all([requestTasks(), requestProjectOptions()])
      .then(([taskResult, projectResult]) => {
        if (!active) return;
        if (taskResult.error) {
          setError(taskResult.error.message);
          setTasks([]);
        } else {
          setTasks(taskResult.data || []);
        }
        if (projectResult.error) {
          setProjectOptionsError(projectResult.error.message);
        } else {
          setProjects(projectResult.data || []);
        }
      })
      .catch((requestError) => {
        if (!active) return;
        console.error("Unable to load task workspace:", requestError);
        const message = requestError instanceof Error
          ? requestError.message
          : "Unable to load task data.";
        setError(message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  const reloadTasks = () => {
    setLoading(true);
    setError("");
    fetchTasks();
  };

  const filteredTasks = useMemo(() => tasks.filter((task) => {
    const query = search.toLowerCase();
    const matchesText =
      `${task.title || ""} ${task.description || ""} ${task.project?.name || ""}`
        .toLowerCase()
        .includes(query);
    return matchesText && (filter === "All" || task.status === filter);
  }), [tasks, search, filter]);

  const openCreate = () => {
    setEditingTask(null);
    setForm(initialForm);
    setFormError("");
    setShowForm(true);
  };

  const openEdit = (task) => {
    setEditingTask(task);
    setForm({
      title: task.title || "",
      description: task.description || "",
      project_id: task.project_id || "",
      priority: task.priority || "Medium",
      status: task.status || "Pending",
      due_date: task.due_date || "",
    });
    setFormError("");
    setShowForm(true);
  };

  const handleSaveTask = async (event) => {
    event.preventDefault();
    setSaving(true);
    setFormError("");
    const row = {
      title: form.title.trim(),
      description: form.description.trim(),
      project_id: form.project_id || null,
      priority: form.priority,
      status: form.status,
      due_date: form.due_date || null,
    };

    try {
      const result = editingTask
        ? await supabase.from("tasks").update(row).eq("id", editingTask.id).select("id").maybeSingle()
        : await supabase.from("tasks").insert([row]);
      if (result.error) {
        setFormError(result.error.message);
        return;
      }
      if (editingTask && !result.data) {
        setFormError("No task was updated. Check your access and try again.");
        return;
      }
      setShowForm(false);
      setEditingTask(null);
      setForm(initialForm);
      await fetchTasks();
    } catch (requestError) {
      console.error("Unable to save task:", requestError);
      setFormError(
        requestError instanceof Error ? requestError.message : "Unable to save task."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (task, status) => {
    try {
      const { data: updatedTask, error: updateError } = await supabase
        .from("tasks")
        .update({ status })
        .eq("id", task.id)
        .select("id")
        .maybeSingle();
      if (updateError) {
        setError(updateError.message);
        return;
      }
      if (!updatedTask) {
        setError("Task status was not updated. Check your access and try again.");
        return;
      }
      setError("");
      setTasks((current) => current.map((item) =>
        item.id === task.id ? { ...item, status } : item
      ));
    } catch (requestError) {
      console.error("Unable to update task status:", requestError);
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to update task status."
      );
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setError("");
    try {
      const { data: deletedTask, error: deleteError } = await supabase
        .from("tasks")
        .delete()
        .eq("id", deleteTarget.id)
        .select("id")
        .maybeSingle();
      if (deleteError) {
        setError(deleteError.message);
        return;
      }
      if (!deletedTask) {
        setError("Task was not deleted. Check your access and try again.");
        return;
      }
      setError("");
      setTasks((current) => current.filter((task) => task.id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch (requestError) {
      console.error("Unable to delete task:", requestError);
      setError(
        requestError instanceof Error ? requestError.message : "Unable to delete task."
      );
    } finally {
      setDeleting(false);
    }
  };

  const counts = {
    all: tasks.length,
    pending: tasks.filter((task) => task.status === "Pending").length,
    progress: tasks.filter((task) => task.status === "In Progress").length,
    completed: tasks.filter((task) => task.status === "Completed").length,
  };

  const formatDate = (date) => date
    ? new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short" })
    : "No due date";

  return (
    <AppShell>
      <section className="page-section">
        <div className="page-intro-row">
          <div>
            <span className="eyebrow">MAKE PROGRESS</span>
            <h2 className="page-title">Your tasks, in focus.</h2>
            <p className="page-lede">A practical view of what’s next and what’s done.</p>
          </div>
          <button type="button" className="button button-primary" onClick={openCreate}>
            <Plus size={17} /> Add task
          </button>
        </div>

        <div className="task-overview">
          <div><span className="task-overview-icon"><ListTodo size={18} /></span><span>All tasks</span><strong>{counts.all}</strong></div>
          <div><span className="task-overview-icon task-overview-sand"><Circle size={18} /></span><span>To do</span><strong>{counts.pending}</strong></div>
          <div><span className="task-overview-icon task-overview-blue"><CheckCircle2 size={18} /></span><span>In progress</span><strong>{counts.progress}</strong></div>
          <div><span className="task-overview-icon task-overview-green"><Check size={18} /></span><span>Completed</span><strong>{counts.completed}</strong></div>
        </div>

        <div className="list-toolbar task-toolbar">
          <label className="search-field">
            <Search size={17} />
            <input type="search" placeholder="Search tasks or projects…" value={search} onChange={(event) => setSearch(event.target.value)} />
          </label>
          <div className="filter-tabs" role="group" aria-label="Filter tasks by status">
            {["All", ...taskStatuses].map((status) => (
              <button type="button" key={status} className={filter === status ? "filter-tab filter-tab-active" : "filter-tab"} onClick={() => setFilter(status)}>
                {status}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="form-alert task-load-error">
            {error}
            <button type="button" className="text-button" onClick={reloadTasks}>Try again</button>
          </div>
        )}

        <div className="task-list">
          {loading ? (
            <div className="empty-state"><span className="loading-spinner" /> Loading tasks…</div>
          ) : filteredTasks.length ? (
            filteredTasks.map((task) => (
              <article className={`task-row${task.status === "Completed" ? " task-row-complete" : ""}`} key={task.id}>
                <button
                  type="button"
                  className={`task-check-button${task.status === "Completed" ? " task-check-done" : ""}`}
                  aria-label={task.status === "Completed" ? "Mark as pending" : "Mark as completed"}
                  onClick={() => handleStatusChange(task, task.status === "Completed" ? "Pending" : "Completed")}
                >
                  {task.status === "Completed" ? <CheckCircle2 size={21} /> : <Circle size={21} />}
                </button>
                <div className="task-main">
                  <h3>{task.title}</h3>
                  <p>{task.description || task.project?.name || "No description added"}</p>
                  {task.description && task.project?.name && <span className="task-project-name"><FolderKanban size={13} />{task.project.name}</span>}
                </div>
                <span className={`priority-badge priority-${(task.priority || "Medium").toLowerCase()}`}>
                  <Flag size={13} />{task.priority || "Medium"}
                </span>
                <span className="task-assignee"><span className="assignee-avatar">—</span>Unassigned</span>
                <span className="task-due"><CalendarDays size={14} />{formatDate(task.due_date)}</span>
                <select
                  className={`task-status-select status-select-${(task.status || "Pending").toLowerCase().replaceAll(" ", "-")}`}
                  aria-label={`Status for ${task.title}`}
                  value={task.status || "Pending"}
                  onChange={(event) => handleStatusChange(task, event.target.value)}
                >
                  {taskStatuses.map((status) => <option key={status}>{status}</option>)}
                </select>
                <div className="task-actions">
                  <button type="button" className="icon-button" aria-label={`Edit ${task.title}`} onClick={() => openEdit(task)}><Pencil size={15} /></button>
                  <button type="button" className="icon-button icon-button-danger" aria-label={`Delete ${task.title}`} onClick={() => setDeleteTarget(task)}><Trash2 size={15} /></button>
                </div>
              </article>
            ))
          ) : (
            <div className="empty-state empty-state-large">
              <div className="empty-state-icon"><ListTodo size={23} /></div>
              <strong>{tasks.length ? "No tasks match your filters" : "A little structure goes a long way."}</strong>
              <p>{tasks.length ? "Adjust your search or choose a different status." : "Create a task to give your next step a home."}</p>
              {!tasks.length && <button type="button" className="button button-secondary" onClick={openCreate}><Plus size={16} /> Add a task</button>}
            </div>
          )}
        </div>
      </section>

      {showForm && (
        <Modal
          title={editingTask ? "Edit task" : "Add a task"}
          description="Keep the next step clear and actionable."
          onClose={() => !saving && setShowForm(false)}
        >
          <form className="form-stack" onSubmit={handleSaveTask}>
            <label className="field-label" htmlFor="task-title">Task title</label>
            <input id="task-title" className="form-control" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} required maxLength={160} placeholder="What needs to be done?" />
            <label className="field-label" htmlFor="task-description">Description</label>
            <textarea id="task-description" className="form-control" rows="3" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} placeholder="Add a few helpful details…" />
            <label className="field-label" htmlFor="task-project">Project</label>
            <select id="task-project" className="form-control" value={form.project_id} onChange={(event) => setForm({ ...form, project_id: event.target.value })}>
              <option value="">No project</option>
              {projects.map((project) => <option value={project.id} key={project.id}>{project.name}</option>)}
            </select>
            {projectOptionsError && <p className="form-alert">{projectOptionsError}</p>}
            <div className="form-grid-two">
              <div>
                <label className="field-label" htmlFor="task-priority">Priority</label>
                <select id="task-priority" className="form-control" value={form.priority} onChange={(event) => setForm({ ...form, priority: event.target.value })}>
                  <option>Low</option><option>Medium</option><option>High</option>
                </select>
              </div>
              <div>
                <label className="field-label" htmlFor="task-status">Status</label>
                <select id="task-status" className="form-control" value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })}>
                  {taskStatuses.map((status) => <option key={status}>{status}</option>)}
                </select>
              </div>
              <div>
                <label className="field-label" htmlFor="task-due-date">Due date</label>
                <input id="task-due-date" className="form-control" type="date" value={form.due_date} onChange={(event) => setForm({ ...form, due_date: event.target.value })} />
              </div>
            </div>
            {formError && <p className="form-alert">{formError}</p>}
            <div className="form-actions">
              <button type="button" className="button button-secondary" onClick={() => setShowForm(false)} disabled={saving}>Cancel</button>
              <button type="submit" className="button button-primary" disabled={saving}>{saving ? "Saving…" : editingTask ? "Save task" : "Create task"}</button>
            </div>
          </form>
        </Modal>
      )}

      {deleteTarget && (
        <Modal title="Delete task?" description={`“${deleteTarget.title}” will be removed from your tasks.`} onClose={() => !deleting && setDeleteTarget(null)}>
          {error && <p className="form-alert">{error}</p>}
          <div className="form-actions">
            <button type="button" className="button button-secondary" onClick={() => setDeleteTarget(null)} disabled={deleting}>Keep task</button>
            <button type="button" className="button button-danger" onClick={handleDelete} disabled={deleting}>{deleting ? "Deleting…" : "Delete task"}</button>
          </div>
        </Modal>
      )}
    </AppShell>
  );
};

export default Tasks;
