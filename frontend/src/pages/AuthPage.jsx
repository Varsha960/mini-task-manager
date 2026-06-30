import { Eye, EyeOff, LockKeyhole, Mail, UserRound } from "lucide-react";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";

const passwordHint = "Use 8+ characters with uppercase, lowercase, number, and special character.";
const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;

const iconWrapStyle = {
  display: "flex",
  alignItems: "center",
  gap: "8px",
};

const inputStyle = {
  flex: 1,
  height: "100%",
  lineHeight: "normal",
};

export default function AuthPage() {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const { login, signup, authLoading } = useAuth();

  const isSignup = mode === "signup";

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (isSignup && !PASSWORD_REGEX.test(form.password)) {
      setError(passwordHint);
      return;
    }

    try {
      if (isSignup) {
        await signup(form);
      } else {
        await login({ email: form.email, password: form.password });
      }
    } catch (err) {
      setError(err.response?.data?.message || "Authentication failed");
    }
  }

  return (
    <main className="auth-shell auth-shell-centered">
      <section className="auth-panel" aria-label="Authentication form">
        <div className="auth-brand">
          <div className="app-mark" aria-hidden="true">
            <LockKeyhole size={24} />
          </div>
          <p className="eyebrow">Mini Task Manager</p>
        </div>

        <p className="auth-copy">{isSignup ? "Create your account to start managing tasks." : "Login to continue to your workspace."}</p>

        <div className="segmented">
          <button className={mode === "login" ? "active" : ""} onClick={() => setMode("login")} type="button">
            Login
          </button>
          <button className={mode === "signup" ? "active" : ""} onClick={() => setMode("signup")} type="button">
            Signup
          </button>
        </div>

        <form onSubmit={handleSubmit} className="stack">
          {isSignup && (
            <label>
              Name
              <div className="input-with-icon" style={iconWrapStyle}>
                <UserRound size={17} aria-hidden="true" />
                <input name="name" value={form.name} onChange={updateField} placeholder="Your name" required style={inputStyle} />
              </div>
            </label>
          )}

          <label>
            Email
            <div className="input-with-icon" style={iconWrapStyle}>
              <Mail size={17} aria-hidden="true" />
              <input name="email" type="email" value={form.email} onChange={updateField} placeholder="you@example.com" required style={inputStyle} />
            </div>
          </label>

          <label>
            Password
            <div className="input-with-icon password-field" style={iconWrapStyle}>
              <LockKeyhole size={17} aria-hidden="true" />
              <input
                name="password"
                type={showPassword ? "text" : "password"}
                value={form.password}
                onChange={updateField}
                placeholder="Minimum 8 characters"
                minLength={8}
                required
                style={inputStyle}
              />
              <button
                className="icon-toggle"
                type="button"
                onClick={() => setShowPassword((current) => !current)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                style={{ display: "flex", alignItems: "center", marginLeft: "auto", background: "none", border: "none", cursor: "pointer" }}
              >
                {showPassword ? <EyeOff size={17} aria-hidden="true" /> : <Eye size={17} aria-hidden="true" />}
              </button>
            </div>
            {isSignup && <small className="field-hint">{passwordHint}</small>}
          </label>

          {error && <p className="error-message">{error}</p>}

          <button className="primary-button" disabled={authLoading} type="submit">
            {authLoading ? "Please wait..." : isSignup ? "Create account" : "Login"}
          </button>
        </form>
      </section>
    </main>
  );
}