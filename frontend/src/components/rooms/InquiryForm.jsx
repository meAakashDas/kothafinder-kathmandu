import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import useAuth from "../../hooks/useAuth.js";
import { createInquiry } from "../../api/inquiry.js";
import { validateInquiryForm } from "../../utils/validators.js";
import Card from "../ui/Card.jsx";
import Input from "../ui/Input.jsx";
import Textarea from "../ui/Textarea.jsx";
import Button from "../ui/Button.jsx";
import Alert from "../ui/Alert.jsx";

export function InquiryForm({ roomId, ownerId, isAvailable = true }) {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [preferredVisitDate, setPreferredVisitDate] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const todayIsoDate = new Date().toISOString().slice(0, 10);

  if (!user) {
    return (
      <Card padding="md" className="space-y-3">
        <h2 className="text-base font-semibold text-ink">
          Request a Room Visit
        </h2>
        <p className="text-sm text-ink-secondary leading-relaxed">
          Sign in with your seeker account to schedule a viewing directly with
          the room owner.
        </p>
        <Button
          variant="primary"
          size="md"
          fullWidth
          onClick={() => navigate("/login", { state: { from: location } })}
        >
          Sign In to Inquire
        </Button>
      </Card>
    );
  }

  if (user.id === ownerId) {
    return (
      <Card padding="md" className="space-y-3">
        <h2 className="text-base font-semibold text-ink">Your Listing</h2>
        <p className="text-sm text-ink-secondary leading-relaxed">
          This listing belongs to your account. Manage availability, details,
          and incoming inquiries from your owner dashboard.
        </p>
        <Link to="/owner/rooms" className="block">
          <Button variant="outline" size="md" fullWidth>
            Go to My Rooms
          </Button>
        </Link>
      </Card>
    );
  }

  if (user.role === "owner") {
    return (
      <Card padding="md" className="space-y-2">
        <h2 className="text-base font-semibold text-ink">
          Viewing Requests
        </h2>
        <p className="text-sm text-ink-secondary leading-relaxed">
          Viewing requests are reserved for seeker accounts. Register or sign in
          with a seeker account to contact owners about rooms.
        </p>
      </Card>
    );
  }

  if (isAvailable === false) {
    return (
      <Card padding="md" className="space-y-2">
        <h2 className="text-base font-semibold text-ink">
          Currently Unavailable
        </h2>
        <p className="text-sm text-ink-secondary leading-relaxed">
          The owner has marked this room as temporarily unavailable for new
          viewing requests.
        </p>
      </Card>
    );
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const validationError = validateInquiryForm({
      message,
      preferred_visit_date: preferredVisitDate,
    });
    if (validationError) {
      setError(validationError);
      setSuccess(false);
      return;
    }

    setSubmitting(true);
    setError("");
    setSuccess(false);
    try {
      await createInquiry({
        room_id: roomId,
        message: message.trim(),
        preferred_visit_date: preferredVisitDate || undefined,
      });
      setMessage("");
      setPreferredVisitDate("");
      setSuccess(true);
    } catch (err) {
      setError(err.message || "Unable to send viewing request.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card padding="md" className="space-y-4">
      <div>
        <h2 className="text-base font-semibold text-ink">
          Request a Direct Visit
        </h2>
        <p className="mt-0.5 text-xs text-ink-muted">
          Send your message directly to the property owner
        </p>
      </div>

      {success && (
        <Alert type="success">
          <span>Viewing request sent! </span>
          <Link to="/inquiries" className="font-semibold underline">
            Track your inquiries
          </Link>
        </Alert>
      )}

      <Alert type="error">{error}</Alert>

      <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>
        <Input
          id="inquiry-visit-date"
          name="preferred_visit_date"
          label="Preferred Visit Date (optional)"
          type="date"
          min={todayIsoDate}
          value={preferredVisitDate}
          onChange={(event) => {
            setPreferredVisitDate(event.target.value);
            if (error) setError("");
          }}
          disabled={submitting}
        />

        <Textarea
          id="inquiry-message"
          name="message"
          label="Message to Owner"
          rows={4}
          placeholder="Introduce yourself, preferred move-in timing, and questions about water or parking..."
          value={message}
          onChange={(event) => {
            setMessage(event.target.value);
            if (error) setError("");
          }}
          helperText="5 to 500 characters"
          disabled={submitting}
        />

        <Button
          type="submit"
          variant="primary"
          size="md"
          fullWidth
          loading={submitting}
        >
          Send Viewing Request
        </Button>
      </form>
    </Card>
  );
}

export default InquiryForm;
