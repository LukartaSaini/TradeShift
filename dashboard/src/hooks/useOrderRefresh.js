import { useEffect } from "react";

// Call fetchFn whenever an order is placed anywhere in the app
const useOrderRefresh = (fetchFn) => {
  useEffect(() => {
    window.addEventListener("orderPlaced", fetchFn);
    return () => window.removeEventListener("orderPlaced", fetchFn);
  }, [fetchFn]);
};

export default useOrderRefresh;
