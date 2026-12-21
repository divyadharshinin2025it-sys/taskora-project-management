import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Layers, Leaf, MoveRight } from "lucide-react";
import { supabase } from "../supabase";
import "../Dashboard.css";

const Login = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const { error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (authError) {
        setError(authError.message);
        return;
      }
      navigate("/", { replace: true });
    } catch (requestError) {
      console.error("Login failed:", requestError);
      setError(requestError instanceof Error ? requestError.message : "Unable to sign in.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-story">
        <Link to="/login" className="auth-brand"><span className="brand-mark"><Layers size={21} /></span><strong>Taskora</strong></Link>
        <div className="auth-story-copy">
          <span className="eyebrow"><Leaf size={14} /> A CALMER WAY TO MAKE PROGRESS</span>
          <h1>Make good work<br />feel a little lighter.</h1>
          <p>Bring your projects, priorities, and people into one considered workspace.</p>
        </div>
        <div className="auth-story-card">
          <span className="auth-card-mark"><Leaf size={18} /></span>
          <div><strong>Clarity creates momentum.</strong><span>One thoughtful step at a time.</span></div>
          <MoveRight size={17} />
        </div>
        <span className="auth-copyright">TASKORA · WORK WITH INTENTION</span>
      </section>

      <section className="auth-form-side">
        <div className="auth-form-wrap">
          <span className="eyebrow">WELCOME BACK</span>
          <h2>Sign in to Taskora</h2>
          <p className="auth-intro">Pick up where your team left off.</p>
          <form className="form-stack auth-form" onSubmit={handleLogin}>
            <label className="field-label" htmlFor="login-email">Email address</label>
            <input id="login-email" className="form-control" type="email" autoComplete="email" placeholder="you@company.com" value={email} onChange={(event) => setEmail(event.target.value)} required />
            <label className="field-label" htmlFor="login-password">Password</label>
            <div className="password-field">
              <input id="login-password" className="form-control" type={showPassword ? "text" : "password"} autoComplete="current-password" placeholder="Enter your password" value={password} onChange={(event) => setPassword(event.target.value)} required />
              <button type="button" className="password-toggle" onClick={() => setShowPassword((shown) => !shown)} aria-label={showPassword ? "Hide password" : "Show password"}>
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
            {error && <p className="form-alert" role="alert">{error}</p>}
            <button type="submit" className="button button-primary auth-submit" disabled={loading}>
              {loading ? <><span className="button-spinner" />Signing in…</> : <>Sign in <MoveRight size={17} /></>}
            </button>
          </form>
          <p className="auth-switch">New to Taskora? <Link to="/signup">Create an account</Link></p>
          <p className="auth-security"><span /> Secured by Supabase authentication</p>
        </div>
      </section>
    </main>
  );
};

export default Login;
