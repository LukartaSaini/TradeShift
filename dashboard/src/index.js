import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import "./index.css";
import Home from "./components/Home";

// Save user + token from query params (passed from login/signup)
const params = new URLSearchParams(window.location.search);
const name = params.get("name");
const email = params.get("email");
const token = params.get("token");

if (name && email) {
  localStorage.setItem("user", JSON.stringify({ name, email }));
}
if (token) {
  localStorage.setItem("token", token);
}
if (name || token) {
  window.history.replaceState({}, "", "/");
}

// Redirect to login if no token
if (!localStorage.getItem("token")) {
  window.location.href = "http://localhost:3001/login";
}

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <BrowserRouter>
    <Routes>
      <Route path="/*" element={<Home />} />
    </Routes>
  </BrowserRouter>
);
