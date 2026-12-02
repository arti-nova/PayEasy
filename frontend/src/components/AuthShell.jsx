import { ArrowLeft } from "lucide-react";
import logo from "../assets/logo.gif";
import "./Auth.css";

export default function AuthShell({ onBack, headline, text, children }) {
  return (
    <div className="auth-page">
      <aside className="auth-hero">
        <div className="auth-hero-top">
          <div className="auth-brand">
            <img src={logo} alt="" />
            <span>PayEasy</span>
          </div>
          <button type="button" className="auth-back" onClick={onBack}>
            <ArrowLeft size={16} />
            Back to home
          </button>
        </div>

        <div className="auth-hero-bottom">
          <h2>{headline}</h2>
          <p>{text}</p>
        </div>
      </aside>

      <main className="auth-panel">{children}</main>
    </div>
  );
}