import React, { useState, useEffect, useContext, useCallback } from "react";
import { api } from "../api";
import { DoughnutChart } from "./DoughnoutChart";
import GeneralContext from "./GeneralContext";
import useOrderRefresh from "../hooks/useOrderRefresh";

const Holdings = () => {
  const [allHoldings, setAllHoldings] = useState([]);
  const [error, setError] = useState("");
  const { livePrices, openSellWindow } = useContext(GeneralContext);

  const fetchHoldings = useCallback(() => {
    api.get("/allHoldings")
      .then((res) => setAllHoldings(res.data))
      .catch(() => setError("Failed to load holdings."));
  }, []);

  useEffect(() => { fetchHoldings(); }, [fetchHoldings]);
  useOrderRefresh(fetchHoldings);

  const holdings = allHoldings.map((s) => ({
    ...s,
    price: livePrices[s.name] || s.price,
  }));

  const labels = holdings.map((s) => s.name);

  const colors = [
    "rgba(0, 212, 255, 0.85)", "rgba(63, 185, 80, 0.85)", "rgba(248, 81, 73, 0.85)",
    "rgba(245, 158, 11, 0.85)", "rgba(139, 92, 246, 0.85)", "rgba(236, 72, 153, 0.85)",
    "rgba(20, 184, 166, 0.85)", "rgba(251, 146, 60, 0.85)", "rgba(99, 102, 241, 0.85)",
    "rgba(34, 197, 94, 0.85)",
  ];

  const data = {
    labels,
    datasets: [
      {
        label: "Current Value (₹)",
        data: holdings.map((s) => parseFloat((s.price * s.qty).toFixed(2))),
        backgroundColor: colors,
        borderColor: colors.map((c) => c.replace("0.85", "1")),
        borderWidth: 2,
      },
    ],
  };

  const totalInvestment = holdings.reduce((sum, s) => sum + s.avg * s.qty, 0);
  const currentValue = holdings.reduce((sum, s) => sum + s.price * s.qty, 0);
  const pnl = currentValue - totalInvestment;
  const pnlPercent = totalInvestment > 0 ? ((pnl / totalInvestment) * 100).toFixed(2) : "0.00";
  const fmt = (val) => val.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  return (
    <>
      <h3 className="title">Holdings ({holdings.length})</h3>

      {error && <p style={{ color: "#f85149", padding: "8px 0" }}>{error}</p>}

      <div className="order-table">
        <table>
          <thead>
            <tr>
              <th>Instrument</th>
              <th>Qty.</th>
              <th>Avg. Cost</th>
              <th>LTP</th>
              <th>Current Value</th>
              <th>P&L</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {holdings.map((stock, index) => {
              const curValue = stock.price * stock.qty;
              const isProfit = curValue - stock.avg * stock.qty >= 0;
              const profClass = isProfit ? "profit" : "loss";
              return (
                <tr key={index}>
                  <td>{stock.name}</td>
                  <td>{stock.qty}</td>
                  <td>{stock.avg.toFixed(2)}</td>
                  <td>{stock.price.toFixed(2)}</td>
                  <td>{curValue.toFixed(2)}</td>
                  <td className={profClass}>
                    {(curValue - stock.avg * stock.qty).toFixed(2)}
                  </td>
                  <td>
                    <button
                      onClick={() => openSellWindow(stock.name, stock.price)}
                      style={{
                        background: "#f85149",
                        color: "#fff",
                        border: "none",
                        borderRadius: "4px",
                        padding: "4px 12px",
                        fontSize: "0.75rem",
                        fontWeight: 600,
                        cursor: "pointer",
                      }}
                    >
                      Sell
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div style={{ display: "flex", justifyContent: "center", margin: "24px 0" }}>
        <div style={{ width: "470px" }}>
          <DoughnutChart data={data} />
        </div>
      </div>

      <div className="row">
        <div className="col">
          <h5>{fmt(totalInvestment)}</h5>
          <p>Total investment</p>
        </div>
        <div className="col">
          <h5>{fmt(currentValue)}</h5>
          <p>Current value</p>
        </div>
        <div className="col">
          <h5 className={pnl >= 0 ? "profit" : "loss"}>
            {fmt(pnl)} ({pnl >= 0 ? "+" : ""}{pnlPercent}%)
          </h5>
          <p>P&L</p>
        </div>
      </div>
    </>
  );
};

export default Holdings;
