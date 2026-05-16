import { useState, useEffect, useCallback } from "react";
import { api } from "../api";
import useOrderRefresh from "../hooks/useOrderRefresh";

const Positions = () => {
  const [allPositions, setAllPositions] = useState([]);
  const [error, setError] = useState("");

  const fetchPositions = useCallback(() => {
    api.get("/allPositions")
      .then((res) => setAllPositions(res.data))
      .catch(() => setError("Failed to load positions."));
  }, []);

  useEffect(() => { fetchPositions(); }, [fetchPositions]);
  useOrderRefresh(fetchPositions);

  // Use DB price as-is — sell price is static, not live
  const positions = allPositions;

  const totalPnl = positions.reduce((sum, s) => sum + (s.price * s.qty - s.avg * s.qty), 0);
  const totalValue = positions.reduce((sum, s) => sum + s.price * s.qty, 0);
  const totalInvested = positions.reduce((sum, s) => sum + s.avg * s.qty, 0);
  const fmt = (val) => val.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const fmtK = (val) => { if (Math.abs(val) >= 1000) return "₹" + (val / 1000).toFixed(2) + "k"; return "₹" + val.toFixed(2); };

  if (positions.length === 0) {
    return (
      <div style={{ textAlign: "center", padding: "80px 0" }}>
        <div style={{ fontSize: "3rem", marginBottom: "16px" }}>📋</div>
        <h3 style={{ color: "#e6edf3", fontWeight: 500, marginBottom: "8px" }}>No Positions</h3>
        <p style={{ color: "#6e7681", fontSize: "0.9rem" }}>
          Positions appear here when you sell stocks from your holdings.
        </p>
      </div>
    );
  }

  return (
    <div style={{ paddingBottom: "40px" }}>
      <div style={{ marginBottom: "24px" }}>
        <h3 style={{ color: "#ffffff", fontWeight: 700, margin: "0 0 4px", fontSize: "1.3rem" }}>
          Positions <span style={{ color: "#6e7681", fontWeight: 400, fontSize: "1rem" }}>({positions.length})</span>
        </h3>
        <p style={{ color: "#6e7681", margin: 0, fontSize: "0.85rem" }}>Stocks you have sold (realised trades)</p>
      </div>

      {error && <p style={{ color: "#f85149", marginBottom: "16px" }}>{error}</p>}

      {/* Summary cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "14px", marginBottom: "24px" }}>
        {[
          { label: "Total P&L", value: fmtK(totalPnl), color: totalPnl >= 0 ? "#3fb950" : "#f85149", icon: totalPnl >= 0 ? "📈" : "📉", sub: totalPnl >= 0 ? "Profit" : "Loss" },
          { label: "Current Value", value: fmtK(totalValue), color: "#00d4ff", icon: "💼", sub: `${positions.length} positions` },
          { label: "Invested", value: fmtK(totalInvested), color: "#818cf8", icon: "💰", sub: "Avg cost basis" },
        ].map((c) => (
          <div key={c.label} style={{ background: "#161b22", border: "1px solid #21262d", borderRadius: "12px", padding: "18px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div>
                <p style={{ color: "#6e7681", fontSize: "0.72rem", margin: "0 0 6px", textTransform: "uppercase", letterSpacing: "0.5px" }}>{c.label}</p>
                <p style={{ color: c.color, fontSize: "1.3rem", fontWeight: 700, margin: "0 0 2px" }}>{c.value}</p>
                <p style={{ color: "#484f58", fontSize: "0.75rem", margin: 0 }}>{c.sub}</p>
              </div>
              <span style={{ fontSize: "1.2rem" }}>{c.icon}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Positions table */}
      <div style={{ background: "#161b22", border: "1px solid #21262d", borderRadius: "12px", overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ background: "#0d1117" }}>
              {["Instrument", "Product", "Qty.", "Avg. Buy", "Sell Price", "Realised P&L"].map((h) => (
                <th key={h} style={{ padding: "12px 16px", textAlign: h === "Instrument" || h === "Product" ? "left" : "right", color: "#6e7681", fontSize: "0.72rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.5px", borderBottom: "1px solid #21262d" }}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {positions.map((stock, index) => {
              const pl = (stock.price - stock.avg) * stock.qty;
              const plPct = stock.avg > 0 ? ((pl / (stock.avg * stock.qty)) * 100).toFixed(2) : "0.00";
              const isProfit = pl >= 0;
              return (
                <tr key={index} style={{ borderBottom: index < positions.length - 1 ? "1px solid #21262d" : "none" }}
                  onMouseEnter={(e) => e.currentTarget.style.background = "#1c2128"}
                  onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}>
                  <td style={{ padding: "14px 16px", textAlign: "left" }}>
                    <span style={{ color: "#e6edf3", fontWeight: 600, fontSize: "0.875rem" }}>{stock.name}</span>
                  </td>
                  <td style={{ padding: "14px 16px", textAlign: "left" }}>
                    <span style={{ background: "rgba(129,140,248,0.12)", color: "#818cf8", borderRadius: "4px", padding: "2px 8px", fontSize: "0.72rem", fontWeight: 600 }}>
                      {stock.product}
                    </span>
                  </td>
                  <td style={{ padding: "14px 16px", textAlign: "right", color: "#e6edf3", fontSize: "0.875rem" }}>{stock.qty}</td>
                  <td style={{ padding: "14px 16px", textAlign: "right", color: "#8b949e", fontSize: "0.875rem" }}>₹{fmt(stock.avg)}</td>
                  <td style={{ padding: "14px 16px", textAlign: "right", color: "#e6edf3", fontSize: "0.875rem" }}>₹{fmt(stock.price)}</td>
                  <td style={{ padding: "14px 16px", textAlign: "right" }}>
                    <p style={{ color: isProfit ? "#3fb950" : "#f85149", fontWeight: 700, margin: "0 0 2px", fontSize: "0.875rem" }}>
                      {isProfit ? "+" : ""}₹{fmt(pl)}
                    </p>
                    <p style={{ color: isProfit ? "#3fb950" : "#f85149", margin: 0, fontSize: "0.72rem", opacity: 0.8 }}>
                      {isProfit ? "+" : ""}{plPct}%
                    </p>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Positions;
