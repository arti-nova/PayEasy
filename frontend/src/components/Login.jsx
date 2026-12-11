import { useEffect, useState } from "react";
import { CircleAlert, Eye, EyeOff, Lock, Mail } from "lucide-react";
import { login } from "../auth";
import AuthShell from "./AuthShell";
import SocialAuth from "./SocialAuth";

export default function Login({ onSuccess, onSwitch, onBack }) {
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });
const social = (provider) => {
  const base = import.meta.env.DEV
    ? import.meta.env.VITE_API_URL || "http://localhost:5000"
    : "";
  window.location.href = `${base}/api/auth/${provider.toLowerCase()}`;
};
  const submit = async (e) => {
    e.preventDefault();
    setError("");

    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) {
      return setError("Enter a valid email address.");
    }
    if (!form.password) {
      return setError("Enter your password.");
    }

    setBusy(true);
    try {
      const user = await login(form);
      onSuccess(user);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell
      onBack={onBack}
      headline={<>Get paid faster,<br />with smarter invoices</>}
      text="Log in to pick up right where you left off."
    >
      <form className="auth-form" onSubmit={submit} noValidate>
        <h1>Welcome back</h1>
        <p className="auth-sub">Log in to open your PayEasy dashboard.</p>

        {error && (
          <div className="auth-error" role="alert">
            <CircleAlert size={16} />
            {error}
          </div>
        )}
        <SocialAuth label="Log in with:" onSelect={social} />
        <label>
          Email
          <div className="auth-field">
            <Mail size={16} />
            <input
              type="email"
              value={form.email}
              onChange={set("email")}
              placeholder="you@example.com"
              autoComplete="email"
              autoFocus
            />
          </div>
        </label>

        <label>
          Password
          <div className="auth-field">
            <Lock size={16} />
            <input
              type={showPassword ? "text" : "password"}
              value={form.password}
              onChange={set("password")}
              placeholder="Your password"
              autoComplete="current-password"
            />
            <button
              type="button"
              className="auth-eye"
              onClick={() => setShowPassword((s) => !s)}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </label>

        <button className="auth-submit" type="submit" disabled={busy}>
          {busy ? "Logging in..." : "Log in"}
        </button>

        <p className="auth-switch">
          New to PayEasy?{" "}
          <button type="button" onClick={onSwitch}>
            Create an account
          </button>
        </p>
      </form>
    </AuthShell>
  );
}