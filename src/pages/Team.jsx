import { useMemo, useState } from "react";
import {
  Mail,
  MoreHorizontal,
  Search,
  ShieldCheck,
  UserPlus,
  Users,
} from "lucide-react";
import AppShell from "../components/common/AppShell";
import Modal from "../components/common/Modal";
import "../Dashboard.css";

const sampleMembers = [
  { id: 1, name: "Divya", role: "Project Manager", email: "divya@taskora.com", department: "Management", status: "Active" },
  { id: 2, name: "Arun Kumar", role: "Frontend Developer", email: "arun@taskora.com", department: "Development", status: "Active" },
  { id: 3, name: "Priya Sharma", role: "UI/UX Designer", email: "priya@taskora.com", department: "Design", status: "Active" },
  { id: 4, name: "Rahul", role: "Backend Developer", email: "rahul@taskora.com", department: "Development", status: "Away" },
  { id: 5, name: "Sneha", role: "Marketing Specialist", email: "sneha@taskora.com", department: "Marketing", status: "Active" },
  { id: 6, name: "Karthik", role: "QA Engineer", email: "karthik@taskora.com", department: "Testing", status: "Active" },
];

const Team = () => {
  const [search, setSearch] = useState("");
  const [showInvite, setShowInvite] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");

  const members = useMemo(() => sampleMembers.filter((member) =>
    `${member.name} ${member.role} ${member.department}`
      .toLowerCase()
      .includes(search.toLowerCase())
  ), [search]);

  const inviteUrl = inviteEmail.trim()
    ? `mailto:${encodeURIComponent(inviteEmail.trim())}?subject=${encodeURIComponent("Join me on Taskora")}&body=${encodeURIComponent("I’d like to invite you to collaborate with me on Taskora.")}`
    : undefined;

  return (
    <AppShell>
      <section className="page-section">
        <div className="page-intro-row">
          <div>
            <span className="eyebrow">PEOPLE & COLLABORATION</span>
            <h2 className="page-title">Better work is shared.</h2>
            <p className="page-lede">A preview of the team space and its people.</p>
          </div>
          <button type="button" className="button button-primary" onClick={() => setShowInvite(true)}>
            <UserPlus size={17} /> Invite a teammate
          </button>
        </div>

        <div className="notice-banner">
          <span className="notice-banner-icon"><Users size={17} /></span>
          <p><strong>Sample team preview.</strong> Team members below are example UI data, not Supabase records. Team and invitation tables are not connected.</p>
        </div>

        <div className="team-metrics">
          <div className="content-panel team-metric"><span className="metric-icon"><Users size={17} /></span><span>Sample members</span><strong>{sampleMembers.length}</strong></div>
          <div className="content-panel team-metric"><span className="metric-icon"><ShieldCheck size={17} /></span><span>Active in preview</span><strong>{sampleMembers.filter((member) => member.status === "Active").length}</strong></div>
          <div className="content-panel team-metric"><span className="metric-icon"><Mail size={17} /></span><span>Departments</span><strong>{new Set(sampleMembers.map((member) => member.department)).size}</strong></div>
        </div>

        <div className="list-toolbar">
          <label className="search-field">
            <Search size={17} />
            <input type="search" placeholder="Search people or roles…" value={search} onChange={(event) => setSearch(event.target.value)} />
          </label>
          <span className="result-count">{members.length} shown</span>
        </div>

        <div className="team-grid">
          {members.length ? members.map((member) => (
            <article className="team-card content-panel" key={member.id}>
              <div className="team-card-head">
                <div className={`team-avatar team-avatar-${member.id % 4}`}>{member.name.charAt(0)}</div>
                <span className="icon-button team-more" aria-hidden="true"><MoreHorizontal size={18} /></span>
              </div>
              <h3>{member.name}</h3>
              <p className="team-role">{member.role}</p>
              <a className="team-email" href={`mailto:${member.email}`}><Mail size={14} />{member.email}</a>
              <div className="team-card-footer">
                <span className="department-chip">{member.department}</span>
                <span className={`member-status member-status-${member.status.toLowerCase()}`}><i />{member.status}</span>
              </div>
            </article>
          )) : (
            <div className="empty-state empty-state-large"><div className="empty-state-icon"><Users size={22} /></div><strong>No people found</strong><p>Try a different search term.</p></div>
          )}
        </div>
      </section>

      {showInvite && (
        <Modal title="Invite a teammate" description="Draft an email invitation from your email app." onClose={() => setShowInvite(false)}>
          <div className="form-stack">
            <label className="field-label" htmlFor="invite-email">Teammate email</label>
            <input className="form-control" id="invite-email" type="email" placeholder="name@example.com" value={inviteEmail} onChange={(event) => setInviteEmail(event.target.value)} required />
            <p className="ui-only-note">This opens your email app. Taskora does not yet create team memberships or send invitations.</p>
            <div className="form-actions">
              <button type="button" className="button button-secondary" onClick={() => setShowInvite(false)}>Cancel</button>
              <a className={`button button-primary${!inviteUrl ? " button-disabled" : ""}`} href={inviteUrl || undefined} aria-disabled={!inviteUrl} onClick={(event) => { if (!inviteUrl) event.preventDefault(); }}>
                <Mail size={16} /> Draft email
              </a>
            </div>
          </div>
        </Modal>
      )}
    </AppShell>
  );
};

export default Team;
