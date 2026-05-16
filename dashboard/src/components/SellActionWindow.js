import { useState, useContext } from "react";
import { api } from "../api";
import GeneralContext from "./GeneralContext";
import "./BuyActionWindow.css";

const SellActionWindow = ({ uid, initialPrice }) => {
  const [stockQuantity, setStockQuantity] = useState(1);
  const [stockPrice, setStockPrice] = useState(
    initialPrice ? parseFloat((1 * initialPrice).toFixed(2)) : 0.0
  );
  const [error, setError] = useState("");
  const generalContext = useContext(GeneralContext);

  const handleQtyChange = (e) => {
    const qty = Number(e.target.value);
    setStockQuantity(qty);
    if (initialPrice) setStockPrice(parseFloat((qty * initialPrice).toFixed(2)));
  };

  const handleSellClick = async () => {
    setError("");
    // Check if user owns this stock first
    try {
      const { data } = await api.get("/allHoldings");
      const holding = data.find((h) => h.name === uid);
      if (!holding) {
        setError(`You don't own any ${uid} shares. Please buy first before selling.`);
        return;
      }
    } catch {}

    try {
      await api.post("/newOrder", {
        name: uid,
        qty: Number(stockQuantity),
        price: initialPrice || Number(stockPrice),
        mode: "SELL",
      });
      window.dispatchEvent(new Event("orderPlaced"));
      generalContext.closeSellWindow();
    } catch (err) {
      setError(err.response?.data?.message || "Order failed. Try again.");
    }
  };

  return (
    <div className="container" id="sell-window">
      <div className="header" style={{ background: "#f85149" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h3 style={{ margin: 0 }}>{uid} <span>SELL</span></h3>
          <button onClick={() => generalContext.closeSellWindow()}
            style={{ background: "transparent", border: "none", color: "#fff", fontSize: "18px", cursor: "pointer", lineHeight: 1 }}>✕</button>
        </div>
      </div>
      <div className="regular-order">
        {error && (
          <div style={{ background: "rgba(248,81,73,0.12)", border: "1px solid #f85149", borderRadius: "6px", padding: "8px 12px", marginBottom: "12px", color: "#f85149", fontSize: "0.8rem" }}>
            {error}
          </div>
        )}
        <div className="inputs">
          <fieldset>
            <legend>Qty.</legend>
            <input type="number" name="qty" id="qty" min="1" step="1"
              onChange={handleQtyChange} value={stockQuantity} />
          </fieldset>
          <fieldset>
            <legend>Total Price (₹)</legend>
            <input type="number" name="price" id="price" step="0.05"
              onChange={(e) => setStockPrice(e.target.value)} value={stockPrice} />
          </fieldset>
        </div>
      </div>
      <div className="buttons">
        <span>Per unit: ₹{initialPrice ? initialPrice.toFixed(2) : "—"}</span>
        <button className="btn" style={{ background: "#f85149", color: "#fff" }} onClick={handleSellClick}>Sell</button>
      </div>
    </div>
  );
};

export default SellActionWindow;
