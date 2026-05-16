import React, { useState, useEffect } from "react";
import { api } from "../api";

const topics = [
  "Login & Credentials",
  "Funds & Withdrawal",
  "Trading & Orders",
  "Holdings & Positions",
  "Technical Issue",
  "Other",
];

const fmt = (iso) => new Date(iso).toLocaleString("en-IN", {
  day: "2-digit", month: "short", year: "numeric",
  hour: "2-digit", minute: "2-digit", hour12: true,
});

const statusColor = { OPEN: "#f59e0b", CLOSED: "#3fb950" };

function Support() {
  const [tickets, setTickets] = useState([]);
  const [form, setForm] = useState({ topic: "", message: "" });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const [view, setView] = useState("new"); // "new" | "history"

  const fetchTickets = () => {
    api.get("/myTickets").then((res) => setTickets(res.data)).catch(() => {});
  };

  useEffect(() => { fetchTickets(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(""); setSuccess(""); setLoading(true);
    try {
      await api.post("/ticket", form);
      setSuccess("Ticket raised successfully! We'll respond soon.");
      setForm({ topic: "", message: "" });
      fetchTickets();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to submit ticket.");
    } finally {
      setLoading(false);
    }
  };

  const handleClose = async (id) => {
    try {
      await api.patch(`/ticket/${id}/close`);
      fetchTickets();
    } catch {}
  };

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <h3 style={styles.title}>Support</h3>
        <div style={styles.tabs}>
          <button style={{ ...styles.tab, ...(view === "new" ? styles.tabActive : {}) }} onClick={() => setView("new")}>Raise Ticket</button>
          <button style={{ ...styles.tab, ...(view === "history" ? styles.tabActive : {}) }} onClick={() => setView("history")}>
            My Tickets {tickets.length > 0 && <span style={styles.badge}>{tickets.length}</span>}
          </button>
        </div>
      </div>

      {view === "new" && (
        <div style={styles.formWrap}>
          {success && <div style={styles.alertSuccess}>{success}</div>}
          {error && <div style={styles.alertError}>{error}</div>}

          <form onSubmit={handleSubmit}>
            <div style={styles.field}>
              <label style={styles.label}>Topic</label>
              <select style={styles.input} value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })} required>
                <option value="">Select a topic</option>
                {topics.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div style={styles.field}>
              <label style={styles.label}>Describe your issue</label>
              <textarea style={{ ...styles.input, minHeight: "140px", resize: "vertical" }} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="Explain your issue in detail..." required />
            </div>
            <button type="submit" style={styles.btn} disabled={loading}>
              {loading ? "Submitting..." : "Submit Ticket"}
            </button>
          </form>
        </div>
      )}

      {view === "history" && (
        <div style={styles.historyWrap}>
          {tickets.length === 0 ? (
            <div style={styles.empty}>
              <p style={styles.emptyText}>No tickets raised yet.</p>
            </div>
          ) : (
            tickets.map((t) => (
              <div key={t._id} style={styles.ticketCard}>
                <div style={styles.ticketTop}>
                  <div>
                    <span style={styles.ticketTopic}>{t.topic}</span>
                    <span style={{ ...styles.statusBadge, color: statusColor[t.status], borderColor: statusColor[t.status] }}>
                      {t.status}
                    </span>
                  </div>
                  <span style={styles.ticketDate}>{fmt(t.createdAt)}</span>
                </div>
                <p style={styles.ticketMsg}>{t.message}</p>
                {t.status === "OPEN" && (
                  <button style={styles.closeBtn} onClick={() => handleClose(t._id)}>Mark as Closed</button>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

const styles = {
  page: { padding: "24px 0" },
  header: { marginBottom: "28px" },
  title: { fontSize: "1.3rem", fontWeight: 600, color: "#ffffff", marginBottom: "16px" },
  tabs: { display: "flex", gap: "8px" },
  tab: { padding: "8px 20px", borderRadius: "6px", border: "1px solid #21262d", background: "transparent", color: "#8b949e", cursor: "pointer", fontSize: "0.875rem", fontWeight: 500 },
  tabActive: { background: "#00d4ff", color: "#0d1117", border: "1px solid #00d4ff" },
  badge: { background: "#f85149", color: "#fff", borderRadius: "10px", padding: "1px 7px", fontSize: "0.7rem", marginLeft: "6px" },

  formWrap: { maxWidth: "560px" },
  field: { marginBottom: "20px" },
  label: { display: "block", color: "#8b949e", fontSize: "0.85rem", marginBottom: "8px", fontWeight: 500 },
  input: { width: "100%", background: "#161b22", border: "1px solid #21262d", borderRadius: "8px", padding: "12px 16px", color: "#e6edf3", fontSize: "0.9rem", outline: "none", boxSizing: "border-box" },
  btn: { background: "#00d4ff", color: "#0d1117", border: "none", borderRadius: "8px", padding: "12px 28px", fontSize: "0.95rem", fontWeight: 700, cursor: "pointer" },
  alertSuccess: { background: "rgba(63,185,80,0.12)", border: "1px solid rgba(63,185,80,0.3)", color: "#3fb950", borderRadius: "8px", padding: "12px 16px", marginBottom: "20px", fontSize: "0.875rem" },
  alertError: { background: "rgba(248,81,73,0.12)", border: "1px solid rgba(248,81,73,0.3)", color: "#f85149", borderRadius: "8px", padding: "12px 16px", marginBottom: "20px", fontSize: "0.875rem" },

  historyWrap: { display: "flex", flexDirection: "column", gap: "16px" },
  empty: { textAlign: "center", padding: "60px 0" },
  emptyText: { color: "#6e7681", fontSize: "0.95rem" },
  ticketCard: { background: "#161b22", border: "1px solid #21262d", borderRadius: "10px", padding: "20px 24px" },
  ticketTop: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px", flexWrap: "wrap", gap: "8px" },
  ticketTopic: { color: "#e6edf3", fontWeight: 600, fontSize: "0.95rem", marginRight: "10px" },
  statusBadge: { fontSize: "0.72rem", fontWeight: 700, border: "1px solid", borderRadius: "10px", padding: "2px 10px", textTransform: "uppercase" },
  ticketDate: { color: "#6e7681", fontSize: "0.78rem" },
  ticketMsg: { color: "#8b949e", fontSize: "0.875rem", lineHeight: 1.6, margin: "0 0 14px" },
  closeBtn: { background: "transparent", border: "1px solid #21262d", color: "#8b949e", borderRadius: "6px", padding: "6px 14px", fontSize: "0.8rem", cursor: "pointer" },
};

export default Support;
