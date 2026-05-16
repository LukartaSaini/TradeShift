import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";

const initialStocks = [
  { name: "INFY",     price: 1555, change: 2.4,  up: true  },
  { name: "TCS",      price: 3194, change: -0.8, up: false },
  { name: "RELIANCE", price: 2112, change: 1.2,  up: true  },
  { name: "WIPRO",    price: 577,  change: 0.5,  up: true  },
];

const BASE_PNL = 12430;
const BASE_PNL_PCT = 8.2;

function Hero() {
  const [stocks, setStocks] = useState(initialStocks);
  const [pnl, setPnl] = useState({ value: BASE_PNL, pct: BASE_PNL_PCT });

  useEffect(() => {
    const interval = setInterval(() => {
      setStocks((prev) =>
        prev.map((s) => {
          const delta = (Math.random() - 0.5) * 0.6;
          const newPrice = parseFloat((s.price * (1 + delta / 100)).toFixed(2));
          const newChange = parseFloat((s.change + (Math.random() - 0.5) * 0.1).toFixed(2));
          return { ...s, price: newPrice, change: newChange, up: newChange >= 0 };
        })
      );
      setPnl((prev) => {
        const delta = (Math.random() - 0.5) * 200;
        const newVal = Math.round(prev.value + delta);
        const newPct = parseFloat((prev.pct + (Math.random() - 0.5) * 0.1).toFixed(1));
        return { value: newVal, pct: newPct };
      });
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  const fmt = (n) => "₹" + n.toLocaleString("en-IN");

  return (
    <section style={styles.section}>
      <div style={styles.container}>
        <div style={styles.left}>
          <span style={styles.badge}>🚀 India's Fastest Growing Trading Platform</span>
          <h1 style={styles.heading}>
            Trade Smarter.<br />
            <span style={styles.accent}>Grow Faster.</span>
          </h1>
          <p style={styles.sub}>
            TradeShift gives you real-time market access, zero-commission delivery trades,
            and a powerful dashboard to track every rupee you invest.
          </p>
          <div style={styles.btnRow}>
            <Link to="/signup" style={styles.btnPrimary}>Open Free Account</Link>
            <Link to="/pricing" style={styles.btnSecondary}>See Pricing</Link>
          </div>
          <div style={styles.stats}>
            <div style={styles.stat}><span style={styles.statNum}>₹0</span><span style={styles.statLabel}>Delivery Brokerage</span></div>
            <div style={styles.statDivider} />
            <div style={styles.stat}><span style={styles.statNum}>1M+</span><span style={styles.statLabel}>Trades Executed</span></div>
            <div style={styles.statDivider} />
            <div style={styles.stat}><span style={styles.statNum}>256-bit</span><span style={styles.statLabel}>Encryption</span></div>
          </div>
        </div>

        <div style={styles.right}>
          <div style={styles.card}>
            <div style={styles.cardHeader}>
              <span style={styles.dot} />
              <span style={{ ...styles.dot, background: "#ffd700" }} />
              <span style={{ ...styles.dot, background: "#00d4ff" }} />
              <span style={styles.cardTitle}>Live Portfolio</span>
              <span style={styles.liveBadge}>● LIVE</span>
            </div>
            {stocks.map((s) => (
              <div key={s.name} style={styles.ticker}>
                <span style={styles.tickerName}>{s.name}</span>
                <span style={styles.tickerPrice}>{fmt(s.price)}</span>
                <span style={{ ...styles.tickerChange, color: s.up ? "#00e676" : "#ff5252" }}>
                  {s.up ? "+" : ""}{s.change}%
                </span>
              </div>
            ))}
            <div style={{ ...styles.pnlRow, background: pnl.value >= BASE_PNL ? "rgba(0,230,118,0.08)" : "rgba(255,82,82,0.08)" }}>
              <span style={styles.pnlLabel}>Total P&L</span>
              <span style={{ ...styles.pnlValue, color: pnl.value >= BASE_PNL ? "#00e676" : "#ff5252" }}>
                {pnl.value >= 0 ? "+" : ""}{fmt(pnl.value)}{" "}
                <span style={{ fontSize: "0.8rem" }}>({pnl.pct >= 0 ? "+" : ""}{pnl.pct}%)</span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

const styles = {
  section: { background: "linear-gradient(135deg, #0a0f1e 0%, #0d1b3e 100%)", padding: "80px 0 60px", minHeight: "90vh", display: "flex", alignItems: "center" },
  container: { maxWidth: "1200px", margin: "0 auto", padding: "0 24px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "48px", flexWrap: "wrap" },
  left: { flex: 1, minWidth: "300px" },
  badge: { display: "inline-block", background: "rgba(0,212,255,0.1)", color: "#00d4ff", border: "1px solid rgba(0,212,255,0.3)", borderRadius: "20px", padding: "6px 16px", fontSize: "0.8rem", marginBottom: "24px" },
  heading: { fontSize: "3.2rem", fontWeight: 800, color: "#fff", lineHeight: 1.15, marginBottom: "20px" },
  accent: { color: "#00d4ff" },
  sub: { color: "#a0aec0", fontSize: "1.05rem", lineHeight: 1.7, marginBottom: "32px", maxWidth: "480px" },
  btnRow: { display: "flex", gap: "16px", flexWrap: "wrap", marginBottom: "40px" },
  btnPrimary: { background: "#00d4ff", color: "#0a0f1e", padding: "14px 28px", borderRadius: "8px", fontWeight: 700, textDecoration: "none", fontSize: "1rem" },
  btnSecondary: { background: "transparent", color: "#fff", padding: "14px 28px", borderRadius: "8px", fontWeight: 600, textDecoration: "none", fontSize: "1rem", border: "1px solid #2d3748" },
  stats: { display: "flex", alignItems: "center", gap: "24px", flexWrap: "wrap" },
  stat: { display: "flex", flexDirection: "column" },
  statNum: { color: "#fff", fontWeight: 700, fontSize: "1.3rem" },
  statLabel: { color: "#718096", fontSize: "0.75rem", marginTop: "2px" },
  statDivider: { width: "1px", height: "32px", background: "#2d3748" },
  right: { flex: 1, minWidth: "300px", display: "flex", justifyContent: "center" },
  card: { background: "#111827", border: "1px solid #1f2937", borderRadius: "16px", padding: "24px", width: "100%", maxWidth: "360px", boxShadow: "0 0 40px rgba(0,212,255,0.08)" },
  cardHeader: { display: "flex", alignItems: "center", gap: "6px", marginBottom: "20px" },
  dot: { width: "10px", height: "10px", borderRadius: "50%", background: "#ff5252" },
  cardTitle: { color: "#a0aec0", fontSize: "0.8rem", marginLeft: "8px", flex: 1 },
  liveBadge: { fontSize: "0.65rem", color: "#00e676", fontWeight: 700, letterSpacing: "0.5px" },
  ticker: { display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 0", borderBottom: "1px solid #1f2937" },
  tickerName: { color: "#fff", fontWeight: 600, fontSize: "0.9rem", flex: 1 },
  tickerPrice: { color: "#e2e8f0", fontSize: "0.9rem", flex: 1, textAlign: "center" },
  tickerChange: { fontSize: "0.85rem", fontWeight: 600, flex: 1, textAlign: "right" },
  pnlRow: { display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "16px", padding: "12px", borderRadius: "8px", transition: "background 0.5s" },
  pnlLabel: { color: "#a0aec0", fontSize: "0.85rem" },
  pnlValue: { fontWeight: 700, fontSize: "1rem", transition: "color 0.5s" },
};

export default Hero;
