import { useEffect, useState } from "react";
import { CircleAlert, Eye, EyeOff, Lock, Mail, User } from "lucide-react";
import { signup } from "../auth";
import AuthShell from "./AuthShell";
import SocialAuth from "./SocialAuth";

export default function Signup({ onSuccess, onSwitch, onBack }) {
  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });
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

    if (!form.name.trim()) return setError("Please enter your name.");
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) return setError("Enter a valid email address.");
    if (form.password.length < 8) return setError("Password must be at least 8 characters.");
    if (form.password !== form.confirm) return setError("The two passwords do not match.");

    setBusy(true);
    try {
      const user = await signup(form);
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
      headline={<>Speed up your work<br />with PayEasy</>}
      text="Create your account and start sending smarter invoices in a minute."
    >
      <form className="auth-form" onSubmit={submit} noValidate>
        <h1>Create your account</h1>
        <p className="auth-sub">Start sending smarter invoices in a minute.</p>

        {error && (
          <div className="auth-error" role="alert">
            <CircleAlert size={16} />
            {error}
          </div>
        )}
        <SocialAuth label="Register with:" onSelect={social} />
        <label>
          Full name
          <div className="auth-field">
            <User size={16} />
            <input
              value={form.name}
              onChange={set("name")}
              placeholder="Your name"
              maxLength={40}
              autoComplete="name"
              autoFocus
            />
          </div>
        </label>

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
              placeholder="At least 8 characters"
              autoComplete="new-password"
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

        <label>
          Confirm password
          <div className="auth-field">
            <Lock size={16} />
            <input
              type={showPassword ? "text" : "password"}
              value={form.confirm}
              onChange={set("confirm")}
              placeholder="Repeat your password"
              autoComplete="new-password"
            />
          </div>
        </label>

        <button className="auth-submit" type="submit" disabled={busy}>
          {busy ? "Creating account..." : "Create account"}
        </button>

        <p className="auth-switch">
          Already have an account?{" "}
          <button type="button" onClick={onSwitch}>
            Log in
          </button>
        </p>
      </form>
    </AuthShell>
  );
}