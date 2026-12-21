import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, CalendarDays, FolderKanban, Plus, Users } from "lucide-react";
import AppShell from "../components/common/AppShell";
import { supabase } from "../supabase";
import "../Dashboard.css";

const NewProject = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    progress: 0,
    members: 1,
    deadline: "",
    status: "In Progress",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((previous) => ({ ...previous, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!formData.name.trim()) {
      setError("Please enter a project name.");
      return;
    }

    setLoading(true);
    setError("");
    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError) {
        setError(authError.message);
        return;
      }
      if (!user) {
        setError("You must be signed in to create a project.");
        return;
      }

      const { error: insertError } = await supabase.from("projects").insert([{
        name: formData.name.trim(),
        description: formData.description,
        progress: Number(formData.progress),
        members: Number(formData.members),
        deadline: formData.deadline || null,
        status: formData.status,
        created_by: user.id,
      }]);

      if (insertError) {
        setError(insertError.message);
        return;
      }
      navigate("/projects");
    } catch (requestError) {
      console.error("Project creation failed:", requestError);
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to create the project."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppShell>
      <section className="page-section project-create-page">
        <div className="page-intro-row">
          <div>
            <span className="eyebrow">A NEW BEGINNING</span>
            <h2 className="page-title">Start a project.</h2>
            <p className="page-lede">Set the direction. The details can evolve as the work does.</p>
          </div>
          <button type="button" className="button button-secondary" onClick={() => navigate("/projects")}>
            <ArrowLeft size={16} /> Back to projects
          </button>
        </div>

        <div className="project-create-layout">
          <div className="project-create-aside">
            <span className="project-create-icon"><FolderKanban size={24} /></span>
            <h3>Give the work a home.</h3>
            <p>Projects bring milestones, tasks, and your team’s effort together in one clear place.</p>
            <div className="aside-note"><span className="live-dot" /> Project data is saved to your workspace</div>
          </div>

          <form className="content-panel project-form form-stack" onSubmit={handleSubmit}>
            <div className="panel-heading">
              <div><span className="eyebrow">PROJECT DETAILS</span><h2>The essentials</h2></div>
            </div>
            <label className="field-label" htmlFor="project-name">Project name <span aria-hidden="true">*</span></label>
            <input id="project-name" className="form-control" type="text" name="name" value={formData.name} onChange={handleChange} required maxLength={120} placeholder="e.g. Brand refresh" />
            <label className="field-label" htmlFor="project-description">Description</label>
            <textarea id="project-description" className="form-control" name="description" rows="4" value={formData.description} onChange={handleChange} placeholder="What are you building together?" />

            <div className="form-grid-two">
              <div>
                <label className="field-label" htmlFor="project-deadline"><CalendarDays size={14} /> Deadline</label>
                <input id="project-deadline" className="form-control" type="date" name="deadline" value={formData.deadline} onChange={handleChange} />
              </div>
              <div>
                <label className="field-label" htmlFor="project-members"><Users size={14} /> Team members</label>
                <input id="project-members" className="form-control" type="number" name="members" min="1" value={formData.members} onChange={handleChange} />
              </div>
              <div>
                <label className="field-label" htmlFor="project-progress">Progress (%)</label>
                <input id="project-progress" className="form-control" type="number" name="progress" min="0" max="100" value={formData.progress} onChange={handleChange} />
              </div>
              <div>
                <label className="field-label" htmlFor="project-status">Status</label>
                <select id="project-status" className="form-control" name="status" value={formData.status} onChange={handleChange}>
                  <option value="Planning">Planning</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Almost Complete">Almost Complete</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>
            </div>

            {error && <p className="form-alert">{error}</p>}
            <div className="form-actions">
              <button type="button" className="button button-secondary" onClick={() => navigate("/projects")} disabled={loading}>Cancel</button>
              <button type="submit" className="button button-primary" disabled={loading}>
                <Plus size={16} />{loading ? "Creating…" : "Create project"}
              </button>
            </div>
          </form>
        </div>
      </section>
    </AppShell>
  );
};

export default NewProject;
