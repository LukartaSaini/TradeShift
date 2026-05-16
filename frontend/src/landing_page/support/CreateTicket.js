import React, { useState } from "react";

const faqs = [
  { q: "How do I open an account?", a: "Click 'Get Started' on the homepage and fill in your details. Account activation takes less than 5 minutes." },
  { q: "What is the brokerage for delivery trades?", a: "Equity delivery trades are completely free — ₹0 brokerage. Intraday and F&O trades are charged at a flat ₹20 per order." },
  { q: "How do I add funds to my account?", a: "Log in to your dashboard, go to the Funds section, and use UPI, Net Banking, or NEFT/RTGS to add money instantly." },
];

const topics = [
  "Account Opening",
  "Funds & Withdrawal",
  "Trading & Orders",
  "Technical Issue",
  "Other",
];

function CreateTicket() {
  const [formData, setFormData] = useState({ name: "", email: "", topic: "", message: "" });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const [openFaq, setOpenFaq] = useState(null);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(""); setSuccess(""); setLoading(true);
    try {
      const res = await fetch("http://localhost:3002/createTicket", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (!res.ok) setError(data.message || "Something went wrong");
      else {
        setSuccess("Message sent! We'll get back to you within 24 hours.");
        setFormData({ name: "", email: "", topic: "", message: "" });
      }
    } catch {
      setError("Unable to connect to server. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section style={styles.section}>
      <div style={styles.container}>

        {/* Header */}
        <div style={styles.header}>
          <span style={styles.badge}>Support</span>
          <h1 style={styles.heading}>How can we <span style={styles.accent}>help you?</span></h1>
          <p style={styles.sub}>Can't login or need help? Reach out below — no account needed.</p>
        </div>

        <div style={styles.grid}>

          {/* FAQ */}
          <div style={styles.faqCol}>
            <h2 style={styles.colHeading}>Frequently Asked Questions</h2>
            <div style={styles.faqList}>
              {faqs.map((faq, i) => (
                <div key={i} style={styles.faqItem} onClick={() => setOpenFaq(openFaq === i ? null : i)}>
                  <div style={styles.faqQ}>
                    <span>{faq.q}</span>
                    <span style={styles.faqIcon}>{openFaq === i ? "−" : "+"}</span>
                  </div>
                  {openFaq === i && <p style={styles.faqA}>{faq.a}</p>}
                </div>
              ))}
            </div>
          </div>

          {/* Contact Form */}
          <div style={styles.formCol}>
            <h2 style={styles.colHeading}>Send us a Message</h2>

            {success && <div style={styles.alertSuccess}>{success}</div>}
            {error && <div style={styles.alertError}>{error}</div>}

            <form onSubmit={handleSubmit}>
              <div style={styles.field}>
                <label style={styles.label}>Full Name</label>
                <input style={styles.input} type="text" name="name" value={formData.name} onChange={handleChange} placeholder="Your name" required />
              </div>
              <div style={styles.field}>
                <label style={styles.label}>Email Address</label>
                <input style={styles.input} type="email" name="email" value={formData.email} onChange={handleChange} placeholder="you@example.com" required />
              </div>
              <div style={styles.field}>
                <label style={styles.label}>Topic</label>
                <select style={styles.input} name="topic" value={formData.topic} onChange={handleChange} required>
                  <option value="">Select a topic</option>
                  {topics.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div style={styles.field}>
                <label style={styles.label}>Message</label>
                <textarea style={{ ...styles.input, resize: "vertical", minHeight: "120px" }} name="message" value={formData.message} onChange={handleChange} placeholder="Describe your issue..." required />
              </div>
              <button type="submit" style={styles.btn} disabled={loading}>
                {loading ? "Sending..." : "Send Message"}
              </button>
            </form>
          </div>

        </div>
      </div>
    </section>
  );
}

const styles = {
  section: { background: "#0a0f1e", minHeight: "100vh", padding: "80px 0" },
  container: { maxWidth: "1100px", margin: "0 auto", padding: "0 24px" },
  header: { textAlign: "center", marginBottom: "60px" },
  badge: { display: "inline-block", background: "rgba(0,212,255,0.1)", color: "#00d4ff", border: "1px solid rgba(0,212,255,0.3)", borderRadius: "20px", padding: "6px 16px", fontSize: "0.8rem", marginBottom: "16px" },
  heading: { fontSize: "2.6rem", fontWeight: 800, color: "#fff", marginBottom: "12px" },
  accent: { color: "#00d4ff" },
  sub: { color: "#a0aec0", fontSize: "1rem" },
  grid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "48px" },
  colHeading: { fontSize: "1.2rem", fontWeight: 600, color: "#fff", marginBottom: "24px" },

  // FAQ
  faqCol: {},
  faqList: { display: "flex", flexDirection: "column", gap: "8px", marginBottom: "32px" },
  faqItem: { background: "#111827", border: "1px solid #1f2937", borderRadius: "10px", padding: "16px 20px", cursor: "pointer" },
  faqQ: { display: "flex", justifyContent: "space-between", alignItems: "center", color: "#e2e8f0", fontSize: "0.9rem", fontWeight: 500 },
  faqIcon: { color: "#00d4ff", fontSize: "1.2rem", fontWeight: 700, marginLeft: "12px" },
  faqA: { color: "#a0aec0", fontSize: "0.875rem", lineHeight: 1.7, marginTop: "12px", marginBottom: 0 },

  // Form
  formCol: {},
  field: { marginBottom: "20px" },
  label: { display: "block", color: "#a0aec0", fontSize: "0.85rem", marginBottom: "8px", fontWeight: 500 },
  input: { width: "100%", background: "#111827", border: "1px solid #1f2937", borderRadius: "8px", padding: "12px 16px", color: "#e2e8f0", fontSize: "0.9rem", outline: "none", boxSizing: "border-box" },
  btn: { width: "100%", background: "#00d4ff", color: "#0a0f1e", border: "none", borderRadius: "8px", padding: "14px", fontSize: "1rem", fontWeight: 700, cursor: "pointer" },
  alertSuccess: { background: "rgba(63,185,80,0.12)", border: "1px solid rgba(63,185,80,0.3)", color: "#3fb950", borderRadius: "8px", padding: "12px 16px", marginBottom: "20px", fontSize: "0.9rem" },
  alertError: { background: "rgba(248,81,73,0.12)", border: "1px solid rgba(248,81,73,0.3)", color: "#f85149", borderRadius: "8px", padding: "12px 16px", marginBottom: "20px", fontSize: "0.9rem" },
};

export default CreateTicket;
