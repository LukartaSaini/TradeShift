import React from "react";

const charges = [
  { label: "Equity Delivery", brokerage: "Zero", stt: "0.1% on buy & sell", exchange: "NSE: 0.00325% | BSE: 0.003%", gst: "18% on brokerage", sebi: "₹10/crore", stamp: "0.015% on buy" },
  { label: "Equity Intraday", brokerage: "0.03% or ₹20/order", stt: "0.025% on sell", exchange: "NSE: 0.00325% | BSE: 0.003%", gst: "18% on brokerage", sebi: "₹10/crore", stamp: "0.003% on buy" },
  { label: "Futures", brokerage: "0.03% or ₹20/order", stt: "0.0125% on sell", exchange: "NSE: 0.002%", gst: "18% on brokerage", sebi: "₹10/crore", stamp: "0.002% on buy" },
  { label: "Options", brokerage: "Flat ₹20/order", stt: "0.125% on sell (premium)", exchange: "NSE: 0.053%", gst: "18% on brokerage", sebi: "₹10/crore", stamp: "0.003% on buy" },
];

function Brokerage() {
  return (
    <section style={styles.section}>
      <div style={styles.container}>

        {/* Charges Table */}
        <div style={styles.block}>
          <h2 style={styles.heading}>Brokerage & <span style={styles.accent}>Charges</span></h2>
          <p style={styles.sub}>Full breakdown of all applicable charges per trade type.</p>

          <div style={styles.tableWrap}>
            <table style={styles.table}>
              <thead>
                <tr>
                  {["Segment", "Brokerage", "STT", "Exchange Txn", "GST", "SEBI"].map((h) => (
                    <th key={h} style={styles.th}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {charges.map((row, i) => (
                  <tr key={i} style={i % 2 === 0 ? styles.rowEven : styles.rowOdd}>
                    <td style={{ ...styles.td, color: "#00d4ff", fontWeight: 600 }}>{row.label}</td>
                    <td style={styles.td}>{row.brokerage}</td>
                    <td style={styles.td}>{row.stt}</td>
                    <td style={styles.td}>{row.exchange}</td>
                    <td style={styles.td}>{row.gst}</td>
                    <td style={styles.td}>{row.sebi}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* CTA */}
        <div style={styles.cta}>
          <h3 style={styles.ctaHeading}>Ready to start trading?</h3>
          <p style={styles.ctaSub}>Open your free account in minutes. No paperwork, no hassle.</p>
          <a href="/signup" style={styles.ctaBtn}>Open Free Account</a>
        </div>

      </div>
    </section>
  );
}

const styles = {
  section: { background: "#0a0f1e", padding: "60px 0 80px", borderTop: "1px solid #1a2540" },
  container: { maxWidth: "1200px", margin: "0 auto", padding: "0 24px" },
  block: { marginBottom: "60px" },
  heading: { fontSize: "2rem", fontWeight: 700, color: "#fff", marginBottom: "10px" },
  accent: { color: "#00d4ff" },
  sub: { color: "#718096", fontSize: "0.95rem", marginBottom: "28px" },
  tableWrap: { overflowX: "auto", borderRadius: "12px", border: "1px solid #1f2937" },
  table: { width: "100%", borderCollapse: "collapse", minWidth: "700px" },
  th: { padding: "14px 16px", textAlign: "left", color: "#718096", fontSize: "0.75rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.5px", background: "#111827", borderBottom: "1px solid #1f2937" },
  td: { padding: "14px 16px", color: "#a0aec0", fontSize: "0.875rem", borderBottom: "1px solid #1a2540" },
  rowEven: { background: "#0d1117" },
  rowOdd: { background: "#111827" },
  cta: { background: "linear-gradient(135deg, #111827, #0d1b3e)", border: "1px solid #1f2937", borderRadius: "16px", padding: "48px", textAlign: "center" },
  ctaHeading: { color: "#fff", fontSize: "1.8rem", fontWeight: 700, marginBottom: "12px" },
  ctaSub: { color: "#a0aec0", fontSize: "1rem", marginBottom: "28px" },
  ctaBtn: { display: "inline-block", background: "#00d4ff", color: "#0a0f1e", padding: "14px 32px", borderRadius: "8px", fontWeight: 700, textDecoration: "none", fontSize: "1rem" },
};

export default Brokerage;
