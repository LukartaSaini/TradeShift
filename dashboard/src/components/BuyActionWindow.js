import { useState, useContext } from "react";
import { api } from "../api";
import GeneralContext from "./GeneralContext";
import "./BuyActionWindow.css";

const BuyActionWindow = ({ uid, initialPrice }) => {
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

  const handleBuyClick = async () => {
    setError("");
    const priceToSend = initialPrice || Number(stockPrice);
    if (!priceToSend || priceToSend <= 0) {
      setError("Please enter a valid price");
      return;
    }
    try {
      await api.post("/newOrder", {
        name: uid,
        qty: Number(stockQuantity),
        price: priceToSend,
        mode: "BUY",
      });
      window.dispatchEvent(new Event("orderPlaced"));
      generalContext.closeBuyWindow();
    } catch (err) {
      setError(err.response?.data?.message || "Order failed. Try again.");
    }
  };

  return (
    <div className="container" id="buy-window">
      <div className="header">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h3 style={{ margin: 0 }}>{uid} <span>BUY</span></h3>
          <button onClick={() => generalContext.closeBuyWindow()}
            style={{ background: "transparent", border: "none", color: "#0d1117", fontSize: "18px", cursor: "pointer", lineHeight: 1 }}>✕</button>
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
        <button className="btn btn-blue" onClick={handleBuyClick}>Buy</button>
      </div>
    </div>
  );
};

export default BuyActionWindow;
