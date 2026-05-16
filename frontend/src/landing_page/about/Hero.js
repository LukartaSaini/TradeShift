import React from "react";

const stats = [
  { num: "1M+", label: "Trades Executed" },
  { num: "50K+", label: "Active Users" },
  { num: "₹0", label: "Delivery Brokerage" },
  { num: "99.9%", label: "Uptime" },
];

function Hero() {
  return (
    <section style={styles.section}>
      <div style={styles.container}>

        {/* Heading */}
        <div style={styles.heroText}>
          <span style={styles.badge}>About TradeShift</span>
          <h1 style={styles.heading}>
            We pioneered smarter trading.<br />
            <span style={styles.accent}>Now we're building the future.</span>
          </h1>
        </div>

        {/* Stats */}
        <div style={styles.statsRow}>
          {stats.map((s) => (
            <div key={s.label} style={styles.statCard}>
              <span style={styles.statNum}>{s.num}</span>
              <span style={styles.statLabel}>{s.label}</span>
            </div>
          ))}
        </div>

        {/* Body text */}
        <div style={styles.bodyGrid}>
          <div style={styles.bodyCol}>
            <p style={styles.para}>
              TradeShift simplifies stock trading by removing complexity and high costs.
              We provide a user-friendly, technology-driven platform built on transparency,
              speed, and reliability.
            </p>
            <p style={styles.para}>
              At TradeShift, we believe that investing should be accessible, affordable,
              and secure for all — from beginners to experienced traders.
            </p>
            <p style={styles.para}>
              Our platform offers smart analytics, real-time data, and seamless execution
              for a smooth trading experience, continuously evolving to keep users ahead
              in the market.
            </p>
          </div>
          <div style={styles.bodyCol}>
            <p style={styles.para}>
              Today, TradeShift serves a growing community of traders with reliable tools,
              strong support, and educational resources to help them make informed
              investment decisions.
            </p>
            <p style={styles.para}>
              Beyond trading, TradeShift promotes financial awareness through learning
              resources, market insights, and community engagement initiatives.
            </p>
            <p style={styles.para}>
              We strive to build a stronger, more informed investment culture. We
              continuously innovate and enhance our platform to shape the future of
              digital investing.
            </p>
          </div>
        </div>

      </div>
    </section>
  );
}

const styles = {
  section: { background: "#0a0f1e", padding: "80px 0", minHeight: "80vh" },
  container: { maxWidth: "1100px", margin: "0 auto", padding: "0 24px" },
  heroText: { textAlign: "center", marginBottom: "56px" },
  badge: { display: "inline-block", background: "rgba(0,212,255,0.1)", color: "#00d4ff", border: "1px solid rgba(0,212,255,0.3)", borderRadius: "20px", padding: "6px 16px", fontSize: "0.8rem", marginBottom: "20px" },
  heading: { fontSize: "2.6rem", fontWeight: 800, color: "#fff", lineHeight: 1.25, margin: 0 },
  accent: { color: "#00d4ff" },
  statsRow: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "20px", marginBottom: "64px" },
  statCard: { background: "#111827", border: "1px solid #1f2937", borderRadius: "12px", padding: "24px", display: "flex", flexDirection: "column", alignItems: "center", gap: "6px" },
  statNum: { fontSize: "2rem", fontWeight: 800, color: "#00d4ff" },
  statLabel: { fontSize: "0.8rem", color: "#718096", textTransform: "uppercase", letterSpacing: "0.5px" },
  bodyGrid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "40px", borderTop: "1px solid #1a2540", paddingTop: "48px" },
  bodyCol: { display: "flex", flexDirection: "column", gap: "20px" },
  para: { color: "#a0aec0", fontSize: "1rem", lineHeight: 1.8, margin: 0 },
};

export default Hero;
