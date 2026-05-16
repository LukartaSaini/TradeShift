import React, { useState, useEffect, useContext } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Line, Bar } from "react-chartjs-2";
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement,
  LineElement, BarElement, Title, Tooltip, Legend, Filler,
} from "chart.js";
import GeneralContext from "./GeneralContext";
import { getStockInfo } from "../data/stockInfo";
import { watchlist } from "../data/data";
import { api } from "../api";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend, Filler);

const generateHistory = (currentPrice, points = 40) => {
  const history = [];
  // Start from current price and work backwards with random walk
  let price = currentPrice;
  for (let i = points - 1; i >= 0; i--) {
    const change = (Math.random() - 0.5) * 0.006; // ±0.3% per step
    price = parseFloat((price / (1 + change)).toFixed(2));
    history[i] = price;
  }
  // Last point is always current live price
  history[history.length - 1] = currentPrice;
  return history;
};

const CHART_TYPES = [
  { key: "line",  label: "Line",  icon: "📈" },
  { key: "bar",   label: "Bar",   icon: "📊" },
  { key: "area",  label: "Area",  icon: "🏔" },
];

const StockDetail = () => {
  const { symbol } = useParams();
  const navigate = useNavigate();
  const { livePrices, openBuyWindow, openSellWindow } = useContext(GeneralContext);
  const info = getStockInfo(symbol);
  const basePrice = watchlist.find((s) => s.name === symbol)?.price || 1000;
  const livePrice = livePrices[symbol] || basePrice;
  const [priceHistory, setPriceHistory] = useState([]);
  const [labels, setLabels] = useState([]);
  const [chartType, setChartType] = useState("line");

  useEffect(() => {
    const price = livePrices[symbol] || 0;
    if (!price) return;
    const history = generateHistory(price);
    setPriceHistory(history);
    const now = new Date();
    setLabels(history.map((_, i) => {
      const d = new Date(now - (history.length - i) * 3000);
      return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0") + ":" + String(d.getSeconds()).padStart(2, "0");
    }));
  }, [symbol, livePrices]); // eslint-disable-line

  // Append new live price to the right, drop oldest from left
  useEffect(() => {
    if (!livePrice || priceHistory.length === 0) return;
    const now = new Date();
    const timeLabel = String(now.getHours()).padStart(2, "0") + ":" + String(now.getMinutes()).padStart(2, "0") + ":" + String(now.getSeconds()).padStart(2, "0");
    setPriceHistory((prev) => [...prev.slice(1), livePrice]);
    setLabels((prev) => [...prev.slice(1), timeLabel]);
  }, [livePrice]); // eslint-disable-line

  const isUp = priceHistory.length > 1 && priceHistory[priceHistory.length - 1] >= priceHistory[0];
  const color = isUp ? "#3fb950" : "#f85149";
  const change = priceHistory.length > 1 ? (priceHistory[priceHistory.length - 1] - priceHistory[0]) : 0;
  const changePct = priceHistory[0] > 0 ? ((change / priceHistory[0]) * 100).toFixed(2) : "0.00";

  const commonOptions = {
    responsive: true,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: "#21262d", titleColor: "#e6edf3", bodyColor: "#8b949e",
        borderColor: "#30363d", borderWidth: 1,
        callbacks: { label: (ctx) => " ₹" + ctx.parsed.y.toFixed(2) },
      },
    },
    scales: {
      x: {
        ticks: { color: "#6e7681", font: { size: 10 }, maxTicksLimit: 8 },
        grid: { color: "rgba(255,255,255,0.04)" },
        border: { color: "#21262d" },
      },
      y: {
        ticks: { color: "#6e7681", font: { size: 10 }, callback: (v) => "₹" + v.toFixed(0) },
        grid: { color: "rgba(255,255,255,0.04)" },
        border: { color: "#21262d" },
        min: priceHistory.length ? parseFloat((Math.min(...priceHistory) * 0.995).toFixed(2)) : undefined,
        max: priceHistory.length ? parseFloat((Math.max(...priceHistory) * 1.005).toFixed(2)) : undefined,
      },
    },
    animation: { duration: 300, easing: "linear" },
  };

  const lineData = {
    labels,
    datasets: [{
      label: symbol,
      data: priceHistory,
      borderColor: color,
      backgroundColor: chartType === "area"
        ? (isUp
            ? "rgba(63,185,80,0.08)"
            : "rgba(248,81,73,0.08)")
        : "transparent",
      borderWidth: 2.5,
      tension: 0.35,
      fill: chartType === "area" ? "origin" : false,
      pointRadius: priceHistory.map((_, i) => i === priceHistory.length - 1 ? 5 : 0),
      pointBackgroundColor: priceHistory.map((_, i) => i === priceHistory.length - 1 ? color : "transparent"),
      pointBorderColor: priceHistory.map((_, i) => i === priceHistory.length - 1 ? "#fff" : "transparent"),
      pointBorderWidth: priceHistory.map((_, i) => i === priceHistory.length - 1 ? 2 : 0),
      pointHoverRadius: 5,
      pointHoverBackgroundColor: color,
      pointHoverBorderColor: "#fff",
      pointHoverBorderWidth: 2,
      shadowOffsetX: 0,
      shadowOffsetY: 4,
      shadowBlur: 12,
      shadowColor: color,
    }],
  };

  // Custom plugin — glowing dot + price label + horizontal dashed line at last price
  const lastPricePlugin = {
    id: "lastPriceLabel",
    afterDatasetsDraw(chart) {
      const { ctx, data, chartArea } = chart;
      const dataset = chart.getDatasetMeta(0);
      if (!dataset.data.length) return;
      const lastPoint = dataset.data[dataset.data.length - 1];
      const lastValue = data.datasets[0].data[data.datasets[0].data.length - 1];
      if (!lastPoint || !lastValue) return;
      const x = lastPoint.x;
      const y = lastPoint.y;
      const c = isUp ? "#3fb950" : "#f85149";

      // Dashed horizontal line
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = c + "55";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(chartArea.left, y);
      ctx.lineTo(x, y);
      ctx.stroke();
      ctx.setLineDash([]);

      // Glow ring
      ctx.beginPath();
      ctx.arc(x, y, 10, 0, Math.PI * 2);
      ctx.fillStyle = c + "22";
      ctx.fill();

      // Price label pill
      const label = "₹" + lastValue.toFixed(2);
      ctx.font = "bold 11px Segoe UI";
      const tw = ctx.measureText(label).width;
      const px = 8, py = 5;
      const rx = x + 14, ry = y - 10;
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.roundRect(rx, ry, tw + px * 2, 20, 4);
      ctx.fill();
      ctx.fillStyle = "#0d1117";
      ctx.fillText(label, rx + px, ry + 14);
      ctx.restore();
    },
  };

  const barData = {
    labels,
    datasets: [{
      label: symbol, data: priceHistory,
      backgroundColor: priceHistory.map((p, i) =>
        i === 0 ? color : (p >= priceHistory[i - 1] ? "rgba(63,185,80,0.8)" : "rgba(248,81,73,0.8)")
      ),
      borderColor: priceHistory.map((p, i) =>
        i === 0 ? color : (p >= priceHistory[i - 1] ? "#3fb950" : "#f85149")
      ),
      borderWidth: 1, borderRadius: 2,
    }],
  };

  const renderChart = () => {
    if (chartType === "bar") return <Bar data={barData} options={commonOptions} />;
    return <Line data={lineData} options={commonOptions} plugins={[lastPricePlugin]} />;
  };

  const [sellError, setSellError] = useState("");

  const handleSell = async () => {
    try {
      const { data } = await api.get("/allHoldings");
      const holding = data.find((h) => h.name === symbol);
      if (!holding) {
        setSellError(`You don't own any ${symbol} shares. Please buy first before selling.`);
        setTimeout(() => setSellError(""), 4000);
        return;
      }
      openSellWindow(symbol, livePrice);
    } catch {
      openSellWindow(symbol, livePrice);
    }
  };

  return (
    <div style={{ padding: "0 0 40px" }}>
      {/* Back */}
      <button onClick={() => navigate(-1)}
        style={{ background: "transparent", border: "none", color: "#8b949e", cursor: "pointer", fontSize: "0.85rem", marginBottom: "20px", padding: 0 }}>
        ← Back
      </button>

      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "16px", marginBottom: "24px" }}>
        <div>
          <h2 style={{ color: "#ffffff", margin: 0, fontSize: "1.6rem", fontWeight: 700 }}>{symbol}</h2>
          <p style={{ color: "#8b949e", margin: "4px 0 6px", fontSize: "0.9rem" }}>{info.fullName}</p>
          <span style={{ background: "rgba(0,212,255,0.1)", color: "#00d4ff", border: "1px solid rgba(0,212,255,0.3)", borderRadius: "12px", padding: "2px 10px", fontSize: "0.75rem" }}>
            {info.sector}
          </span>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontSize: "2rem", fontWeight: 700, color: "#ffffff" }}>₹{livePrice.toFixed ? livePrice.toFixed(2) : livePrice}</div>
          <div style={{ color: isUp ? "#3fb950" : "#f85149", fontSize: "0.9rem", fontWeight: 600 }}>
            {change >= 0 ? "+" : ""}₹{change.toFixed(2)} ({change >= 0 ? "+" : ""}{changePct}%)
          </div>
        </div>
      </div>

      {/* Chart */}
      <div style={{ background: "#161b22", border: "1px solid #21262d", borderRadius: "12px", padding: "20px", marginBottom: "24px" }}>
        {/* Chart type selector */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
          <p style={{ color: "#8b949e", fontSize: "0.8rem", margin: 0 }}>Today's Price Movement</p>
          <div style={{ display: "flex", gap: "6px" }}>
            {CHART_TYPES.map((ct) => (
              <button key={ct.key} onClick={() => setChartType(ct.key)}
                style={{
                  background: chartType === ct.key ? "#00d4ff" : "#21262d",
                  color: chartType === ct.key ? "#0d1117" : "#8b949e",
                  border: `1px solid ${chartType === ct.key ? "#00d4ff" : "#30363d"}`,
                  borderRadius: "6px", padding: "4px 12px", cursor: "pointer",
                  fontSize: "0.78rem", fontWeight: chartType === ct.key ? 700 : 400,
                  transition: "all 0.15s",
                }}>
                {ct.icon} {ct.label}
              </button>
            ))}
          </div>
        </div>
        {renderChart()}
      </div>

      {/* Company Info */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: "24px" }}>
        {[
          { label: "Market Cap", value: info.marketCap },
          { label: "52W High", value: info.high52 },
          { label: "52W Low", value: info.low52 },
        ].map((item) => (
          <div key={item.label} style={{ background: "#161b22", border: "1px solid #21262d", borderRadius: "8px", padding: "14px 16px" }}>
            <p style={{ color: "#6e7681", fontSize: "0.75rem", margin: "0 0 4px", textTransform: "uppercase", letterSpacing: "0.5px" }}>{item.label}</p>
            <p style={{ color: "#e6edf3", fontSize: "0.95rem", fontWeight: 600, margin: 0 }}>{item.value}</p>
          </div>
        ))}
      </div>

      {/* About */}
      <div style={{ background: "#161b22", border: "1px solid #21262d", borderRadius: "12px", padding: "20px", marginBottom: "24px" }}>
        <p style={{ color: "#8b949e", fontSize: "0.8rem", marginBottom: "8px", textTransform: "uppercase", letterSpacing: "0.5px" }}>About</p>
        <p style={{ color: "#c9d1d9", fontSize: "0.9rem", lineHeight: 1.7, margin: 0 }}>{info.about}</p>
      </div>

      {/* Buy / Sell */}
      {sellError && (
        <div style={{ background: "rgba(248,81,73,0.12)", border: "1px solid #f85149", borderRadius: "8px", padding: "12px 16px", marginBottom: "12px", color: "#f85149", fontSize: "0.875rem" }}>
          {sellError}
        </div>
      )}
      <div style={{ display: "flex", gap: "12px" }}>
        <button onClick={() => openBuyWindow(symbol, livePrice)}
          style={{ flex: 1, background: "#00d4ff", color: "#0d1117", border: "none", borderRadius: "8px", padding: "14px", fontSize: "1rem", fontWeight: 700, cursor: "pointer" }}>
          Buy {symbol}
        </button>
        <button onClick={handleSell}
          style={{ flex: 1, background: "#f85149", color: "#fff", border: "none", borderRadius: "8px", padding: "14px", fontSize: "1rem", fontWeight: 700, cursor: "pointer" }}>
          Sell {symbol}
        </button>
      </div>
    </div>
  );
};

export default StockDetail;
