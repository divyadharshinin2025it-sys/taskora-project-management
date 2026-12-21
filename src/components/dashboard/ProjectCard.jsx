import { CalendarDays, Users, ArrowUpRight, Pencil } from "lucide-react";

const ProjectCard = ({ project, onView, onEdit }) => {
  const progress = Math.min(100, Math.max(0, Number(project.progress) || 0));
  const deadline = project.deadline
    ? new Date(`${project.deadline}T00:00:00`).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "No deadline";

  return (
    <article className="project-card">
      <div className="project-card-top">
        <div className="project-symbol"><span>{project.name?.charAt(0)?.toUpperCase() || "P"}</span></div>
        <span className={`status-badge ${project.status?.toLowerCase().replaceAll(" ", "-") || "in-progress"}`}>
          <span className="status-dot" />
          {project.status || "In Progress"}
        </span>
      </div>
      <h3>{project.name}</h3>
      <p className="project-description">{project.description || "No description added yet."}</p>

      <div className="project-progress">
        <div className="progress-label">
          <span>Project progress</span>
          <strong>{progress}%</strong>
        </div>
        <div
          className="progress-track"
          role="progressbar"
          aria-label={`${project.name} progress`}
          aria-valuemin="0"
          aria-valuemax="100"
          aria-valuenow={progress}
        >
          <span style={{ width: `${progress}%` }} />
        </div>
      </div>

      <div className="project-card-meta">
        <span><Users size={15} />{project.members ?? 0} members</span>
        <span><CalendarDays size={15} />{deadline}</span>
      </div>
      <div className="project-card-actions">
        <button type="button" className="text-button" onClick={onView}>
          View project <ArrowUpRight size={15} />
        </button>
        {onEdit && (
          <button type="button" className="icon-button" onClick={onEdit} aria-label={`Edit ${project.name}`}>
            <Pencil size={15} />
          </button>
        )}
      </div>
    </article>
  );
};

export default ProjectCard;
