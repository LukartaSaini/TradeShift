import { useState, useEffect, useContext, useCallback } from "react";
import { api } from "../api";
import GeneralContext from "./GeneralContext";
import useOrderRefresh from "../hooks/useOrderRefresh";

const quickAmounts = [500, 1000, 2000, 5000, 10000];

const Funds = () => {
  const [balance, setBalance] = useState(0);
  const [addedFunds, setAddedFunds] = useState(0);
  const [rawHoldings, setRawHoldings] = useState([]);
  const [error, setError] = useState("");
  const { livePrices } = useContext(GeneralContext);

  const [panel, setPanel] = useState(null); // null | "add" | "withdraw"
  const [addStep, setAddStep] = useState(1);
  const [addAmount, setAddAmount] = useState("");
  const [card, setCard] = useState({ number: "", expiry: "", cvv: "", name: "" });
  const [addMsg, setAddMsg] = useState("");
  const [addLoading, setAddLoading] = useState(false);

  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [bankDetails, setBankDetails] = useState({ account: "", ifsc: "", holder: "" });
  const [withdrawMsg, setWithdrawMsg] = useState("");
  const [withdrawLoading, setWithdrawLoading] = useState(false);

  const fetchFunds = useCallback(() => {
    api.get("/funds").then((res) => { setBalance(res.data.balance); setAddedFunds(res.data.addedFunds || 0); }).catch(() => setError("Failed to load funds."));
    api.get("/allHoldings").then((res) => setRawHoldings(res.data)).catch(() => {});
  }, []);

  useEffect(() => { fetchFunds(); }, [fetchFunds]);
  useOrderRefresh(fetchFunds);

  const holdings = rawHoldings.map((s) => ({ ...s, price: (livePrices && livePrices[s.name]) ? livePrices[s.name] : s.price }));
  const investedValue = holdings.reduce((sum, s) => sum + s.avg * s.qty, 0);
  const currentValue = holdings.reduce((sum, s) => sum + s.price * s.qty, 0);
  const pnl = currentValue - investedValue;
  const fmt = (val) => "₹" + val.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const fmtShort = (val) => { if (Math.abs(val) >= 100000) return "₹" + (val / 100000).toFixed(2) + "L"; if (Math.abs(val) >= 1000) return "₹" + (val / 1000).toFixed(2) + "k"; return "₹" + val.toFixed(2); };

  const formatCardNumber = (val) => val.replace(/\D/g, "").slice(0, 16).replace(/(.{4})/g, "$1 ").trim();
  const formatExpiry = (val) => { const v = val.replace(/\D/g, "").slice(0, 4); return v.length >= 3 ? v.slice(0, 2) + "/" + v.slice(2) : v; };

  const handleAddPay = async () => {
    const amount = Number(addAmount);
    if (!amount || amount < 100) { setAddMsg("Minimum amount is ₹100"); return; }
    if (card.number.replace(/\s/g, "").length !== 16) { setAddMsg("Enter a valid 16-digit card number"); return; }
    if (card.expiry.length < 5) { setAddMsg("Enter a valid expiry date"); return; }
    if (card.cvv.length < 3) { setAddMsg("Enter a valid CVV"); return; }
    if (!card.name.trim()) { setAddMsg("Enter cardholder name"); return; }
    setAddLoading(true); setAddMsg("");
    await new Promise((r) => setTimeout(r, 1500));
    try {
      const { data } = await api.post("/addFunds", { amount });
      setAddMsg(data.message);
      setPanel(null); setAddStep(1); setAddAmount(""); setCard({ number: "", expiry: "", cvv: "", name: "" });
      fetchFunds();
    } catch (err) { setAddMsg(err.response?.data?.message || "Payment failed."); }
    finally { setAddLoading(false); }
  };

  const handleWithdraw = async () => {
    const amount = Number(withdrawAmount);
    if (!amount || amount < 100) { setWithdrawMsg("Minimum withdrawal is ₹100"); return; }
    if (!bankDetails.account || !bankDetails.ifsc || !bankDetails.holder) { setWithdrawMsg("Fill all bank details"); return; }
    setWithdrawLoading(true); setWithdrawMsg("");
    await new Promise((r) => setTimeout(r, 1500));
    try {
      const { data } = await api.post("/withdrawFunds", { amount });
      setWithdrawMsg(data.message);
      setPanel(null); setWithdrawAmount(""); setBankDetails({ account: "", ifsc: "", holder: "" });
      fetchFunds();
    } catch (err) { setWithdrawMsg(err.response?.data?.message || "Withdrawal failed."); }
    finally { setWithdrawLoading(false); }
  };

  const inp = { width: "100%", background: "#0d1117", border: "1px solid #21262d", borderRadius: "8px", padding: "11px 14px", color: "#e6edf3", fontSize: "0.9rem", outline: "none", boxSizing: "border-box" };
  const isOk = (msg) => msg.includes("added") || msg.includes("withdrawn") || msg.includes("success");
  const msgBox = (msg) => ({ background: isOk(msg) ? "rgba(63,185,80,0.1)" : "rgba(248,81,73,0.1)", border: `1px solid ${isOk(msg) ? "#3fb950" : "#f85149"}`, borderRadius: "8px", padding: "10px 14px", marginBottom: "14px", color: isOk(msg) ? "#3fb950" : "#f85149", fontSize: "0.85rem" });

  const totalPortfolio = balance + currentValue;
  const investedPct = totalPortfolio > 0 ? (currentValue / totalPortfolio) * 100 : 0;

  return (
    <div style={{ paddingBottom: "40px" }}>
      {error && <p style={{ color: "#f85149", marginBottom: "16px" }}>{error}</p>}

      {/* Summary Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "16px", marginBottom: "24px" }}>
        {[
          { label: "Available Cash", value: fmtShort(balance), sub: "Free to invest", color: "#00d4ff" },
          { label: "Portfolio Value", value: fmtShort(currentValue), sub: `Invested ${fmtShort(investedValue)}`, color: "#818cf8" },
          { label: "Total P&L", value: fmtShort(pnl), sub: pnl >= 0 ? "Profit" : "Loss", color: pnl >= 0 ? "#3fb950" : "#f85149" },
        ].map((c) => (
          <div key={c.label} style={{ background: "#161b22", border: "1px solid #21262d", borderRadius: "12px", padding: "20px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div>
                <p style={{ color: "#6e7681", fontSize: "0.75rem", margin: "0 0 6px", textTransform: "uppercase", letterSpacing: "0.5px" }}>{c.label}</p>
                <p style={{ color: c.color, fontSize: "1.5rem", fontWeight: 700, margin: "0 0 4px" }}>{c.value}</p>
                <p style={{ color: "#484f58", fontSize: "0.75rem", margin: 0 }}>{c.sub}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Balance Bar */}
      <div style={{ background: "#161b22", border: "1px solid #21262d", borderRadius: "12px", padding: "20px", marginBottom: "24px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "10px" }}>
          <span style={{ color: "#8b949e", fontSize: "0.85rem" }}>Portfolio Allocation</span>
          <span style={{ color: "#8b949e", fontSize: "0.85rem" }}>Total: {fmtShort(totalPortfolio)}</span>
        </div>
        <div style={{ background: "#21262d", borderRadius: "6px", height: "10px", overflow: "hidden" }}>
          <div style={{ width: `${investedPct}%`, height: "100%", background: "linear-gradient(90deg, #818cf8, #00d4ff)", borderRadius: "6px", transition: "width 0.5s" }} />
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: "8px" }}>
          <span style={{ color: "#818cf8", fontSize: "0.75rem" }}>Invested {investedPct.toFixed(1)}%</span>
          <span style={{ color: "#00d4ff", fontSize: "0.75rem" }}>Cash {(100 - investedPct).toFixed(1)}%</span>
        </div>
      </div>

      {/* Equity Details + Actions */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>

        {/* Left: Equity breakdown */}
        <div style={{ background: "#161b22", border: "1px solid #21262d", borderRadius: "12px", padding: "20px" }}>
          <p style={{ color: "#e6edf3", fontWeight: 600, marginBottom: "16px", fontSize: "0.95rem" }}>Equity Breakdown</p>
          {[
            { label: "Available Cash", value: fmt(balance), color: "#00d4ff" },
            { label: "Used Margin", value: fmt(investedValue), color: "#8b949e" },
            { label: "Invested Value", value: fmt(investedValue), color: "#8b949e" },
            { label: "Current Value", value: fmt(currentValue), color: "#e6edf3" },
            { label: "P&L", value: fmt(pnl), color: pnl >= 0 ? "#3fb950" : "#f85149" },
            { label: "Withdrawable", value: fmt(addedFunds), color: "#00d4ff" },
          ].map((row, i) => (
            <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: i < 5 ? "1px solid #21262d" : "none" }}>
              <span style={{ color: "#6e7681", fontSize: "0.85rem" }}>{row.label}</span>
              <span style={{ color: row.color, fontSize: "0.85rem", fontWeight: 600 }}>{row.value}</span>
            </div>
          ))}
        </div>

        {/* Right: Actions */}
        <div style={{ background: "#161b22", border: "1px solid #21262d", borderRadius: "12px", padding: "20px" }}>
          {addMsg && <div style={msgBox(addMsg)}>{addMsg}</div>}
          {withdrawMsg && <div style={msgBox(withdrawMsg)}>{withdrawMsg}</div>}

          {!panel && (
            <>
              <p style={{ color: "#e6edf3", fontWeight: 600, marginBottom: "16px", fontSize: "0.95rem" }}>Manage Funds</p>
              <div style={{ display: "flex", gap: "10px", marginBottom: "20px" }}>
                <button onClick={() => setPanel("add")}
                  style={{ flex: 1, background: "#00d4ff", color: "#0d1117", border: "none", borderRadius: "8px", padding: "12px", fontWeight: 700, cursor: "pointer", fontSize: "0.9rem" }}>
                  + Add Funds
                </button>
                <button onClick={() => setPanel("withdraw")} disabled={addedFunds < 100}
                  style={{ flex: 1, background: addedFunds >= 100 ? "#3fb950" : "#21262d", color: addedFunds >= 100 ? "#0d1117" : "#484f58", border: "none", borderRadius: "8px", padding: "12px", fontWeight: 700, cursor: addedFunds >= 100 ? "pointer" : "not-allowed", fontSize: "0.9rem" }}>
                  ↑ Withdraw
                </button>
              </div>
              <div style={{ background: "#0d1117", borderRadius: "8px", padding: "14px" }}>
                <p style={{ color: "#6e7681", fontSize: "0.75rem", margin: "0 0 8px", textTransform: "uppercase", letterSpacing: "0.5px" }}>Quick Stats</p>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px" }}>
                  <span style={{ color: "#8b949e", fontSize: "0.82rem" }}>Withdrawable</span>
                  <span style={{ color: "#3fb950", fontSize: "0.82rem", fontWeight: 600 }}>{fmt(addedFunds)}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ color: "#8b949e", fontSize: "0.82rem" }}>Holdings</span>
                  <span style={{ color: "#e6edf3", fontSize: "0.82rem", fontWeight: 600 }}>{holdings.length} stocks</span>
                </div>
              </div>
            </>
          )}

          {/* Add Step 1 */}
          {panel === "add" && addStep === 1 && (
            <>
              <p style={{ color: "#e6edf3", fontWeight: 600, marginBottom: "14px" }}>Add Funds</p>
              {addMsg && <div style={msgBox(addMsg)}>{addMsg}</div>}
              <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", marginBottom: "12px" }}>
                {quickAmounts.map((amt) => (
                  <button key={amt} onClick={() => setAddAmount(amt)}
                    style={{ background: addAmount === amt ? "#00d4ff" : "#21262d", color: addAmount === amt ? "#0d1117" : "#e6edf3", border: "1px solid #30363d", borderRadius: "6px", padding: "5px 10px", cursor: "pointer", fontSize: "0.78rem", fontWeight: 500 }}>
                    ₹{amt.toLocaleString("en-IN")}
                  </button>
                ))}
              </div>
              <input type="number" placeholder="Or enter amount (min ₹100)" value={addAmount} onChange={(e) => setAddAmount(e.target.value)} style={{ ...inp, marginBottom: "12px" }} />
              <div style={{ display: "flex", gap: "8px" }}>
                <button onClick={() => { if (Number(addAmount) >= 100) { setAddStep(2); setAddMsg(""); } else setAddMsg("Minimum ₹100"); }}
                  style={{ flex: 1, background: "#00d4ff", color: "#0d1117", border: "none", borderRadius: "8px", padding: "10px", fontWeight: 700, cursor: "pointer" }}>Continue →</button>
                <button onClick={() => { setPanel(null); setAddAmount(""); setAddMsg(""); }}
                  style={{ background: "#21262d", color: "#8b949e", border: "1px solid #30363d", borderRadius: "8px", padding: "10px 14px", cursor: "pointer" }}>Cancel</button>
              </div>
            </>
          )}

          {/* Add Step 2 */}
          {panel === "add" && addStep === 2 && (
            <>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px" }}>
                <p style={{ color: "#e6edf3", fontWeight: 600, margin: 0 }}>Pay ₹{Number(addAmount).toLocaleString("en-IN")}</p>
                <span style={{ color: "#484f58", fontSize: "0.75rem" }}>🔒 Secure</span>
              </div>
              {addMsg && <div style={msgBox(addMsg)}>{addMsg}</div>}
              <div style={{ marginBottom: "10px" }}>
                <label style={{ color: "#6e7681", fontSize: "0.78rem", display: "block", marginBottom: "5px" }}>Card Number</label>
                <input placeholder="4242 4242 4242 4242" value={card.number} onChange={(e) => setCard({ ...card, number: formatCardNumber(e.target.value) })} style={inp} maxLength={19} />
              </div>
              <div style={{ display: "flex", gap: "10px", marginBottom: "10px" }}>
                <div style={{ flex: 1 }}>
                  <label style={{ color: "#6e7681", fontSize: "0.78rem", display: "block", marginBottom: "5px" }}>Expiry</label>
                  <input placeholder="MM/YY" value={card.expiry} onChange={(e) => setCard({ ...card, expiry: formatExpiry(e.target.value) })} style={inp} maxLength={5} />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ color: "#6e7681", fontSize: "0.78rem", display: "block", marginBottom: "5px" }}>CVV</label>
                  <input placeholder="123" value={card.cvv} type="password" onChange={(e) => setCard({ ...card, cvv: e.target.value.replace(/\D/g, "").slice(0, 4) })} style={inp} maxLength={4} />
                </div>
              </div>
              <div style={{ marginBottom: "12px" }}>
                <label style={{ color: "#6e7681", fontSize: "0.78rem", display: "block", marginBottom: "5px" }}>Cardholder Name</label>
                <input placeholder="Name on card" value={card.name} onChange={(e) => setCard({ ...card, name: e.target.value })} style={inp} />
              </div>
              <div style={{ display: "flex", gap: "8px" }}>
                <button onClick={handleAddPay} disabled={addLoading}
                  style={{ flex: 1, background: "#00d4ff", color: "#0d1117", border: "none", borderRadius: "8px", padding: "10px", fontWeight: 700, cursor: "pointer" }}>
                  {addLoading ? "Processing..." : `Pay ₹${Number(addAmount).toLocaleString("en-IN")}`}
                </button>
                <button onClick={() => setAddStep(1)} style={{ background: "#21262d", color: "#8b949e", border: "1px solid #30363d", borderRadius: "8px", padding: "10px 14px", cursor: "pointer" }}>← Back</button>
              </div>
              <p style={{ color: "#484f58", fontSize: "0.7rem", marginTop: "8px", textAlign: "center" }}>Demo: Any card · Any future date · Any CVV</p>
            </>
          )}

          {/* Withdraw */}
          {panel === "withdraw" && (
            <>
              <p style={{ color: "#e6edf3", fontWeight: 600, marginBottom: "6px" }}>Withdraw Funds</p>
              <p style={{ color: "#6e7681", fontSize: "0.8rem", marginBottom: "14px" }}>Available: <strong style={{ color: "#3fb950" }}>{fmt(addedFunds)}</strong></p>
              {withdrawMsg && <div style={msgBox(withdrawMsg)}>{withdrawMsg}</div>}
              {[
                { label: "Amount (₹)", key: "amount", placeholder: "Enter amount", type: "number" },
              ].map(() => (
                <div key="amt" style={{ marginBottom: "10px" }}>
                  <label style={{ color: "#6e7681", fontSize: "0.78rem", display: "block", marginBottom: "5px" }}>Amount (₹)</label>
                  <input type="number" placeholder="Enter amount" value={withdrawAmount} onChange={(e) => setWithdrawAmount(e.target.value)} style={inp} />
                </div>
              ))}
              <div style={{ marginBottom: "10px" }}>
                <label style={{ color: "#6e7681", fontSize: "0.78rem", display: "block", marginBottom: "5px" }}>Account Holder Name</label>
                <input placeholder="Full name" value={bankDetails.holder} onChange={(e) => setBankDetails({ ...bankDetails, holder: e.target.value })} style={inp} />
              </div>
              <div style={{ marginBottom: "10px" }}>
                <label style={{ color: "#6e7681", fontSize: "0.78rem", display: "block", marginBottom: "5px" }}>Account Number</label>
                <input placeholder="Account number" value={bankDetails.account} onChange={(e) => setBankDetails({ ...bankDetails, account: e.target.value.replace(/\D/g, "") })} style={inp} />
              </div>
              <div style={{ marginBottom: "14px" }}>
                <label style={{ color: "#6e7681", fontSize: "0.78rem", display: "block", marginBottom: "5px" }}>IFSC Code</label>
                <input placeholder="e.g. SBIN0001234" value={bankDetails.ifsc} onChange={(e) => setBankDetails({ ...bankDetails, ifsc: e.target.value.toUpperCase() })} style={inp} />
              </div>
              <div style={{ display: "flex", gap: "8px" }}>
                <button onClick={handleWithdraw} disabled={withdrawLoading}
                  style={{ flex: 1, background: "#3fb950", color: "#0d1117", border: "none", borderRadius: "8px", padding: "10px", fontWeight: 700, cursor: "pointer" }}>
                  {withdrawLoading ? "Processing..." : "Withdraw"}
                </button>
                <button onClick={() => { setPanel(null); setWithdrawAmount(""); setBankDetails({ account: "", ifsc: "", holder: "" }); setWithdrawMsg(""); }}
                  style={{ background: "#21262d", color: "#8b949e", border: "1px solid #30363d", borderRadius: "8px", padding: "10px 14px", cursor: "pointer" }}>Cancel</button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Funds;

