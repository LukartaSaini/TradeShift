import React from "react";
import Hero from "./Hero";
import Brokerage from "./Brokerage";
import OpenAccount from "../OpenAccount";

const pricingDetails = [
  {
    img: "media/images/pricingEquity.svg",
    title: "Free Equity Delivery",
    price: "₹0",
    desc: "All equity delivery investments on NSE & BSE are absolutely free. No brokerage, no hidden charges.",
    flip: false,
  },
  {
    img: "media/images/intradayTrades.svg",
    title: "Intraday & F&O Trades",
    price: "₹20",
    desc: "Flat ₹20 or 0.03% (whichever is lower) per executed order on intraday trades across equity, currency, and commodity. Flat ₹20 on all option trades.",
    flip: true,
  },
  {
    img: "media/images/pricingMF.svg",
    title: "Free Direct Mutual Funds",
    price: "₹0",
    desc: "All direct mutual fund investments are completely free — zero commissions and zero DP charges.",
    flip: false,
  },
];

function PricingPage() {
  return (
    <>
      <Hero />

      {/* Visual pricing breakdown */}
      <section style={styles.section}>
        <div style={styles.container}>
          {pricingDetails.map((item, i) => (
            <div key={i} style={{ ...styles.row, flexDirection: item.flip ? "row-reverse" : "row" }}>
              <div style={styles.imgWrap}>
                <img src={item.img} alt={item.title} style={styles.img} />
              </div>
              <div style={styles.textWrap}>
                <div style={styles.priceTag}>{item.price}</div>
                <h2 style={styles.title}>{item.title}</h2>
                <p style={styles.desc}>{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <OpenAccount />
      <Brokerage />
    </>
  );
}

const styles = {
  section: { background: "#0a0f1e", padding: "60px 0" },
  container: { maxWidth: "1100px", margin: "0 auto", padding: "0 24px", display: "flex", flexDirection: "column", gap: "80px" },
  row: { display: "flex", alignItems: "center", gap: "60px", flexWrap: "wrap" },
  imgWrap: { flex: 1, minWidth: "260px", display: "flex", justifyContent: "center" },
  img: { maxWidth: "100%", width: "320px" },
  textWrap: { flex: 1, minWidth: "260px" },
  priceTag: { fontSize: "3.5rem", fontWeight: 800, color: "#00d4ff", lineHeight: 1, marginBottom: "12px" },
  title: { fontSize: "1.6rem", fontWeight: 700, color: "#fff", marginBottom: "16px" },
  desc: { color: "#a0aec0", fontSize: "1rem", lineHeight: 1.8, margin: 0 },
};

export default PricingPage;
