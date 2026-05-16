import React from "react";
import { Link } from "react-router-dom";

function Footer() {
  return (
    <footer style={styles.footer}>
      <div style={styles.container}>
        <div style={styles.grid}>
          <div>
            <div style={styles.brand}><span style={styles.accent}>Trade</span>Shift</div>
            <p style={styles.tagline}>India's modern trading platform. Built for speed, transparency, and trust.</p>
            <p style={styles.copy}>© 2024 TradeShift. All rights reserved.</p>
          </div>

          <div>
            <p style={styles.colTitle}>Company</p>
            <Link to="/about" style={styles.link}>About</Link>
            <Link to="/pricing" style={styles.link}>Pricing</Link>
            <Link to="/support" style={styles.link}>Support</Link>
          </div>

          <div>
            <p style={styles.colTitle}>Account</p>
            <Link to="/signup" style={styles.link}>Open Account</Link>
            <Link to="/login" style={styles.link}>Login</Link>
          </div>

        </div>

        <div style={styles.disclaimer}>
          Investments in securities market are subject to market risks. Read all related documents carefully before investing.
          This platform is built for educational purposes to demonstrate a modern stock trading interface.
        </div>
      </div>
    </footer>
  );
}

const styles = {
  footer: { background: "#080d1a", borderTop: "1px solid #1a2540", padding: "60px 0 32px" },
  container: { maxWidth: "1200px", margin: "0 auto", padding: "0 24px" },
  grid: { display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr", gap: "40px", marginBottom: "48px", flexWrap: "wrap" },
  brand: { fontSize: "1.4rem", fontWeight: 700, color: "#fff", marginBottom: "12px" },
  accent: { color: "#00d4ff" },
  tagline: { color: "#718096", fontSize: "0.85rem", lineHeight: 1.6, marginBottom: "12px", maxWidth: "260px" },
  copy: { color: "#4a5568", fontSize: "0.8rem" },
  colTitle: { color: "#fff", fontWeight: 600, fontSize: "0.85rem", marginBottom: "16px", textTransform: "uppercase", letterSpacing: "1px" },
  link: { display: "block", color: "#718096", textDecoration: "none", fontSize: "0.85rem", marginBottom: "10px" },
  linkMuted: { display: "block", color: "#718096", fontSize: "0.85rem", marginBottom: "10px", cursor: "default" },
  disclaimer: { borderTop: "1px solid #1a2540", paddingTop: "24px", color: "#4a5568", fontSize: "0.78rem", lineHeight: 1.6 },
};

export default Footer;
