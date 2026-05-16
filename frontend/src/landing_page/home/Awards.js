import React from "react";

const numbers = [
  { value: "2M+", label: "Registered Users" },
  { value: "₹0", label: "Delivery Brokerage" },
  { value: "15%", label: "Retail Order Volume" },
  { value: "99.9%", label: "Platform Uptime" },
];

function Awards() {
  return (
    <section style={styles.section}>
      <div style={styles.container}>
        <div style={styles.left}>
          <h2 style={styles.heading}>India's most trusted <span style={styles.accent}>trading platform</span></h2>
          <p style={styles.sub}>
            Millions of investors trust TradeShift for transparent pricing, reliable execution,
            and a platform that puts their interests first — always.
          </p>
          <ul style={styles.list}>
            {["Zero hidden charges", "Regulated and compliant", "24/7 portfolio access", "Instant order execution"].map((item) => (
              <li key={item} style={styles.listItem}>
                <span style={styles.check}>✓</span> {item}
              </li>
            ))}
          </ul>
        </div>
        <div style={styles.right}>
          <div style={styles.grid}>
            {numbers.map((n) => (
              <div key={n.label} style={styles.card}>
                <span style={styles.value}>{n.value}</span>
                <span style={styles.label}>{n.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

const styles = {
  section: { background: "#0a0f1e", padding: "80px 0" },
  container: { maxWidth: "1200px", margin: "0 auto", padding: "0 24px", display: "flex", alignItems: "center", gap: "64px", flexWrap: "wrap" },
  left: { flex: 1, minWidth: "280px" },
  heading: { color: "#fff", fontSize: "2rem", fontWeight: 700, marginBottom: "16px", lineHeight: 1.3 },
  accent: { color: "#00d4ff" },
  sub: { color: "#718096", fontSize: "0.95rem", lineHeight: 1.7, marginBottom: "28px" },
  list: { listStyle: "none", padding: 0, margin: 0 },
  listItem: { color: "#a0aec0", fontSize: "0.95rem", marginBottom: "12px", display: "flex", alignItems: "center", gap: "10px" },
  check: { color: "#00d4ff", fontWeight: 700 },
  right: { flex: 1, minWidth: "280px" },
  grid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" },
  card: { background: "#111827", border: "1px solid #1f2937", borderRadius: "12px", padding: "28px 20px", display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" },
  value: { color: "#00d4ff", fontSize: "2rem", fontWeight: 800, marginBottom: "8px" },
  label: { color: "#718096", fontSize: "0.85rem" },
};

export default Awards;
