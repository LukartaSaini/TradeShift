import React, { useState } from "react";

import { Link } from "react-router-dom";

const Menu = () => {
  const [selectedMenu, setseletedMenu] = useState(0);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const userName = user.name || "User";
  const userInitials = userName.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);

  const handleMenuClick = (index) => {
    setseletedMenu(index);
  };

  const handleProfileClick = () => {
    setIsProfileDropdownOpen(!isProfileDropdownOpen);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "http://localhost:3001/login";
  };

  const menuClass = "menu";
  const activeMenuClass = "menu selected";

  return (
    <div className="menu-container">
      <span style={{ color: "#00d4ff", fontWeight: 700, fontSize: "1.1rem", letterSpacing: "-0.5px" }}>
        <span style={{ color: "#fff" }}>Trade</span>Shift
      </span>
      <div className="menus">
        <ul>
          <li>
            <Link
              style={{ textDecoration: "none" }}
              to="/"
              onClick={() => handleMenuClick(0)}
            >
              <p className={selectedMenu === 0 ? activeMenuClass : menuClass}>
                Dashboard
              </p>
            </Link>
          </li>
          <li>
            <Link
              style={{ textDecoration: "none" }}
              to="/orders"
              onClick={() => handleMenuClick(1)}
            >
              <p className={selectedMenu === 1 ? activeMenuClass : menuClass}>
                Orders
              </p>
            </Link>
          </li>
          <li>
           <Link style={{textDecoration:"none"}} to="/holdings" onClick={() => handleMenuClick(2)}>
              <p  className={selectedMenu ===2 ? activeMenuClass : menuClass}>
                Holdings
              </p>
           </Link>
          </li>
          <li>
            <Link
              style={{ textDecoration: "none" }}
              to="/positions"
              onClick={() => handleMenuClick(3)}
            >
              <p className={selectedMenu === 3 ? activeMenuClass : menuClass}>
                Positions
              </p>
            </Link>
          </li>
          <li>
            <Link
              style={{ textDecoration: "none" }}
              to="/funds"
              onClick={() => handleMenuClick(4)}
            >
              <p className={selectedMenu === 4 ? activeMenuClass : menuClass}>
                Funds
              </p>
            </Link>
          </li>
          <li>
            <Link
              style={{ textDecoration: "none" }}
              to="/support"
              onClick={() => handleMenuClick(5)}
            >
              <p className={selectedMenu === 5 ? activeMenuClass : menuClass}>
                Support
              </p>
            </Link>
          </li>
        </ul>
        <hr />
        <div className="profile" onClick={handleProfileClick}>
          <div className="avatar">{userInitials}</div>
          <p className="username" style={{ color: "#e6edf3", margin: 0 }}>{userName}</p>
          {isProfileDropdownOpen && (
            <div style={{ position: "absolute", top: "50px", right: "0", background: "#21262d", border: "1px solid #30363d", borderRadius: "6px", padding: "8px 16px", boxShadow: "0 4px 16px rgba(0,0,0,0.6)", zIndex: 100, whiteSpace: "nowrap" }}>
              <p style={{ margin: 0, cursor: "pointer", color: "#f85149", fontSize: "14px", fontWeight: "600" }} onClick={(e) => { e.stopPropagation(); handleLogout(); }}>Logout</p>
            </div>
          )}
          
        </div>
      </div>
    </div>
  );
};

export default Menu;
