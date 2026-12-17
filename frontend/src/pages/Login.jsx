import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import useAuth from "../hooks/useAuth.js";
import { validateLoginForm } from "../utils/validators.js";
import AuthCard from "../components/auth/AuthCard.jsx";
import Input from "../components/ui/Input.jsx";
import PasswordInput from "../components/ui/PasswordInput.jsx";
import Button from "../components/ui/Button.jsx";
import Alert from "../components/ui/Alert.jsx";

const DEMO_ACCOUNTS = [
  { role: "Seeker", email: "student@ktmrooms.com", password: "Seeker@12345" },
  { role: "Owner", email: "sita.owner@ktmrooms.com", password: "Owner@12345" },
  { role: "Admin", email: "admin@ktmrooms.com", password: "Admin@12345" },
];

function getDefaultDestination(role) {
  if (role === "admin") {
    return "/admin";
  }
  if (role === "owner") {
    return "/owner/rooms";
  }
  return "/dashboard";
}

export default function Login() {
  const { login } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const notice = location.state?.notice || "";

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (error) {
      setError("");
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const validationError = validateLoginForm(form);
    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);
    setError("");
    try {
      const user = await login({
        email: form.email.trim(),
        password: form.password,
      });
      const fromPath = location.state?.from?.pathname;
      const fromSearch = location.state?.from?.search || "";
      const destination = fromPath
        ? `${fromPath}${fromSearch}`
        : getDefaultDestination(user?.role);
      navigate(destination, { replace: true });
    } catch (err) {
      setError(err.message || "Unable to sign in.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthCard
      title="Welcome back"
      subtitle="Sign in to manage saved rooms, viewing requests, or listings."
      footer={
        <span>
          New to KothaFinder?{" "}
          <Link
            to="/register"
            className="font-semibold text-accent hover:text-accent-hover"
          >
            Create an account
          </Link>
        </span>
      }
    >
      <div className="space-y-4">
        <Alert type="success">{notice}</Alert>
        <Alert type="error">{error}</Alert>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <Input
            label="Email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={form.email}
            onChange={handleChange}
            disabled={submitting}
          />

          <PasswordInput
            label="Password"
            name="password"
            autoComplete="current-password"
            placeholder="Enter your password"
            value={form.password}
            onChange={handleChange}
            disabled={submitting}
          />

          <Button
            type="submit"
            variant="primary"
            size="lg"
            fullWidth
            loading={submitting}
          >
            Sign In
          </Button>
        </form>

        <div className="rounded-xl bg-surface-muted border border-border p-3.5 text-xs text-ink-secondary">
          <p className="font-semibold text-ink mb-2">
            Demo accounts for testing (click to autofill):
          </p>
          <ul className="space-y-2">
            {DEMO_ACCOUNTS.map((account) => (
              <li
                key={account.email}
                className="flex flex-wrap items-center justify-between gap-2"
              >
                <span className="font-medium text-ink-muted">
                  {account.role}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setForm({
                      email: account.email,
                      password: account.password,
                    });
                    if (error) {
                      setError("");
                    }
                  }}
                  className="font-mono text-right text-accent hover:underline cursor-pointer"
                >
                  {account.email} / {account.password}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </AuthCard>
  );
}
