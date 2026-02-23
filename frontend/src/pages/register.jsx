import React, { useState,useContext } from "react";
import { useNavigate,Link } from "react-router-dom";
import axios from "../api/axios";
import { AuthContext } from "../context/AuthContext"; // adjust the path if needed
import "../styles/register.css";

export default function Register() {
  const { setUser } = useContext(AuthContext);
    const navigate = useNavigate();
  
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: ""
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.name || !form.email || !form.password){
      alert("Please fill all fields");
      return;
    }

    try {
       const res = await axios.post("/auth/register", form, 
        {headers: { "Content-type": "application/json"}
      });
      alert("Registered successfully!");
      setUser(res.data);
      navigate("/login");
    } catch (err) {
      alert(err.response?.data?.message || "Registration failed");
    }
  };

  return (
    <div className="register-container">
      <div className="register-card">

        <div className="register-icon">👤</div>

        <h2>Create Account</h2>
        <p className="subtext">Register to continue</p>

        <form onSubmit={handleSubmit}>
          <label>Full Name</label>
          <input
            name="name"
            type="text"
            placeholder="Enter your name"
            value={form.name}
            onChange={handleChange}
          />

          <label>Email</label>
          <input
            name="email"
            type="email"
            placeholder="Enter your email"
            value={form.email}
            onChange={handleChange}
          />

          <label>Password</label>
          <input
            name="password"
            type="password"
            placeholder="Enter your password"
            value={form.password}
            onChange={handleChange}
          />

          <button className="btn-primary"
            style = {{cursor : "pointer"}}>
              Register
          </button>
        </form>

        <p className="login-text">
          Already have an account?{" "}
          <span
            style={{ color: "blue", cursor: "pointer"}}
            onClick={() => navigate("/login")}
          >
            Sign In
          </span>
        </p>
      </div>
    </div>
  );
}
