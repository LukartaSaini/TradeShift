import React from "react";

function Hero() {
  const plans = [
    {
      icon: "📈",
      title: "Free Equity Delivery",
      price: "₹0",
      desc: "All equity delivery investments on NSE & BSE are absolutely free. Zero brokerage, zero commission.",
      tag: "Most Popular",
    },
    {
      icon: "⚡",
      title: "Intraday & F&O",
      price: "₹20",
      desc: "Flat ₹20 or 0.03% (whichever is lower) per executed order on intraday trades across equity, currency, and commodity.",
      tag: "Flat Fee",
    },
    {
      icon: "💼",
      title: "Direct Mutual Funds",
      price: "₹0",
      desc: "All direct mutual fund investments are completely free — zero commissions and zero DP charges.",
      tag: "Zero Cost",
    },
  ];

  return (
    <section style={styles.section}>
      <div style={styles.container}>
        <div style={styles.heroText}>
          <span style={styles.badge}>Simple & Transparent Pricing</span>
          <h1 style={styles.heading}>
            Pay less. <span style={styles.accent}>Trade more.</span>
          </h1>
          <p style={styles.sub}>
            No hidden charges. No surprises. Just flat, honest pricing that puts more money in your portfolio.
          </p>
        </div>

        <div style={styles.cards}>
          {plans.map((plan) => (
            <div key={plan.title} style={styles.card}>
              <div style={styles.cardTag}>{plan.tag}</div>
              <div style={styles.cardIcon}>{plan.icon}</div>
              <div style={styles.cardPrice}>{plan.price}</div>
              <h3 style={styles.cardTitle}>{plan.title}</h3>
              <p style={styles.cardDesc}>{plan.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

const styles = {
  section: { background: "linear-gradient(135deg, #0a0f1e 0%, #0d1b3e 100%)", padding: "80px 0 60px" },
  container: { maxWidth: "1200px", margin: "0 auto", padding: "0 24px" },
  heroText: { textAlign: "center", marginBottom: "60px" },
  badge: { display: "inline-block", background: "rgba(0,212,255,0.1)", color: "#00d4ff", border: "1px solid rgba(0,212,255,0.3)", borderRadius: "20px", padding: "6px 16px", fontSize: "0.8rem", marginBottom: "20px" },
  heading: { fontSize: "2.8rem", fontWeight: 800, color: "#fff", marginBottom: "16px" },
  accent: { color: "#00d4ff" },
  sub: { color: "#a0aec0", fontSize: "1.05rem", maxWidth: "520px", margin: "0 auto", lineHeight: 1.7 },
  cards: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "24px" },
  card: { background: "#111827", border: "1px solid #1f2937", borderRadius: "16px", padding: "32px 28px", position: "relative", transition: "transform 0.2s, box-shadow 0.2s" },
  cardTag: { display: "inline-block", background: "rgba(0,212,255,0.12)", color: "#00d4ff", border: "1px solid rgba(0,212,255,0.25)", borderRadius: "12px", padding: "3px 12px", fontSize: "0.72rem", fontWeight: 600, marginBottom: "20px" },
  cardIcon: { fontSize: "2rem", marginBottom: "12px" },
  cardPrice: { fontSize: "3rem", fontWeight: 800, color: "#00d4ff", marginBottom: "8px", lineHeight: 1 },
  cardTitle: { color: "#fff", fontSize: "1.1rem", fontWeight: 600, marginBottom: "12px" },
  cardDesc: { color: "#718096", fontSize: "0.9rem", lineHeight: 1.7, margin: 0 },
};

export default Hero;
