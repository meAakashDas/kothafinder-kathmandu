import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import useAuth from "../hooks/useAuth.js";
import {
  getSentInquiries,
  getReceivedInquiries,
  respondToInquiry,
} from "../api/inquiry.js";
import { formatDate, formatNPR } from "../utils/formatters.js";
import Container from "../components/layout/Container.jsx";
import Card from "../components/ui/Card.jsx";
import Badge from "../components/ui/Badge.jsx";
import Button from "../components/ui/Button.jsx";
import Input from "../components/ui/Input.jsx";
import Alert from "../components/ui/Alert.jsx";
import Loader from "../components/ui/Loader.jsx";
import EmptyState from "../components/ui/EmptyState.jsx";

const STATUS_PILLS = [
  { key: "all", label: "All" },
  { key: "pending", label: "Pending" },
  { key: "accepted", label: "Accepted" },
  { key: "declined", label: "Declined" },
];

const STATUS_BADGE = {
  pending: { variant: "warning", label: "Pending" },
  accepted: { variant: "success", label: "Accepted" },
  declined: { variant: "danger", label: "Declined" },
};

export default function Inquiries() {
  const { user } = useAuth();
  const [adminTab, setAdminTab] = useState("received");
  const [statusFilter, setStatusFilter] = useState("all");
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [replyDrafts, setReplyDrafts] = useState({});
  const [respondingId, setRespondingId] = useState(null);

  const activeBox =
    user?.role === "seeker"
      ? "sent"
      : user?.role === "owner"
        ? "received"
        : adminTab;

  useEffect(() => {
    if (!user) {
      return undefined;
    }

    let active = true;

    async function loadInquiries() {
      setLoading(true);
      setError("");
      try {
        const data =
          activeBox === "received"
            ? await getReceivedInquiries()
            : await getSentInquiries();
        if (active) {
          setInquiries(Array.isArray(data?.inquiries) ? data.inquiries : []);
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Failed to load viewing inquiries.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadInquiries();
    return () => {
      active = false;
    };
  }, [user, activeBox]);

  const filteredInquiries = useMemo(() => {
    if (statusFilter === "all") {
      return inquiries;
    }
    return inquiries.filter((item) => item.status === statusFilter);
  }, [inquiries, statusFilter]);

  async function handleRespond(inquiryId, nextStatus) {
    const draft = (replyDrafts[inquiryId] || "").trim();
    if (draft.length > 500) {
      setError("Owner reply must not exceed 500 characters.");
      return;
    }

    setRespondingId(inquiryId);
    setError("");
    setNotice("");
    try {
      const data = await respondToInquiry(inquiryId, {
        status: nextStatus,
        owner_reply: draft || undefined,
      });
      const updated = data?.inquiry;
      if (updated) {
        setInquiries((prev) =>
          prev.map((item) =>
            item.id === inquiryId
              ? {
                  ...item,
                  status: updated.status,
                  owner_reply: updated.owner_reply,
                }
              : item
          )
        );
      }
      setNotice(
        nextStatus === "accepted"
          ? "Viewing request accepted."
          : "Viewing request declined."
      );
    } catch (err) {
      setError(err.message || "Unable to update inquiry status.");
    } finally {
      setRespondingId(null);
    }
  }

  return (
    <section className="py-10 sm:py-12">
      <Container className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-accent">
              Direct Visit Requests
            </p>
            <h1 className="display mt-1 text-3xl font-bold text-ink">
              {activeBox === "received"
                ? "Received Viewing Requests"
                : "Sent Viewing Inquiries"}
            </h1>
            <p className="mt-1.5 text-sm text-ink-secondary">
              {activeBox === "received"
                ? "Review seeker inquiries and confirm or decline visit times."
                : "Track owner responses and view confirmed phone contacts."}
            </p>
          </div>

          {user?.role === "admin" && (
            <div className="inline-flex rounded-xl bg-surface p-1 border border-border shadow-sm self-start">
              <button
                type="button"
                onClick={() => setAdminTab("received")}
                className={[
                  "rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
                  adminTab === "received"
                    ? "bg-accent text-white"
                    : "text-ink-secondary hover:text-ink",
                ].join(" ")}
              >
                Received
              </button>
              <button
                type="button"
                onClick={() => setAdminTab("sent")}
                className={[
                  "rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
                  adminTab === "sent"
                    ? "bg-accent text-white"
                    : "text-ink-secondary hover:text-ink",
                ].join(" ")}
              >
                Sent
              </button>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {STATUS_PILLS.map((pill) => {
            const active = statusFilter === pill.key;
            return (
              <button
                key={pill.key}
                type="button"
                aria-pressed={active}
                onClick={() => setStatusFilter(pill.key)}
                className={[
                  "tactile-press rounded-full px-3.5 py-1.5 text-xs font-semibold border transition-colors cursor-pointer",
                  active
                    ? "bg-accent text-white border-accent"
                    : "bg-surface text-ink-secondary border-border-strong hover:bg-surface-muted",
                ].join(" ")}
              >
                {pill.label}
              </button>
            );
          })}
        </div>

        <Alert type="success">{notice}</Alert>
        <Alert type="error">{error}</Alert>

        {loading ? (
          <Loader text="Loading inquiries..." />
        ) : filteredInquiries.length === 0 ? (
          <EmptyState
            title="No inquiries found"
            description={
              activeBox === "received"
                ? "When seekers request a visit for your approved rooms, their requests will appear here."
                : "Browse available rooms in Kathmandu and send a visit inquiry to connect directly with owners."
            }
            action={
              activeBox === "sent" ? (
                <Link to="/rooms">
                  <Button variant="primary" size="md">
                    Browse Rooms
                  </Button>
                </Link>
              ) : null
            }
          />
        ) : (
          <div className="space-y-4">
            {filteredInquiries.map((inquiry) => {
              const badge =
                STATUS_BADGE[inquiry.status] || STATUS_BADGE.pending;
              const isBusy = respondingId === inquiry.id;
              const canRespond =
                activeBox === "received" &&
                inquiry.status === "pending" &&
                (user?.role === "owner" || user?.role === "admin");

              return (
                <Card key={inquiry.id} padding="md" className="space-y-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant={badge.variant}>{badge.label}</Badge>
                        <span className="text-xs text-ink-muted">
                          Sent {formatDate(inquiry.created_at)}
                        </span>
                        {inquiry.preferred_visit_date && (
                          <Badge variant="info">
                            Preferred Visit:{" "}
                            {formatDate(inquiry.preferred_visit_date)}
                          </Badge>
                        )}
                      </div>

                      <Link
                        to={`/rooms/${inquiry.room_id}`}
                        className="inline-block text-base font-semibold text-ink hover:text-accent transition-colors"
                      >
                        {inquiry.room_title}
                      </Link>
                      <p className="text-sm text-ink-muted">
                        {inquiry.room_area} &middot;{" "}
                        {formatNPR(inquiry.room_monthly_rent)}/mo
                      </p>
                    </div>

                    <div className="rounded-xl bg-surface-muted border border-border px-3.5 py-2.5 text-xs space-y-1 shrink-0">
                      {activeBox === "received" ? (
                        <>
                          <p className="font-semibold text-ink">
                            Seeker: {inquiry.seeker_name}
                          </p>
                          <p className="text-ink-secondary">
                            {inquiry.seeker_email}
                          </p>
                          <p className="text-ink-secondary">
                            Phone: {inquiry.seeker_phone || "Not provided"}
                          </p>
                        </>
                      ) : (
                        <>
                          <p className="font-semibold text-ink">
                            Owner: {inquiry.owner_name}
                          </p>
                          {inquiry.status === "accepted" ? (
                            <p className="font-semibold text-success">
                              Owner Phone:{" "}
                              {inquiry.owner_phone || "Not provided"}
                            </p>
                          ) : (
                            <p className="text-ink-muted">
                              Phone revealed once accepted
                            </p>
                          )}
                        </>
                      )}
                    </div>
                  </div>

                  <div className="rounded-xl bg-canvas border border-border px-4 py-3">
                    <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                      Inquiry Message
                    </p>
                    <p className="mt-1 text-sm text-ink-secondary leading-relaxed">
                      {inquiry.message}
                    </p>
                  </div>

                  {inquiry.status === "accepted" && activeBox === "sent" && (
                    <Alert type="success" title="Visit Request Accepted">
                      Call {inquiry.owner_name} at{" "}
                      <span className="font-semibold">
                        {inquiry.owner_phone || "listed owner number"}
                      </span>{" "}
                      to coordinate your visit.
                    </Alert>
                  )}

                  {inquiry.owner_reply && (
                    <div className="rounded-xl bg-accent-soft/60 border border-accent/20 px-4 py-3">
                      <p className="text-xs font-semibold uppercase tracking-wider text-accent">
                        Owner Reply
                      </p>
                      <p className="mt-1 text-sm text-ink leading-relaxed">
                        {inquiry.owner_reply}
                      </p>
                    </div>
                  )}

                  {canRespond && (
                    <div className="pt-3 border-t border-border flex flex-col gap-3 sm:flex-row sm:items-end">
                      <div className="flex-1">
                        <Input
                          id={`reply-${inquiry.id}`}
                          label="Reply Note (optional)"
                          placeholder="Confirm exact visit timing or landmark instructions..."
                          maxLength={500}
                          value={replyDrafts[inquiry.id] || ""}
                          onChange={(event) =>
                            setReplyDrafts((prev) => ({
                              ...prev,
                              [inquiry.id]: event.target.value,
                            }))
                          }
                          disabled={isBusy}
                        />
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <Button
                          variant="primary"
                          size="md"
                          disabled={isBusy}
                          loading={isBusy}
                          onClick={() => handleRespond(inquiry.id, "accepted")}
                        >
                          Accept Visit
                        </Button>
                        <Button
                          variant="danger"
                          size="md"
                          disabled={isBusy}
                          onClick={() => handleRespond(inquiry.id, "declined")}
                        >
                          Decline
                        </Button>
                      </div>
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        )}
      </Container>
    </section>
  );
}
