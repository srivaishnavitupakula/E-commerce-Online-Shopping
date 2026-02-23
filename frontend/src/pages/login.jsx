import React, { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import axios from "../api/axios";
import { AuthContext } from "../context/AuthContext";
import "../styles/login.css";

export default function Login() {
  const { setUser } = useContext(AuthContext);
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: "",
    password: "",
    role: "user",
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const res = await axios.post("/auth/login", form);

      alert("Login successful!");
      setUser(res.data.user);

      // Redirect based on role
      if (res.data.user.roles.includes("admin")) {
        navigate("/admin");
      } else {
        navigate("/")  
      }

    } catch (err) {
      alert(err.response?.data?.message || "Login failed");
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">

        <div className="login-icon">➜</div>

        <h2>Welcome Back</h2>
        <p className="subtext">Sign in to your account</p>

        <form onSubmit={handleSubmit}>

          <label>Email</label>
          <input
            type="email"
            name="email"
            placeholder="Enter your email"
            value={form.email}
            onChange={handleChange}
            required
          />

          <label>Password</label>
          <input
            type="password"
            name="password"
            placeholder="Enter your password"
            value={form.password}
            onChange={handleChange}
            required
          />

          <div className="roles">
            <label>
              <input
                type="radio"
                name="role"
                value="user"
                checked={form.role === "user"}
                onChange={handleChange}
              />
              User
            </label>

            <label>
              <input
                type="radio"
                name="role"
                value="admin"
                checked={form.role === "admin"}
                onChange={handleChange}
              />
              Admin
            </label>
          </div>

          <button className="btn-primary" type="submit">
            Sign In
          </button>
        </form>

        <p className="forgot"
        onClick={() => navigate("/forgot-password")}
        style = {{cursor : "pointer"}}
        >
          <b>Forgot Password?</b></p>

        <p className="register-text">
          Don't have an account?{" "}
          <span onClick={() => navigate("/register")} style={{ cursor: "pointer", color: "blue" }}>
            Register
          </span>
        </p>

      </div>
    </div>
  );
}
