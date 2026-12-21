import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Layers, Leaf, MoveRight } from "lucide-react";
import { supabase } from "../supabase";
import "../Dashboard.css";

const Signup = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSignup = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");
    try {
      const { data, error: signupError } = await supabase.auth.signUp({
        email: form.email.trim(),
        password: form.password,
        options: {
          data: { full_name: form.name.trim() },
          emailRedirectTo: `${window.location.origin}/`,
        },
      });
      if (signupError) {
        setError(signupError.message);
        return;
      }
      if (data.session) {
        navigate("/", { replace: true });
      } else {
        setSuccess("Account created. Check your email and confirm your address before signing in.");
      }
    } catch (requestError) {
      console.error("Signup failed:", requestError);
      setError(requestError instanceof Error ? requestError.message : "Unable to create your account.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-story">
        <Link to="/login" className="auth-brand"><span className="brand-mark"><Layers size={21} /></span><strong>Taskora</strong></Link>
        <div className="auth-story-copy">
          <span className="eyebrow"><Leaf size={14} /> A WORKSPACE THAT GROWS WITH YOU</span>
          <h1>Thoughtful teams<br />do their best work.</h1>
          <p>Start with a clear plan. Keep the people and progress that matter close.</p>
        </div>
        <div className="auth-story-card">
          <span className="auth-card-mark"><Leaf size={18} /></span>
          <div><strong>Less noise. More meaning.</strong><span>Your next chapter starts here.</span></div>
          <MoveRight size={17} />
        </div>
        <span className="auth-copyright">TASKORA · WORK WITH INTENTION</span>
      </section>

      <section className="auth-form-side">
        <div className="auth-form-wrap">
          <span className="eyebrow">GET STARTED</span>
          <h2>Create your account</h2>
          <p className="auth-intro">Set up your Taskora workspace in a moment.</p>
          <form className="form-stack auth-form" onSubmit={handleSignup}>
            <label className="field-label" htmlFor="signup-name">Full name</label>
            <input id="signup-name" className="form-control" type="text" autoComplete="name" placeholder="How should we address you?" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required maxLength={100} />
            <label className="field-label" htmlFor="signup-email">Email address</label>
            <input id="signup-email" className="form-control" type="email" autoComplete="email" placeholder="you@company.com" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required />
            <label className="field-label" htmlFor="signup-password">Password</label>
            <div className="password-field">
              <input id="signup-password" className="form-control" type={showPassword ? "text" : "password"} autoComplete="new-password" placeholder="At least 6 characters" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} minLength={6} required />
              <button type="button" className="password-toggle" onClick={() => setShowPassword((shown) => !shown)} aria-label={showPassword ? "Hide password" : "Show password"}>
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
            {error && <p className="form-alert" role="alert">{error}</p>}
            {success && <p className="form-success" role="status">{success}</p>}
            <button type="submit" className="button button-primary auth-submit" disabled={loading}>
              {loading ? <><span className="button-spinner" />Creating account…</> : <>Create account <MoveRight size={17} /></>}
            </button>
          </form>
          <p className="auth-switch">Already have an account? <Link to="/login">Sign in</Link></p>
          <p className="auth-security"><span /> Secured by Supabase authentication</p>
        </div>
      </section>
    </main>
  );
};

export default Signup;
