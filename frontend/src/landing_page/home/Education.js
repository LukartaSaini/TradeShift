import React from "react";
import { Link } from "react-router-dom";

function Education() {
  return (
    <section style={styles.section}>
      <div style={styles.container}>
        <h2 style={styles.heading}>Start your investment journey <span style={styles.accent}>today</span></h2>
        <p style={styles.sub}>
          Join thousands of traders who use TradeShift to manage their portfolio,
          track real-time prices, and make smarter investment decisions.
        </p>
        <div style={styles.btnRow}>
          <Link to="/signup" style={styles.btnPrimary}>Create Free Account</Link>
          <Link to="/support" style={styles.btnSecondary}>Talk to Support</Link>
        </div>
      </div>
    </section>
  );
}

const styles = {
  section: { background: "linear-gradient(135deg, #0d1b3e 0%, #0a0f1e 100%)", padding: "100px 24px", textAlign: "center" },
  container: { maxWidth: "700px", margin: "0 auto" },
  heading: { color: "#fff", fontSize: "2.4rem", fontWeight: 800, marginBottom: "20px", lineHeight: 1.3 },
  accent: { color: "#00d4ff" },
  sub: { color: "#a0aec0", fontSize: "1rem", lineHeight: 1.7, marginBottom: "36px" },
  btnRow: { display: "flex", gap: "16px", justifyContent: "center", flexWrap: "wrap" },
  btnPrimary: { background: "#00d4ff", color: "#0a0f1e", padding: "14px 32px", borderRadius: "8px", fontWeight: 700, textDecoration: "none", fontSize: "1rem" },
  btnSecondary: { background: "transparent", color: "#fff", padding: "14px 32px", borderRadius: "8px", fontWeight: 600, textDecoration: "none", fontSize: "1rem", border: "1px solid #2d3748" },
};

export default Education;
