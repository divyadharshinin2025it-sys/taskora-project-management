import { useEffect, useState } from "react";
import {
  Bell,
  Check,
  Globe,
  LockKeyhole,
  Palette,
  Save,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import AppShell from "../components/common/AppShell";
import { supabase } from "../supabase";
import "../Dashboard.css";

const preferenceOptions = [
  { key: "email", title: "Email notifications", description: "Receive workspace updates by email." },
  { key: "taskUpdates", title: "Task updates", description: "Hear when work moves forward." },
  { key: "projectUpdates", title: "Project updates", description: "Stay informed about project changes." },
  { key: "teamMessages", title: "Team messages", description: "Get a heads-up about new conversations." },
];

const Settings = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("Workspace member");
  const [timezone, setTimezone] = useState("Asia/Kolkata");
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profileError, setProfileError] = useState("");
  const [saved, setSaved] = useState(false);
  const [notifications, setNotifications] = useState({
    email: true,
    taskUpdates: true,
    projectUpdates: false,
    teamMessages: true,
  });
  const [theme, setTheme] = useState("Light");

  useEffect(() => {
    let active = true;
    supabase.auth.getUser().then(({ data, error }) => {
      if (!active) return;
      if (error) {
        setProfileError(error.message);
      } else {
        setName(data.user?.user_metadata?.full_name || "");
        setEmail(data.user?.email || "");
      }
      setLoadingProfile(false);
    }).catch((error) => {
      if (active) {
        setProfileError(error instanceof Error ? error.message : "Unable to load your profile.");
        setLoadingProfile(false);
      }
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "Dark") root.dataset.theme = "dark";
    else if (theme === "System" && window.matchMedia("(prefers-color-scheme: dark)").matches) root.dataset.theme = "dark";
    else delete root.dataset.theme;
    return () => { delete root.dataset.theme; };
  }, [theme]);

  const handleSaveProfile = async (event) => {
    event.preventDefault();
    setSaving(true);
    setSaved(false);
    setProfileError("");
    try {
      const { error } = await supabase.auth.updateUser({
        data: { full_name: name.trim() },
      });
      if (error) {
        setProfileError(error.message);
        return;
      }
      setSaved(true);
    } catch (requestError) {
      console.error("Unable to update profile:", requestError);
      setProfileError(
        requestError instanceof Error ? requestError.message : "Unable to save profile."
      );
    } finally {
      setSaving(false);
    }
  };

  const toggleNotification = (key) => {
    setNotifications((previous) => ({ ...previous, [key]: !previous[key] }));
  };

  return (
    <AppShell>
      <section className="page-section settings-page">
        <div className="page-intro-row">
          <div>
            <span className="eyebrow">YOUR SPACE, YOUR WAY</span>
            <h2 className="page-title">Make yourself at home.</h2>
            <p className="page-lede">Manage your profile and workspace preferences.</p>
          </div>
        </div>

        <div className="settings-layout">
          <nav className="settings-anchor-list" aria-label="Settings sections">
            <a href="#profile-settings" className="settings-anchor active"><UserRound size={16} /> Profile</a>
            <a href="#notification-settings" className="settings-anchor"><Bell size={16} /> Notifications</a>
            <a href="#appearance-settings" className="settings-anchor"><Palette size={16} /> Appearance</a>
            <a href="#security-settings" className="settings-anchor"><ShieldCheck size={16} /> Security</a>
          </nav>

          <div className="settings-content">
            <section id="profile-settings" className="content-panel settings-card">
              <div className="panel-heading">
                <div><span className="eyebrow">ACCOUNT</span><h2>Profile information</h2><p>Your name is saved to your Supabase account profile.</p></div>
                <span className="settings-section-icon"><UserRound size={18} /></span>
              </div>
              <form className="form-stack" onSubmit={handleSaveProfile}>
                <label className="field-label" htmlFor="settings-name">Full name</label>
                <input id="settings-name" className="form-control" value={name} onChange={(event) => { setName(event.target.value); setSaved(false); }} disabled={loadingProfile} maxLength={100} placeholder="Your name" required />
                <label className="field-label" htmlFor="settings-email">Email address</label>
                <input id="settings-email" className="form-control" type="email" value={email} readOnly aria-describedby="email-note" />
                <p id="email-note" className="field-note">Email changes require a separate verification flow.</p>
                <div className="form-grid-two">
                  <div>
                    <label className="field-label" htmlFor="settings-role">Role</label>
                    <input id="settings-role" className="form-control" value={role} onChange={(event) => setRole(event.target.value)} />
                  </div>
                  <div>
                    <label className="field-label" htmlFor="settings-timezone">Timezone</label>
                    <select id="settings-timezone" className="form-control" value={timezone} onChange={(event) => setTimezone(event.target.value)}>
                      <option value="Asia/Kolkata">India Standard Time</option>
                      <option value="Europe/London">London</option>
                      <option value="America/New_York">Eastern Time</option>
                    </select>
                  </div>
                </div>
                <p className="field-note">Role and timezone are page-only preferences; only your name is saved to Supabase.</p>
                {profileError && <p className="form-alert">{profileError}</p>}
                <div className="form-actions form-actions-start">
                  {saved && <span className="save-confirmation"><Check size={15} /> Profile saved</span>}
                  <button type="submit" className="button button-primary" disabled={saving || loadingProfile}>
                    <Save size={16} />{saving ? "Saving…" : "Save profile"}
                  </button>
                </div>
              </form>
            </section>

            <section id="notification-settings" className="content-panel settings-card">
              <div className="panel-heading">
                <div><span className="eyebrow">STAY IN THE LOOP</span><h2>Notifications</h2><p>Choose which updates you’d like to see in this preview.</p></div>
                <span className="settings-section-icon"><Bell size={18} /></span>
              </div>
              <div className="preference-list">
                {preferenceOptions.map((option) => (
                  <div className="preference-row" key={option.key}>
                    <div><strong>{option.title}</strong><span>{option.description}</span></div>
                    <button type="button" className={`toggle-switch${notifications[option.key] ? " toggle-on" : ""}`} onClick={() => toggleNotification(option.key)} aria-pressed={notifications[option.key]} aria-label={`${option.title}: ${notifications[option.key] ? "on" : "off"}`}><i /></button>
                  </div>
                ))}
              </div>
              <p className="ui-only-note">Notification preferences are currently held in page state only; no notification backend is connected.</p>
            </section>

            <section id="appearance-settings" className="content-panel settings-card">
              <div className="panel-heading">
                <div><span className="eyebrow">A LITTLE PERSONALITY</span><h2>Appearance</h2><p>Choose a theme for this browser session.</p></div>
                <span className="settings-section-icon"><Palette size={18} /></span>
              </div>
              <label className="field-label" htmlFor="theme-setting">Theme preference</label>
              <select id="theme-setting" className="form-control settings-theme-select" value={theme} onChange={(event) => setTheme(event.target.value)}>
                <option value="Light">Light</option><option value="Dark">Dark</option><option value="System">System</option>
              </select>
              <p className="ui-only-note">Theme selection is temporary and resets when you leave this page.</p>
            </section>

            <section id="security-settings" className="content-panel settings-card">
              <div className="panel-heading">
                <div><span className="eyebrow">ACCOUNT SAFETY</span><h2>Security & access</h2><p>Taskora authentication is managed by Supabase Auth.</p></div>
                <span className="settings-section-icon"><ShieldCheck size={18} /></span>
              </div>
              <div className="security-info-row"><span className="security-info-icon"><LockKeyhole size={17} /></span><div><strong>Password & sign-in</strong><span>Password changes and recovery are not implemented in this app yet.</span></div></div>
              <div className="security-info-row"><span className="security-info-icon"><Globe size={17} /></span><div><strong>Session security</strong><span>Your protected pages require an authenticated Supabase session.</span></div></div>
            </section>
          </div>
        </div>
      </section>
    </AppShell>
  );
};

export default Settings;
