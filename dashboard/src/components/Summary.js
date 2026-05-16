import { useState, useEffect, useContext, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api";
import GeneralContext from "./GeneralContext";
import useOrderRefresh from "../hooks/useOrderRefresh";

const Summary = () => {
  const [rawHoldings, setRawHoldings] = useState([]);
  const [balance, setBalance] = useState(0);
  const [orders, setOrders] = useState([]);
  const { livePrices } = useContext(GeneralContext);
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const fetchData = useCallback(() => {
    api.get("/allHoldings").then((res) => setRawHoldings(res.data)).catch(() => {});
    api.get("/funds").then((res) => setBalance(res.data.balance)).catch(() => {});
    api.get("/allOrders").then((res) => setOrders(res.data)).catch(() => {});
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);
  useOrderRefresh(fetchData);

  const holdings = rawHoldings.map((s) => ({
    ...s,
    price: (livePrices && livePrices[s.name]) ? livePrices[s.name] : s.price,
  }));

  const totalInvestment = holdings.reduce((sum, s) => sum + s.avg * s.qty, 0);
  const currentValue = holdings.reduce((sum, s) => sum + s.price * s.qty, 0);
  const pnl = currentValue - totalInvestment;
  const pnlPercent = totalInvestment > 0 ? ((pnl / totalInvestment) * 100).toFixed(2) : 0;
  const totalPortfolio = balance + currentValue;
  const investedPct = totalPortfolio > 0 ? (currentValue / totalPortfolio) * 100 : 0;

  const fmt = (val) => "₹" + val.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const fmtK = (val) => { if (Math.abs(val) >= 100000) return "₹" + (val / 100000).toFixed(2) + "L"; if (Math.abs(val) >= 1000) return "₹" + (val / 1000).toFixed(2) + "k"; return "₹" + val.toFixed(2); };

  const recentOrders = orders.slice(0, 5);

  return (
    <div style={{ paddingBottom: "40px" }}>

      {/* Greeting */}
      <div style={{ marginBottom: "24px" }}>
        <h2 style={{ color: "#ffffff", fontWeight: 700, margin: "0 0 4px", fontSize: "1.6rem" }}>
          Hi, {user.name || "User"}
        </h2>
        <p style={{ color: "#6e7681", margin: 0, fontSize: "0.875rem" }}>
          Here's your portfolio overview
        </p>
      </div>

      {/* Top stat cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "14px", marginBottom: "24px" }}>
        {[
          { label: "Available Cash", value: fmtK(balance), color: "#00d4ff" },
          { label: "Portfolio Value", value: fmtK(currentValue), color: "#818cf8" },
          { label: "Total P&L", value: fmtK(pnl), color: pnl >= 0 ? "#3fb950" : "#f85149", sub: `${pnl >= 0 ? "+" : ""}${pnlPercent}%` },
          { label: "Holdings", value: holdings.length + " stocks", color: "#f59e0b" },
        ].map((c) => (
          <div key={c.label}
            style={{ background: "#161b22", border: "1px solid #21262d", borderRadius: "12px", padding: "18px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div>
                <p style={{ color: "#6e7681", fontSize: "0.72rem", margin: "0 0 6px", textTransform: "uppercase", letterSpacing: "0.5px" }}>{c.label}</p>
                <p style={{ color: c.color, fontSize: "1.3rem", fontWeight: 700, margin: "0 0 2px" }}>{c.value}</p>
                {c.sub && <p style={{ color: c.color, fontSize: "0.75rem", margin: 0, opacity: 0.8 }}>{c.sub}</p>}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Portfolio bar */}
      <div style={{ background: "#161b22", border: "1px solid #21262d", borderRadius: "12px", padding: "20px", marginBottom: "24px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "10px" }}>
          <span style={{ color: "#e6edf3", fontWeight: 600, fontSize: "0.9rem" }}>Portfolio Allocation</span>
          <span style={{ color: "#6e7681", fontSize: "0.82rem" }}>Total: {fmtK(totalPortfolio)}</span>
        </div>
        <div style={{ background: "#21262d", borderRadius: "6px", height: "8px", overflow: "hidden", marginBottom: "8px" }}>
          <div style={{ width: `${investedPct}%`, height: "100%", background: "linear-gradient(90deg, #818cf8, #00d4ff)", borderRadius: "6px", transition: "width 0.6s ease" }} />
        </div>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <span style={{ color: "#818cf8", fontSize: "0.75rem" }}>Invested {investedPct.toFixed(1)}% — {fmtK(currentValue)}</span>
          <span style={{ color: "#00d4ff", fontSize: "0.75rem" }}>Cash {(100 - investedPct).toFixed(1)}% — {fmtK(balance)}</span>
        </div>
      </div>

      {/* Holdings + Recent Orders */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>

        {/* Top Holdings */}
        <div style={{ background: "#161b22", border: "1px solid #21262d", borderRadius: "12px", padding: "20px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
            <p style={{ color: "#e6edf3", fontWeight: 600, margin: 0, fontSize: "0.9rem" }}>Holdings ({holdings.length})</p>
            <button onClick={() => navigate("/holdings")}
              style={{ background: "transparent", border: "none", color: "#00d4ff", fontSize: "0.78rem", cursor: "pointer", padding: 0 }}>
              View all →
            </button>
          </div>
          {holdings.length === 0 ? (
            <p style={{ color: "#484f58", fontSize: "0.85rem", textAlign: "center", padding: "20px 0" }}>No holdings yet. Start buying!</p>
          ) : (
            holdings.slice(0, 5).map((s, i) => {
              const curVal = s.price * s.qty;
              const pl = curVal - s.avg * s.qty;
              return (
                <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0", borderBottom: i < Math.min(holdings.length, 5) - 1 ? "1px solid #21262d" : "none" }}>
                  <div>
                    <p style={{ color: "#e6edf3", fontWeight: 600, margin: "0 0 2px", fontSize: "0.85rem" }}>{s.name}</p>
                    <p style={{ color: "#6e7681", margin: 0, fontSize: "0.75rem" }}>Qty: {s.qty} · Avg: ₹{s.avg.toFixed(0)}</p>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <p style={{ color: "#e6edf3", margin: "0 0 2px", fontSize: "0.85rem", fontWeight: 500 }}>₹{s.price.toFixed(0)}</p>
                    <p style={{ color: pl >= 0 ? "#3fb950" : "#f85149", margin: 0, fontSize: "0.75rem" }}>
                      {pl >= 0 ? "+" : ""}₹{pl.toFixed(0)}
                    </p>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Recent Orders */}
        <div style={{ background: "#161b22", border: "1px solid #21262d", borderRadius: "12px", padding: "20px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
            <p style={{ color: "#e6edf3", fontWeight: 600, margin: 0, fontSize: "0.9rem" }}>Recent Orders</p>
            <button onClick={() => navigate("/orders")}
              style={{ background: "transparent", border: "none", color: "#00d4ff", fontSize: "0.78rem", cursor: "pointer", padding: 0 }}>
              View all →
            </button>
          </div>
          {recentOrders.length === 0 ? (
            <p style={{ color: "#484f58", fontSize: "0.85rem", textAlign: "center", padding: "20px 0" }}>No orders yet.</p>
          ) : (
            recentOrders.map((o, i) => (
              <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0", borderBottom: i < recentOrders.length - 1 ? "1px solid #21262d" : "none" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <span style={{ background: o.mode === "BUY" ? "rgba(0,212,255,0.12)" : "rgba(248,81,73,0.12)", color: o.mode === "BUY" ? "#00d4ff" : "#f85149", borderRadius: "4px", padding: "2px 8px", fontSize: "0.72rem", fontWeight: 700 }}>
                    {o.mode}
                  </span>
                  <div>
                    <p style={{ color: "#e6edf3", margin: "0 0 2px", fontSize: "0.85rem", fontWeight: 500 }}>{o.name}</p>
                    <p style={{ color: "#6e7681", margin: 0, fontSize: "0.75rem" }}>Qty: {o.qty}</p>
                  </div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <p style={{ color: "#e6edf3", margin: "0 0 2px", fontSize: "0.85rem" }}>₹{o.price.toFixed(0)}</p>
                  <p style={{ color: "#484f58", margin: 0, fontSize: "0.72rem" }}>{o.status}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default Summary;





