import { useState, useEffect, useContext, useCallback } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import GeneralContext from "./GeneralContext";
import useOrderRefresh from "../hooks/useOrderRefresh";

const statusStyle = (status) => {
  const base = { fontSize: "0.75rem", padding: "2px 8px", borderRadius: "3px", fontWeight: 500 };
  if (status === "OPEN") return { ...base, background: "rgba(245,158,11,0.15)", color: "#f59e0b" };
  if (status === "COMPLETE") return { ...base, background: "rgba(63,185,80,0.15)", color: "#3fb950" };
  return { ...base, background: "rgba(248,81,73,0.15)", color: "#f85149" };
};

const Orders = () => {
  const [allOrders, setAllOrders] = useState([]);
  const [allPositions, setAllPositions] = useState([]);
  const [error, setError] = useState("");
  const { livePrices } = useContext(GeneralContext);

  const fetchOrders = useCallback(() => {
    api.get("/allOrders").then((res) => setAllOrders(res.data)).catch(() => setError("Failed to load orders."));
    api.get("/allPositions").then((res) => setAllPositions(res.data)).catch(() => {});
  }, []);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);
  useOrderRefresh(fetchOrders);

  const handleCancel = (id) => {
    api.delete(`/cancelOrder/${id}`)
      .then(() => fetchOrders())
      .catch(() => setError("Failed to cancel order."));
  };

  if (error) return <p style={{ color: "#f85149", padding: "16px" }}>{error}</p>;

  if (allOrders.length === 0) {
    return (
      <div className="orders">
        <div className="no-orders">
          <p>You haven't placed any orders today</p>
          <Link to={"/"} className="btn">Get started</Link>
        </div>
      </div>
    );
  }

  return (
    <>
      <h3 className="title">Orders ({allOrders.length})</h3>
      <div className="order-table">
        <table>
          <thead>
            <tr>
              <th>Instrument</th>
              <th>Qty.</th>
              <th>Price</th>
              <th>Mode</th>
              <th>P&L</th>
              <th>Status</th>
              <th>Time</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {allOrders.map((order, index) => {
              const livePrice = livePrices[order.name];
              let pl = null;
              if (order.mode === "BUY" && livePrice) {
                // BUY: live P&L = (current price - buy price) × qty
                pl = (livePrice - order.price) * order.qty;
              } else if (order.mode === "SELL") {
                // SELL: realized P&L = (sell price - avg buy price) × qty
                const pos = allPositions.find((p) => p.name === order.name);
                if (pos) pl = (order.price - pos.avg) * order.qty;
              }
              return (
                <tr key={index}>
                  <td>{order.name}</td>
                  <td>{order.qty}</td>
                  <td>{order.price.toFixed(2)}</td>
                  <td className={order.mode === "BUY" ? "profit" : "loss"}>{order.mode}</td>
                  <td>
                    {pl !== null ? (
                      <span style={{ color: pl >= 0 ? "#3fb950" : "#f85149", fontWeight: 600 }}>
                        {pl >= 0 ? "+" : ""}₹{pl.toFixed(2)}
                      </span>
                    ) : (
                      <span style={{ color: "#484f58" }}>—</span>
                    )}
                  </td>
                  <td><span style={statusStyle(order.status)}>{order.status}</span></td>
                  <td style={{ fontSize: "0.75rem", color: "#6e7681" }}>
                    {new Date(order.createdAt).toLocaleString("en-IN", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}
                  </td>
                  <td>
                    {order.status === "OPEN" && (
                      <button
                        onClick={() => handleCancel(order._id)}
                        style={{ background: "transparent", border: "1px solid #f85149", color: "#f85149", borderRadius: "4px", padding: "2px 10px", cursor: "pointer", fontSize: "0.75rem" }}
                      >
                        Cancel
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
};

export default Orders;
