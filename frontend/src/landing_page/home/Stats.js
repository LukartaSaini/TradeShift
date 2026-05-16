import React from "react";

const features = [
  { icon: "📈", title: "Real-Time Watchlist", desc: "Track your favourite stocks with live price updates. Set alerts and never miss a move." },
  { icon: "🛡️", title: "Bank-Grade Security", desc: "JWT authentication, bcrypt password hashing, and encrypted data storage keep your account safe." },
  { icon: "💼", title: "Portfolio Tracking", desc: "Monitor holdings, positions, and P&L in one clean dashboard. Know exactly where you stand." },
  { icon: "⚡", title: "Instant Order Execution", desc: "Place buy and sell orders in seconds. Your order history is always available and up to date." },
  { icon: "📊", title: "Visual Analytics", desc: "Interactive charts and graphs help you understand your investment performance at a glance." },
  { icon: "💰", title: "Zero Delivery Brokerage", desc: "Pay ₹0 on equity delivery trades. Flat ₹20 on intraday and F&O. No hidden charges ever." },
];

function Stats() {
  return (
    <section style={styles.section}>
      <div style={styles.container}>
        <div style={styles.header}>
          <h2 style={styles.heading}>Everything you need to trade confidently</h2>
          <p style={styles.sub}>Built for both beginners and experienced traders, TradeShift gives you the tools to invest smarter.</p>
        </div>
        <div style={styles.grid}>
          {features.map((f) => (
            <div key={f.title} style={styles.card}>
              <span style={styles.icon}>{f.icon}</span>
              <h3 style={styles.cardTitle}>{f.title}</h3>
              <p style={styles.cardDesc}>{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

const styles = {
  section: { background: "#080d1a", padding: "80px 0" },
  container: { maxWidth: "1200px", margin: "0 auto", padding: "0 24px" },
  header: { textAlign: "center", marginBottom: "56px" },
  heading: { color: "#fff", fontSize: "2.2rem", fontWeight: 700, marginBottom: "16px" },
  sub: { color: "#718096", fontSize: "1rem", maxWidth: "560px", margin: "0 auto" },
  grid: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "24px" },
  card: { background: "#111827", border: "1px solid #1f2937", borderRadius: "12px", padding: "28px", transition: "border-color 0.2s" },
  icon: { fontSize: "2rem", display: "block", marginBottom: "16px" },
  cardTitle: { color: "#fff", fontSize: "1.05rem", fontWeight: 600, marginBottom: "10px" },
  cardDesc: { color: "#718096", fontSize: "0.9rem", lineHeight: 1.6, margin: 0 },
};

export default Stats;
