import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  CalendarDays,
  FolderKanban,
  Pencil,
  Plus,
  Search,
  Users,
} from "lucide-react";
import AppShell from "../components/common/AppShell";
import Modal from "../components/common/Modal";
import ProjectCard from "../components/dashboard/ProjectCard";
import { supabase } from "../supabase";
import "../Dashboard.css";

const emptyForm = {
  name: "",
  description: "",
  progress: 0,
  members: 1,
  deadline: "",
  status: "In Progress",
};

const Projects = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const search = searchParams.get("search") || "";
  const [editingProject, setEditingProject] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const activeProject = editingProject || projects.find(
    (project) => String(project.id) === searchParams.get("project")
  ) || null;
  const editing = Boolean(editingProject);

  const requestProjects = () => supabase
    .from("projects")
    .select("*")
    .order("created_at", { ascending: false });

  const fetchProjects = async () => {
    setLoading(true);
    setError("");
    try {
      const { data, error: queryError } = await requestProjects();
      if (queryError) throw queryError;
      setProjects(data || []);
    } catch (requestError) {
      console.error("Unable to load projects:", requestError);
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to load projects."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    requestProjects()
      .then(({ data, error: queryError }) => {
        if (!active) return;
        if (queryError) {
          setError(queryError.message);
        } else {
          setProjects(data || []);
        }
      })
      .catch((requestError) => {
        if (!active) return;
        console.error("Unable to load projects:", requestError);
        setError(
          requestError instanceof Error
            ? requestError.message
            : "Unable to load projects."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  const reloadProjects = () => {
    setLoading(true);
    setError("");
    fetchProjects();
  };

  const filteredProjects = useMemo(() => projects.filter((project) =>
    `${project.name || ""} ${project.description || ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  ), [projects, search]);

  const openEdit = (project) => {
    setEditingProject(project);
    setForm({
      name: project.name || "",
      description: project.description || "",
      progress: project.progress ?? 0,
      members: project.members ?? 1,
      deadline: project.deadline || "",
      status: project.status || "In Progress",
    });
    setFormError("");
  };

  const closeDetails = () => {
    setEditingProject(null);
    const next = new URLSearchParams(searchParams);
    next.delete("project");
    setSearchParams(next, { replace: true });
  };

  const handleUpdate = async (event) => {
    event.preventDefault();
    if (!activeProject) return;
    setSaving(true);
    setFormError("");
    try {
      const { data: updatedProject, error: updateError } = await supabase
        .from("projects")
        .update({
          name: form.name.trim(),
          description: form.description.trim(),
          progress: Number(form.progress),
          members: Number(form.members),
          deadline: form.deadline || null,
          status: form.status,
        })
        .eq("id", activeProject.id)
        .select("id")
        .maybeSingle();
      if (updateError) {
        setFormError(updateError.message);
        return;
      }
      if (!updatedProject) {
        setFormError("No project was updated. Check your access and try again.");
        return;
      }
      setEditingProject(null);
      const next = new URLSearchParams(searchParams);
      next.delete("project");
      setSearchParams(next, { replace: true });
      await fetchProjects();
    } catch (requestError) {
      console.error("Unable to update project:", requestError);
      setFormError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to update project."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppShell>
      <section className="page-section">
        <div className="page-intro-row">
          <div>
            <span className="eyebrow">YOUR PORTFOLIO</span>
            <h2 className="page-title">Projects with purpose.</h2>
            <p className="page-lede">A home for the work you’re moving forward.</p>
          </div>
          <Link className="button button-primary" to="/new-project">
            <Plus size={17} /> New project
          </Link>
        </div>

        <div className="list-toolbar">
          <label className="search-field">
            <Search size={17} />
            <input
              type="search"
              placeholder="Find a project…"
              value={search}
              onChange={(event) => {
                const next = new URLSearchParams(searchParams);
                if (event.target.value) next.set("search", event.target.value);
                else next.delete("search");
                setSearchParams(next, { replace: true });
              }}
            />
          </label>
          <span className="result-count">{filteredProjects.length} projects</span>
        </div>

        {loading ? (
          <div className="empty-state"><span className="loading-spinner" /> Loading your projects…</div>
        ) : error ? (
          <div className="empty-state empty-state-error">
            <p>{error}</p>
            <button type="button" className="button button-secondary" onClick={reloadProjects}>Try again</button>
          </div>
        ) : filteredProjects.length ? (
          <div className="projects-grid projects-grid-large">
            {filteredProjects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                onView={() => {
                  setEditingProject(null);
                  setSearchParams((previous) => {
                    const next = new URLSearchParams(previous);
                    next.set("project", project.id);
                    return next;
                  }, { replace: true });
                }}
                onEdit={() => openEdit(project)}
              />
            ))}
          </div>
        ) : (
          <div className="empty-state empty-state-large">
            <div className="empty-state-icon"><FolderKanban size={24} /></div>
            <strong>{search ? "No projects match that search" : "A good project deserves a good start."}</strong>
            <p>{search ? "Try another name or clear the search." : "Create your first project to organize the work ahead."}</p>
            {!search && <Link className="button button-secondary" to="/new-project"><Plus size={16} /> Create a project</Link>}
          </div>
        )}
      </section>

      {activeProject && (
        <Modal
          title={editing ? "Edit project" : activeProject.name}
          description={editing ? "Update the project details." : "A closer look at this project."}
          onClose={() => !saving && closeDetails()}
        >
          {editing ? (
            <form className="form-stack" onSubmit={handleUpdate}>
              <label className="field-label" htmlFor="edit-project-name">Project name</label>
              <input id="edit-project-name" className="form-control" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required maxLength={120} />
              <label className="field-label" htmlFor="edit-project-description">Description</label>
              <textarea id="edit-project-description" className="form-control" rows="3" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} />
              <div className="form-grid-two">
                <div>
                  <label className="field-label" htmlFor="edit-project-progress">Progress (%)</label>
                  <input id="edit-project-progress" className="form-control" type="number" min="0" max="100" value={form.progress} onChange={(event) => setForm({ ...form, progress: event.target.value })} />
                </div>
                <div>
                  <label className="field-label" htmlFor="edit-project-members">Members</label>
                  <input id="edit-project-members" className="form-control" type="number" min="1" value={form.members} onChange={(event) => setForm({ ...form, members: event.target.value })} />
                </div>
                <div>
                  <label className="field-label" htmlFor="edit-project-deadline">Deadline</label>
                  <input id="edit-project-deadline" className="form-control" type="date" value={form.deadline} onChange={(event) => setForm({ ...form, deadline: event.target.value })} />
                </div>
                <div>
                  <label className="field-label" htmlFor="edit-project-status">Status</label>
                  <select id="edit-project-status" className="form-control" value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })}>
                    <option>Planning</option>
                    <option>In Progress</option>
                    <option>Almost Complete</option>
                    <option>Completed</option>
                  </select>
                </div>
              </div>
              {formError && <p className="form-alert">{formError}</p>}
              <div className="form-actions">
                <button type="button" className="button button-secondary" onClick={() => setEditingProject(null)} disabled={saving}>Cancel</button>
                <button type="submit" className="button button-primary" disabled={saving}>{saving ? "Saving…" : "Save changes"}</button>
              </div>
            </form>
          ) : (
            <div className="project-detail">
              <span className={`status-badge ${activeProject.status?.toLowerCase().replaceAll(" ", "-") || "in-progress"}`}>
                <span className="status-dot" />{activeProject.status || "In Progress"}
              </span>
              <p>{activeProject.description || "No description added yet."}</p>
              <div className="detail-progress">
                <div className="progress-label"><span>Progress</span><strong>{activeProject.progress ?? 0}%</strong></div>
                <div className="progress-track"><span style={{ width: `${Math.min(100, Math.max(0, Number(activeProject.progress) || 0))}%` }} /></div>
              </div>
              <div className="detail-meta">
                <span><Users size={16} />{activeProject.members ?? 0} members</span>
                <span><CalendarDays size={16} />{activeProject.deadline || "No deadline"}</span>
              </div>
              <div className="form-actions">
                <button type="button" className="button button-secondary" onClick={() => openEdit(activeProject)}><Pencil size={15} /> Edit project</button>
                <button type="button" className="button button-primary" onClick={closeDetails}>Done</button>
              </div>
            </div>
          )}
        </Modal>
      )}
    </AppShell>
  );
};

export default Projects;
