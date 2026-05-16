import React, { useState } from "react";
import { Link } from "react-router-dom";

function SignUp() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("http://localhost:3002/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Something went wrong");
      } else {
        localStorage.setItem("user", JSON.stringify({ name: formData.name, email: formData.email }));
        localStorage.setItem("token", data.token);
        const params = new URLSearchParams({ name: formData.name, email: formData.email, token: data.token });
        window.location.href = `http://localhost:3000?${params.toString()}`;
      }
    } catch (err) {
      setError("Unable to connect to server. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: "480px", marginTop: "80px", marginBottom: "80px" }}>
      <div className="text-center mb-4">
        <h3 style={{ fontWeight: "600" }}>Open a free account</h3>
        <p className="text-muted">Invest in everything</p>
      </div>

      <div className="card border shadow-sm p-4">
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label htmlFor="name" className="form-label">Full Name</label>
            <input
              type="text"
              className="form-control"
              id="name"
              name="name"
              placeholder="Your full name"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="mb-3">
            <label htmlFor="email" className="form-label">Email address</label>
            <input
              type="email"
              className="form-control"
              id="email"
              name="email"
              placeholder="you@example.com"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="mb-3">
            <label htmlFor="password" className="form-label">Password</label>
            <input
              type="password"
              className="form-control"
              id="password"
              name="password"
              placeholder="Min. 6 characters"
              minLength={6}
              value={formData.password}
              onChange={handleChange}
              required
            />
          </div>

          {error && (
            <div className="alert alert-danger py-2" role="alert">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="btn w-100"
            style={{ backgroundColor: "#387ED1", color: "#fff" }}
            disabled={loading}
          >
            {loading ? "Creating account..." : "Create account"}
          </button>
        </form>

        <p className="text-center text-muted mt-3 mb-0" style={{ fontSize: "14px" }}>
          Already have an account?{" "}
          <Link to="/login" style={{ color: "#387ED1" }}>
            Log in
          </Link>
        </p>
      </div>

      <p className="text-center text-muted mt-4" style={{ fontSize: "12px" }}>
        By creating an account, you agree to our{" "}
        <a href="#" style={{ color: "#387ED1" }}>Terms & Conditions</a>
      </p>
    </div>
  );
}

export default SignUp;
