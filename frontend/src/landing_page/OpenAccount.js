import React from "react";
import { Link } from "react-router-dom";

function OpenAccount() {
  return (
    <section style={styles.section}>
      <div style={styles.container}>
        <div style={styles.imgWrap}>
          <img src="media/images/tradeShift.png" alt="TradeShift Platform" style={styles.img} />
        </div>
        <div style={styles.content}>
          <span style={styles.badge}>Get Started Today</span>
          <h2 style={styles.heading}>
            Open a <span style={styles.accent}>TradeShift</span> account
          </h2>
          <p style={styles.sub}>
            Modern platforms and apps, ₹0 equity delivery investments, and flat ₹20 intraday and F&O trades.
          </p>
          <div style={styles.features}>
            <div style={styles.feature}><span style={styles.check}>✓</span> Zero account opening fee</div>
            <div style={styles.feature}><span style={styles.check}>✓</span> ₹0 brokerage on delivery trades</div>
            <div style={styles.feature}><span style={styles.check}>✓</span> Flat ₹20 on intraday & F&O</div>
            <div style={styles.feature}><span style={styles.check}>✓</span> Real-time portfolio tracking</div>
          </div>
          <Link to="/signup" style={styles.btn}>Open Free Account</Link>
        </div>
      </div>
    </section>
  );
}

const styles = {
  section: { background: "#080d1a", padding: "80px 0", borderTop: "1px solid #1a2540", borderBottom: "1px solid #1a2540" },
  container: { maxWidth: "1200px", margin: "0 auto", padding: "0 24px", display: "flex", alignItems: "center", gap: "60px", flexWrap: "wrap" },
  imgWrap: { flex: 1, minWidth: "280px", display: "flex", justifyContent: "center" },
  img: { maxWidth: "100%", width: "420px", borderRadius: "16px", boxShadow: "0 0 60px rgba(0,212,255,0.1)" },
  content: { flex: 1, minWidth: "280px" },
  badge: { display: "inline-block", background: "rgba(0,212,255,0.1)", color: "#00d4ff", border: "1px solid rgba(0,212,255,0.3)", borderRadius: "20px", padding: "6px 16px", fontSize: "0.8rem", marginBottom: "20px" },
  heading: { fontSize: "2.4rem", fontWeight: 800, color: "#fff", marginBottom: "16px", lineHeight: 1.2 },
  accent: { color: "#00d4ff" },
  sub: { color: "#a0aec0", fontSize: "1rem", lineHeight: 1.7, marginBottom: "28px" },
  features: { display: "flex", flexDirection: "column", gap: "12px", marginBottom: "32px" },
  feature: { color: "#e2e8f0", fontSize: "0.95rem", display: "flex", alignItems: "center", gap: "10px" },
  check: { color: "#00d4ff", fontWeight: 700, fontSize: "1rem" },
  btn: { display: "inline-block", background: "#00d4ff", color: "#0a0f1e", padding: "14px 32px", borderRadius: "8px", fontWeight: 700, textDecoration: "none", fontSize: "1rem" },
};

export default OpenAccount;
