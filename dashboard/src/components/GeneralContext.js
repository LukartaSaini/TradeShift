import React, { useState } from "react";
import BuyActionWindow from "./BuyActionWindow";
import SellActionWindow from "./SellActionWindow";
import AnalyticsWindow from "./AnalyticsWindow";

const GeneralContext = React.createContext({
  openBuyWindow: (uid) => {},
  closeBuyWindow: () => {},
  openSellWindow: (uid) => {},
  closeSellWindow: () => {},
  openAnalyticsWindow: (uid) => {},
  closeAnalyticsWindow: () => {},
  livePrices: {},
  setLivePrices: () => {},
  isAnalyticsOpen: false,
});

export const GeneralContextProvider = (props) => {
  const [isBuyWindowOpen, setIsBuyWindowOpen] = useState(false);
  const [isSellWindowOpen, setIsSellWindowOpen] = useState(false);
  const [isAnalyticsOpen, setIsAnalyticsOpen] = useState(false);

  // Separate UIDs for each window to avoid conflicts
  const [buyUID, setBuyUID] = useState("");
  const [buyPrice, setBuyPrice] = useState(0);
  const [sellUID, setSellUID] = useState("");
  const [sellPrice, setSellPrice] = useState(0);
  const [analyticsUID, setAnalyticsUID] = useState("");

  const [livePrices, setLivePrices] = useState({});
  const [onAnalyticsClose, setOnAnalyticsClose] = useState(null);

  return (
    <GeneralContext.Provider
      value={{
        openBuyWindow: (uid, price = 0) => { setBuyUID(uid); setBuyPrice(price); setIsBuyWindowOpen(true); },
        closeBuyWindow: () => { setIsBuyWindowOpen(false); },
        openSellWindow: (uid, price = 0) => { setSellUID(uid); setSellPrice(price); setIsSellWindowOpen(true); },
        closeSellWindow: () => { setIsSellWindowOpen(false); },
        openAnalyticsWindow: (uid, onClose) => { setAnalyticsUID(uid); setIsAnalyticsOpen(true); if (onClose) setOnAnalyticsClose(() => onClose); },
        closeAnalyticsWindow: () => { setIsAnalyticsOpen(false); setAnalyticsUID(""); if (onAnalyticsClose) { onAnalyticsClose(); setOnAnalyticsClose(null); } },
        livePrices,
        setLivePrices,
        isAnalyticsOpen,
      }}
    >
      {props.children}
      {isBuyWindowOpen && <BuyActionWindow uid={buyUID} initialPrice={buyPrice} />}
      {isSellWindowOpen && <SellActionWindow uid={sellUID} initialPrice={sellPrice} />}
      {isAnalyticsOpen && <AnalyticsWindow uid={analyticsUID} livePrice={livePrices[analyticsUID]} />}
    </GeneralContext.Provider>
  );
};

export default GeneralContext;
