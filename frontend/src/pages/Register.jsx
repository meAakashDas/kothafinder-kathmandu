import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import useAuth from "../hooks/useAuth.js";
import { validateRegisterForm } from "../utils/validators.js";
import AuthCard from "../components/auth/AuthCard.jsx";
import Input from "../components/ui/Input.jsx";
import PasswordInput from "../components/ui/PasswordInput.jsx";
import Button from "../components/ui/Button.jsx";
import Alert from "../components/ui/Alert.jsx";

const ROLE_OPTIONS = [
  {
    value: "seeker",
    label: "Looking for a room",
    hint: "Save rooms and send visit requests",
  },
  {
    value: "owner",
    label: "Listing a room",
    hint: "Publish rooms and manage inquiries",
  },
];

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    role: "seeker",
    password: "",
    confirmPassword: "",
  });
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (error) {
      setError("");
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const validationError = validateRegisterForm(form);
    if (validationError) {
      setError(validationError);
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (!agreed) {
      setError("You must agree to the Terms & Conditions to register");
      return;
    }

    setSubmitting(true);
    setError("");
    try {
      await register({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        password: form.password,
        role: form.role,
      });
      navigate("/login", {
        replace: true,
        state: { notice: "Account created! Please sign in." },
      });
    } catch (err) {
      setError(err.message || "Unable to create account.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthCard
      title="Create your account"
      subtitle="Join KothaFinder as a room seeker or property owner in Kathmandu."
      footer={
        <span>
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-semibold text-accent hover:text-accent-hover"
          >
            Sign in
          </Link>
        </span>
      }
    >
      <div className="space-y-4">
        <Alert type="error">{error}</Alert>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <Input
            label="Full Name"
            name="name"
            type="text"
            autoComplete="name"
            placeholder="e.g. Sita Gurung"
            value={form.name}
            onChange={handleChange}
            disabled={submitting}
          />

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

          <Input
            label="Phone (optional)"
            name="phone"
            type="tel"
            autoComplete="tel"
            placeholder="98XXXXXXXX"
            value={form.phone}
            onChange={handleChange}
            disabled={submitting}
          />

          <div className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-ink">Account Type</span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {ROLE_OPTIONS.map((option) => {
                const selected = form.role === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={selected}
                    disabled={submitting}
                    onClick={() => {
                      setForm((prev) => ({ ...prev, role: option.value }));
                      if (error) {
                        setError("");
                      }
                    }}
                    className={[
                      "tactile-press text-left rounded-xl border p-3 transition-colors cursor-pointer",
                      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40",
                      selected
                        ? "border-accent bg-accent-soft text-ink"
                        : "border-border-strong bg-surface hover:bg-surface-muted text-ink-secondary",
                    ].join(" ")}
                  >
                    <span className="block text-sm font-semibold text-ink">
                      {option.label}
                    </span>
                    <span className="mt-0.5 block text-xs text-ink-muted">
                      {option.hint}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <PasswordInput
            label="Password"
            name="password"
            autoComplete="new-password"
            placeholder="At least 8 characters"
            value={form.password}
            onChange={handleChange}
            disabled={submitting}
          />

          <PasswordInput
            label="Confirm Password"
            name="confirmPassword"
            autoComplete="new-password"
            placeholder="Re-enter your password"
            value={form.confirmPassword}
            onChange={handleChange}
            disabled={submitting}
          />

          <label className="flex items-start gap-2.5 text-sm text-ink-secondary cursor-pointer select-none">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(event) => {
                setAgreed(event.target.checked);
                if (error) {
                  setError("");
                }
              }}
              disabled={submitting}
              className="mt-1 h-4 w-4 rounded border-border-strong text-accent focus:ring-accent"
            />
            <span>
              I agree to the{" "}
              <Link
                to="/terms"
                className="font-semibold text-accent hover:underline"
              >
                Terms &amp; Conditions
              </Link>
            </span>
          </label>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            fullWidth
            loading={submitting}
          >
            Create Account
          </Button>
        </form>
      </div>
    </AuthCard>
  );
}
