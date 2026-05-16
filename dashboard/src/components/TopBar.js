import React, { useState, useEffect } from "react";
import Menu from "./Menu";

const TopBar = () => {
  const [indices, setIndices] = useState({
    nifty: { value: 22450.25, change: 0.12 },
    sensex: { value: 73850.60, change: 0.08 },
  });

  useEffect(() => {
    const interval = setInterval(() => {
      setIndices((prev) => {
        const niftyChange = (Math.random() - 0.5) * 0.3;
        const sensexChange = (Math.random() - 0.5) * 0.3;
        const newNifty = parseFloat((prev.nifty.value * (1 + niftyChange / 100)).toFixed(2));
        const newSensex = parseFloat((prev.sensex.value * (1 + sensexChange / 100)).toFixed(2));
        return {
          nifty: { value: newNifty, change: parseFloat(niftyChange.toFixed(2)) },
          sensex: { value: newSensex, change: parseFloat(sensexChange.toFixed(2)) },
        };
      });
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const fmt = (val) => val.toLocaleString("en-IN", { minimumFractionDigits: 2 });

  return (
    <div className="topbar-container">
      <div className="indices-container">
        <div className="nifty">
          <p className="index">NIFTY 50</p>
          <p className="index-points">{fmt(indices.nifty.value)}</p>
          <p className="percent" style={{ color: indices.nifty.change >= 0 ? "#3fb950" : "#f85149" }}>
            {indices.nifty.change >= 0 ? "+" : ""}{indices.nifty.change}%
          </p>
        </div>
        <div className="sensex">
          <p className="index">SENSEX</p>
          <p className="index-points">{fmt(indices.sensex.value)}</p>
          <p className="percent" style={{ color: indices.sensex.change >= 0 ? "#3fb950" : "#f85149" }}>
            {indices.sensex.change >= 0 ? "+" : ""}{indices.sensex.change}%
          </p>
        </div>
      </div>
      <Menu />
    </div>
  );
};

export default TopBar;
