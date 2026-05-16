import React, { useContext, useState, useEffect, useRef } from "react";
import GeneralContext from "./GeneralContext";
import { watchlist } from "../data/data";
import { VerticalGraph } from "./VerticalGraph";

const validFinnhubSymbols = { INFY: "INFY", WIPRO: "WIT" };

const getOHLC = async (name, price, apiKey) => {
  const symbol = validFinnhubSymbols[name];
  if (symbol && apiKey && apiKey !== "your_api_key_here") {
    try {
      const to = Math.floor(Date.now() / 1000);
      const from = to - 86400;
      const url = `https://finnhub.io/api/v1/stock/candle?symbol=${symbol}&resolution=D&from=${from}&to=${to}&token=${apiKey}`;
      const res = await fetch(url);
      const data = await res.json();
      if (data.s === "ok" && data.o?.length > 0) {
        const i = data.o.length - 1;
        return {
          open: parseFloat(data.o[i].toFixed(2)),
          high: parseFloat(data.h[i].toFixed(2)),
          low: parseFloat(data.l[i].toFixed(2)),
          close: parseFloat(data.c[i].toFixed(2)),
          source: "live",
        };
      }
    } catch {}
  }

  // Realistic simulation based on current live price
  const spread = price * 0.04;
  const open  = parseFloat((price - spread * 0.4 + (Math.random() - 0.5) * spread * 0.3).toFixed(2));
  const close = parseFloat(price.toFixed(2));
  const high  = parseFloat((Math.max(open, close) + spread * (0.3 + Math.random() * 0.4)).toFixed(2));
  const low   = parseFloat((Math.min(open, close) - spread * (0.3 + Math.random() * 0.4)).toFixed(2));
  return { open, high, low, close, source: "simulated" };
};

const AnalyticsWindow = ({ uid, livePrice }) => {
  const generalContext = useContext(GeneralContext);
  const stockBase = watchlist.find((s) => s.name === uid);
  const [ohlc, setOhlc] = useState(null);
  const prevPriceRef = useRef(null);

  useEffect(() => {
    setOhlc(null);
    prevPriceRef.current = null;
    const price = livePrice || stockBase?.price;
    if (!price) return;
    const apiKey = process.env.REACT_APP_FINNHUB_KEY;
    getOHLC(uid, price, apiKey).then((data) => setOhlc(data));
  }, [uid]); // eslint-disable-line

  // Update chart when live price changes significantly
  useEffect(() => {
    if (!livePrice || !ohlc) return;
    if (prevPriceRef.current === livePrice) return;
    prevPriceRef.current = livePrice;
    const apiKey = process.env.REACT_APP_FINNHUB_KEY;
    getOHLC(uid, livePrice, apiKey).then((data) => setOhlc(data));
  }, [livePrice]); // eslint-disable-line

  const currentPrice = livePrice || stockBase?.price || 0;

  const data = {
    labels: ["Open", "High", "Low", "Close"],
    datasets: [
      {
        label: uid,
        data: ohlc ? [ohlc.open, ohlc.high, ohlc.low, ohlc.close] : [0, 0, 0, 0],
        backgroundColor: [
          "rgba(0, 212, 255, 0.85)",
          "rgba(63, 185, 80, 0.85)",
          "rgba(248, 81, 73, 0.85)",
          "rgba(245, 158, 11, 0.85)",
        ],
        borderColor: ["#00d4ff", "#3fb950", "#f85149", "#f59e0b"],
        borderWidth: 2,
        borderRadius: 6,
      },
    ],
  };

  return (
    <div style={{
      position: "fixed", top: "50%", left: "50%",
      transform: "translate(-50%, -50%)",
      background: "#161b22", border: "1px solid #21262d",
      borderRadius: "12px", padding: "24px", width: "500px",
      boxShadow: "0 8px 32px rgba(0,0,0,0.6)", zIndex: 200,
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
        <h5 style={{ margin: 0, color: "#00d4ff", fontWeight: 600 }}>{uid} — Analytics</h5>
        <button onClick={() => generalContext.closeAnalyticsWindow()}
          style={{ border: "none", background: "transparent", fontSize: "18px", cursor: "pointer", color: "#8b949e" }}>
          ✕
        </button>
      </div>

      <div style={{ display: "flex", gap: "24px", marginBottom: "8px", fontSize: "14px" }}>
        <span style={{ color: "#8b949e" }}>Price: <strong style={{ color: "#e6edf3" }}>{currentPrice.toFixed ? currentPrice.toFixed(2) : currentPrice}</strong></span>
        {ohlc?.source === "live" && <span style={{ color: "#3fb950", fontSize: "11px" }}>● Live</span>}
      </div>

      {ohlc && (
        <div style={{ display: "flex", gap: "16px", marginBottom: "16px", fontSize: "12px" }}>
          <span style={{ color: "#00d4ff" }}>O: {ohlc.open}</span>
          <span style={{ color: "#3fb950" }}>H: {ohlc.high}</span>
          <span style={{ color: "#f85149" }}>L: {ohlc.low}</span>
          <span style={{ color: "#f59e0b" }}>C: {ohlc.close}</span>
        </div>
      )}

      {!ohlc ? (
        <p style={{ color: "#8b949e", textAlign: "center", padding: "40px 0" }}>Loading...</p>
      ) : (
        <VerticalGraph data={data} options={{
          responsive: true,
          plugins: {
            legend: { position: "top", labels: { color: "#e6edf3", font: { size: 12 }, boxWidth: 14 } },
            title: { display: true, text: uid + " — OHLC", color: "#e6edf3", font: { size: 13, weight: "600" } },
            tooltip: {
              backgroundColor: "#21262d", titleColor: "#e6edf3", bodyColor: "#8b949e",
              borderColor: "#30363d", borderWidth: 1,
              callbacks: { label: (ctx) => " \u20B9" + ctx.parsed.y.toFixed(2) },
            },
          },
          scales: {
            x: { ticks: { color: "#e6edf3", font: { size: 12 } }, grid: { color: "rgba(255,255,255,0.06)" }, border: { color: "#21262d" } },
            y: {
              min: ohlc ? parseFloat((ohlc.low * 0.995).toFixed(2)) : undefined,
              max: ohlc ? parseFloat((ohlc.high * 1.005).toFixed(2)) : undefined,
              ticks: { color: "#e6edf3", font: { size: 11 }, callback: (v) => "\u20B9" + v.toFixed(0) },
              grid: { color: "rgba(255,255,255,0.06)" }, border: { color: "#21262d" },
            },
          },
        }} />
      )}
    </div>
  );
};

export default AnalyticsWindow;
