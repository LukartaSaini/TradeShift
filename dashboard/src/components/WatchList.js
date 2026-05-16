import React, { useState, useContext, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api";
import GeneralContext from "./GeneralContext";
import { Tooltip, Grow } from "@mui/material";
import { BarChartOutlined, KeyboardArrowDown, KeyboardArrowUp } from "@mui/icons-material";
import { watchlist } from "../data/data";

// Map Indian stock names to US ticker symbols (ADR/listed on US exchanges)
const symbolMap = {
  INFY: "INFY",        // Infosys - listed on NYSE
  TCS: "INFY",         // No US listing, use INFY as proxy
  WIPRO: "WIT",        // Wipro - listed on NYSE
  RELIANCE: "RELI",    // No direct US listing
  ONGC: "ONGC",        // No US listing
  KPITTECH: "INFY",    // No US listing
  QUICKHEAL: "INFY",   // No US listing
  "M&M": "MAHINDRA",   // No US listing
  HUL: "HUL",          // No US listing
};

// Only these have valid Finnhub free-tier symbols
const validFinnhubSymbols = {
  INFY: "INFY",
  WIPRO: "WIT",
};

const toFinnhub = (name) => validFinnhubSymbols[name] || null;

const WatchList = () => {
  const [search, setSearch] = useState("");
  const [hoveredStock, setHoveredStock] = useState(null);
  const [liveWatchlist, setLiveWatchlist] = useState(watchlist);
  const [connected, setConnected] = useState(false);
  const wsRef = useRef(null);
  const priceMapRef = useRef({});
  const generalContext = useContext(GeneralContext);

  // Push live prices to context whenever watchlist updates
  useEffect(() => {
    const priceMap = {};
    liveWatchlist.forEach((s) => { priceMap[s.name] = s.price; });
    generalContext.setLivePrices(priceMap);
  }, [liveWatchlist]); // eslint-disable-line

  useEffect(() => {
    const apiKey = process.env.REACT_APP_FINNHUB_KEY;

    if (!apiKey || apiKey === "your_api_key_here") {
      // No key — fall back to simulated updates
      const interval = setInterval(() => {
        setLiveWatchlist((prev) =>
          prev.map((stock) => {
            const change = (Math.random() - 0.5) * 0.4;
            const newPrice = parseFloat((stock.price * (1 + change / 100)).toFixed(2));
            const diff = newPrice - stock.price;
            const percent = ((diff / stock.price) * 100).toFixed(2);
            return {
              ...stock,
              price: newPrice,
              percent: `${diff >= 0 ? "+" : ""}${percent}%`,
              isDown: diff < 0,
            };
          })
        );
      }, 3000);
      return () => clearInterval(interval);
    }

    // Connect to Finnhub WebSocket
    const ws = new WebSocket(`wss://ws.finnhub.io?token=${apiKey}`);
    wsRef.current = ws;

    ws.onopen = () => {
      setConnected(true);
      console.log("Finnhub WS connected");
      // Only subscribe to stocks with valid US symbols
      watchlist.forEach((stock) => {
        const symbol = toFinnhub(stock.name);
        if (symbol) {
          console.log("Subscribing to:", symbol);
          ws.send(JSON.stringify({ type: "subscribe", symbol }));
        }
      });
    };

    ws.onmessage = (event) => {
      const msg = JSON.parse(event.data);
      if (msg.type === "error") {
        console.warn("Finnhub error:", msg.msg);
        return;
      }
      if (msg.type === "trade" && msg.data) {
        msg.data.forEach((trade) => {
          // Map US ticker back to Indian name
          const indianName = Object.keys(validFinnhubSymbols).find(
            (k) => validFinnhubSymbols[k] === trade.s
          );
          if (indianName) priceMapRef.current[indianName] = trade.p;
        });

        setLiveWatchlist((prev) =>
          prev.map((stock) => {
            const newPrice = priceMapRef.current[stock.name];
            if (!newPrice) return stock;
            const diff = newPrice - stock.price;
            const percent = ((diff / stock.price) * 100).toFixed(2);
            return {
              ...stock,
              price: parseFloat(newPrice.toFixed(2)),
              percent: `${diff >= 0 ? "+" : ""}${percent}%`,
              isDown: diff < 0,
            };
          })
        );
      }
    };

    ws.onerror = () => setConnected(false);
    ws.onclose = () => setConnected(false);

    // Simulate price changes for stocks not covered by Finnhub free tier
    const simInterval = setInterval(() => {
      setLiveWatchlist((prev) =>
        prev.map((stock) => {
          const change = (Math.random() - 0.5) * 0.3;
          const newPrice = parseFloat((stock.price * (1 + change / 100)).toFixed(2));
          const diff = newPrice - stock.price;
          const percent = ((diff / stock.price) * 100).toFixed(2);
          return {
            ...stock,
            price: newPrice,
            percent: `${diff >= 0 ? "+" : ""}${percent}%`,
            isDown: diff < 0,
          };
        })
      );
    }, 3000);

    return () => {
      clearInterval(simInterval);
      if (ws.readyState === WebSocket.OPEN) {
        Object.values(validFinnhubSymbols).forEach((symbol) => {
          ws.send(JSON.stringify({ type: "unsubscribe", symbol }));
        });
      }
      ws.close();
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {

      if (!hoveredStock) return;
      const stock = liveWatchlist.find((s) => s.name === hoveredStock);
      const price = stock?.price || 0;
      if (e.key === "b" || e.key === "B") generalContext.openBuyWindow(hoveredStock, price);
      if (e.key === "s" || e.key === "S") generalContext.openSellWindow(hoveredStock, price);
      if (e.key === "a" || e.key === "A") generalContext.openAnalyticsWindow(hoveredStock);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [hoveredStock, generalContext, liveWatchlist]);

  return (
    <div className="watchlist-container">
      <div className="search-container">
        <input
          type="text"
          name="search"
          id="search"
          placeholder="Search eg:INFY, WIPRO"
          className="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <span className="counts">{liveWatchlist.length} / {liveWatchlist.length}</span>
      </div>

      {connected && (
        <div style={{ padding: "4px 14px", fontSize: "0.7rem", color: "#3fb950", background: "rgba(63,185,80,0.08)", borderBottom: "1px solid #21262d" }}>
          ● Live
        </div>
      )}

      <ul className="list">
        {liveWatchlist
          .filter((stock) => stock.name.toLowerCase().includes(search.toLowerCase()))
          .map((stock, index) => (
            <WatchListItem stock={stock} key={index} setHoveredStock={setHoveredStock} hoveredId={hoveredStock} />
          ))}
      </ul>
    </div>
  );
};

export default WatchList;

const WatchListItem = ({ stock, setHoveredStock, hoveredId }) => {
  const isHovered = hoveredId === stock.name;
  const [analyticsLocked, setAnalyticsLocked] = useState(false);
  const navigate = useNavigate();
  const generalContext = useContext(GeneralContext);
  const hoverTimer = useRef(null);

  const handleMouseEnter = () => {
    setHoveredStock(stock.name);
    if (!analyticsLocked) {
      hoverTimer.current = setTimeout(() => {
        generalContext.openAnalyticsWindow(stock.name);
      }, 600);
    }
  };

  const handleMouseLeave = () => {
    setHoveredStock(null);
    clearTimeout(hoverTimer.current);
    if (!analyticsLocked) {
      generalContext.closeAnalyticsWindow();
    }
  };

  const handleAnalyticsClick = (e) => {
    e.stopPropagation();
    clearTimeout(hoverTimer.current);
    setAnalyticsLocked(true);
    generalContext.openAnalyticsWindow(stock.name);
  };

  // Reset lock when analytics window is closed via ✕
  useEffect(() => {
    if (!generalContext.isAnalyticsOpen) {
      setAnalyticsLocked(false);
    }
  }, [generalContext.isAnalyticsOpen]);

  const handleClick = () => navigate(`/stock/${stock.name}`);

  return (
    <li onMouseEnter={handleMouseEnter} onMouseLeave={handleMouseLeave} onClick={handleClick}>
      <div className="item" style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <p style={{ margin: 0 }} className={stock.isDown ? "down" : "up"}>{stock.name}</p>
        {!isHovered && (
          <div className="itemInfo">
            <span className="percent">{stock.percent}</span>
            {stock.isDown ? <KeyboardArrowDown className="down" /> : <KeyboardArrowUp className="up" />}
            <span className="price">{stock.price}</span>
          </div>
        )}
        {isHovered && (
          <WatchListActions uid={stock.name} price={stock.price} onAnalyticsClick={handleAnalyticsClick} />
        )}
      </div>
    </li>
  );
};

const WatchListActions = ({ uid, price, onAnalyticsClick }) => {
  const generalContext = useContext(GeneralContext);
  const [noStockMsg, setNoStockMsg] = useState("");

  const handleSell = async (e) => {
    e.stopPropagation();
    try {
      const { data } = await api.get("/allHoldings");
      const holding = data.find((h) => h.name === uid);
      if (!holding) {
        setNoStockMsg(`You don't own any ${uid} shares. Buy first.`);
        setTimeout(() => setNoStockMsg(""), 3000);
        return;
      }
      generalContext.openSellWindow(uid, price);
    } catch {
      generalContext.openSellWindow(uid, price);
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "4px" }} onClick={(e) => e.stopPropagation()}>
      {noStockMsg && (
        <div style={{ position: "absolute", right: "8px", top: "-36px", background: "#f85149", color: "#fff", borderRadius: "6px", padding: "4px 10px", fontSize: "0.72rem", fontWeight: 500, whiteSpace: "nowrap", zIndex: 10 }}>
          {noStockMsg}
        </div>
      )}
      <div style={{ display: "flex", alignItems: "center", gap: "5px" }}>
        <button onClick={() => generalContext.openBuyWindow(uid, price)}
          style={{ background: "#00d4ff", color: "#0d1117", border: "none", borderRadius: "4px", padding: "4px 10px", fontSize: "0.75rem", fontWeight: 700, cursor: "pointer", height: "26px" }}>
          B
        </button>
        <button onClick={handleSell}
          style={{ background: "#f85149", color: "#fff", border: "none", borderRadius: "4px", padding: "4px 10px", fontSize: "0.75rem", fontWeight: 700, cursor: "pointer", height: "26px" }}>
          S
        </button>
        <button onClick={onAnalyticsClick}
          style={{ background: "#21262d", color: "#8b949e", border: "1px solid #30363d", borderRadius: "4px", padding: "4px 8px", cursor: "pointer", height: "26px", display: "flex", alignItems: "center" }}>
          <BarChartOutlined style={{ fontSize: "14px" }} />
        </button>
      </div>
    </div>
  );
};

