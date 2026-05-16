import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";

function Navbar() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  const linkStyle = (path) => ({
    ...styles.link,
    color: pathname === path ? "#00d4ff" : "#a0aec0",
    fontWeight: pathname === path ? 600 : 400,
  });

  return (
    <nav style={styles.nav}>
      <div style={styles.container}>
        <Link to="/" style={styles.brand}>
          <span style={styles.brandAccent}>Trade</span>Shift
        </Link>

        <button style={styles.toggler} onClick={() => setOpen(!open)}>☰</button>

        <div style={{ ...styles.links, ...(open ? styles.linksOpen : {}) }}>
          <Link to="/" style={linkStyle("/")}>Home</Link>
          <Link to="/pricing" style={linkStyle("/pricing")}>Pricing</Link>
          <Link to="/about" style={linkStyle("/about")}>About</Link>
          <Link to="/support" style={linkStyle("/support")}>Support</Link>
          <Link to="/login" style={styles.linkOutline}>Login</Link>
          <Link to="/signup" style={styles.linkFilled}>Get Started</Link>
        </div>
      </div>
    </nav>
  );
}

const styles = {
  nav: { background: "#0a0f1e", borderBottom: "1px solid #1a2540", position: "sticky", top: 0, zIndex: 100 },
  container: { maxWidth: "1200px", margin: "0 auto", padding: "0 24px", height: "64px", display: "flex", alignItems: "center", justifyContent: "space-between" },
  brand: { fontSize: "1.5rem", fontWeight: 700, color: "#fff", textDecoration: "none", letterSpacing: "-0.5px" },
  brandAccent: { color: "#00d4ff" },
  toggler: { display: "none", background: "transparent", border: "none", color: "#fff", fontSize: "1.4rem", cursor: "pointer" },
  links: { display: "flex", alignItems: "center", gap: "8px" },
  linksOpen: { display: "flex", flexDirection: "column", position: "absolute", top: "64px", left: 0, right: 0, background: "#0a0f1e", padding: "16px 24px", gap: "12px" },
  link: { textDecoration: "none", padding: "8px 12px", fontSize: "0.9rem", borderRadius: "6px", transition: "color 0.2s" },
  linkOutline: { color: "#00d4ff", textDecoration: "none", padding: "8px 16px", fontSize: "0.9rem", border: "1px solid #00d4ff", borderRadius: "6px" },
  linkFilled: { color: "#0a0f1e", textDecoration: "none", padding: "8px 16px", fontSize: "0.9rem", background: "#00d4ff", borderRadius: "6px", fontWeight: 600 },
};

export default Navbar;
