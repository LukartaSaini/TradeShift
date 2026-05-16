import React from "react";
import { Link } from "react-router-dom";

const plans = [
  {
    name: "Equity Delivery",
    price: "₹0",
    desc: "Zero brokerage on all equity delivery trades and direct mutual funds.",
    features: ["Stocks & IPOs", "Direct Mutual Funds", "Bonds & Govt. Securities", "Free portfolio tracking"],
    highlight: false,
  },
  {
    name: "Intraday & F&O",
    price: "₹20",
    desc: "Flat ₹20 per executed order on intraday trades and futures & options.",
    features: ["Futures & Options", "Intraday Equity", "Currency Derivatives", "Commodity Derivatives"],
    highlight: true,
  },
];

function Pricing() {
  return (
    <section style={styles.section}>
      <div style={styles.container}>
        <div style={styles.header}>
          <h2 style={styles.heading}>Simple, transparent pricing</h2>
          <p style={styles.sub}>No hidden charges. No surprises. Just flat fees that make sense.</p>
        </div>
        <div style={styles.grid}>
          {plans.map((p) => (
            <div key={p.name} style={{ ...styles.card, ...(p.highlight ? styles.cardHighlight : {}) }}>
              {p.highlight && <span style={styles.badge}>Most Popular</span>}
              <h3 style={styles.planName}>{p.name}</h3>
              <div style={styles.price}>{p.price}<span style={styles.perOrder}>/order</span></div>
              <p style={styles.planDesc}>{p.desc}</p>
              <ul style={styles.featureList}>
                {p.features.map((f) => (
                  <li key={f} style={styles.featureItem}><span style={styles.check}>✓</span>{f}</li>
                ))}
              </ul>
              <Link to="/signup" style={{ ...styles.btn, ...(p.highlight ? styles.btnHighlight : {}) }}>
                Get Started
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

const styles = {
  section: { background: "#080d1a", padding: "80px 0" },
  container: { maxWidth: "900px", margin: "0 auto", padding: "0 24px" },
  header: { textAlign: "center", marginBottom: "48px" },
  heading: { color: "#fff", fontSize: "2.2rem", fontWeight: 700, marginBottom: "12px" },
  sub: { color: "#718096", fontSize: "1rem" },
  grid: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "24px" },
  card: { background: "#111827", border: "1px solid #1f2937", borderRadius: "16px", padding: "36px 28px", position: "relative" },
  cardHighlight: { border: "1px solid #00d4ff", boxShadow: "0 0 30px rgba(0,212,255,0.1)" },
  badge: { position: "absolute", top: "-12px", left: "50%", transform: "translateX(-50%)", background: "#00d4ff", color: "#0a0f1e", fontSize: "0.75rem", fontWeight: 700, padding: "4px 14px", borderRadius: "20px" },
  planName: { color: "#a0aec0", fontSize: "0.9rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "1px", marginBottom: "12px" },
  price: { color: "#fff", fontSize: "3rem", fontWeight: 800, marginBottom: "12px" },
  perOrder: { color: "#718096", fontSize: "1rem", fontWeight: 400 },
  planDesc: { color: "#718096", fontSize: "0.9rem", lineHeight: 1.6, marginBottom: "24px" },
  featureList: { listStyle: "none", padding: 0, margin: "0 0 28px" },
  featureItem: { color: "#a0aec0", fontSize: "0.9rem", marginBottom: "10px", display: "flex", alignItems: "center", gap: "10px" },
  check: { color: "#00d4ff", fontWeight: 700 },
  btn: { display: "block", textAlign: "center", padding: "12px", borderRadius: "8px", textDecoration: "none", fontWeight: 600, fontSize: "0.95rem", border: "1px solid #2d3748", color: "#fff" },
  btnHighlight: { background: "#00d4ff", color: "#0a0f1e", border: "none" },
};

export default Pricing;
