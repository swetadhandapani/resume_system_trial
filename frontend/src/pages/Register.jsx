import React, { useState } from "react";
import { FiEye, FiEyeOff } from "react-icons/fi";
import API from "../api/api";
import { useNavigate } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export default function Register({ onRegister }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("user");
  const [showPassword, setShowPassword] = useState(false);
  const [validation, setValidation] = useState({});
  const navigate = useNavigate();

  const validateForm = () => {
    const errors = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!name.trim()) errors.name = "Name is required";
    if (!emailRegex.test(email)) errors.email = "Enter a valid email address";
    if (password.length < 6)
      errors.password = "Password must be at least 6 characters";

    setValidation(errors);
    return Object.keys(errors).length === 0;
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      const { data } = await API.post("/auth/register", {
        name,
        email,
        password,
        role,
      });
      if (data?.token) {
        toast.success("Registration successful! Please login.", {
          position: "top-center",
        });
        setTimeout(() => {
          navigate("/login"); // Redirect to login
        }, 1500);
      } else {
        toast.error("Unexpected response from server");
      }
    } catch (err) {
      const message = err?.response?.data?.message || "Registration failed";
      toast.error(message, { position: "top-center" });
    }
  };

  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        height: "100vh",
        background: "#f3f4f6",
      }}
    >
      <form
        onSubmit={submit}
        style={{
          background: "white",
          padding: "30px",
          borderRadius: "10px",
          boxShadow: "0 0 15px rgba(0,0,0,0.1)",
          width: "100%",
          maxWidth: "400px",
        }}
      >
        <h3
          style={{
            textAlign: "center",
            fontSize: "24px",
            marginBottom: "20px",
          }}
        >
          Register
        </h3>

        <input
          placeholder="Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          style={{
            width: "100%",
            padding: "12px",
            marginBottom: "8px",
            border: "1px solid #ccc",
            borderRadius: "6px",
          }}
        />
        {validation.name && (
          <div style={{ color: "red", marginBottom: "10px" }}>
            {validation.name}
          </div>
        )}

        <input
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={{
            width: "100%",
            padding: "12px",
            marginBottom: "8px",
            border: "1px solid #ccc",
            borderRadius: "6px",
          }}
        />
        {validation.email && (
          <div style={{ color: "red", marginBottom: "10px" }}>
            {validation.email}
          </div>
        )}

        <div style={{ position: "relative", marginBottom: "8px" }}>
          <input
            type={showPassword ? "text" : "password"}
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={{
              width: "100%",
              padding: "12px",
              border: "1px solid #ccc",
              borderRadius: "6px",
              paddingRight: "40px",
            }}
          />
          <span
            onClick={() => setShowPassword(!showPassword)}
            style={{
              position: "absolute",
              right: "10px",
              top: "50%",
              transform: "translateY(-50%)",
              cursor: "pointer",
            }}
          >
            {showPassword ? <FiEyeOff /> : <FiEye />}
          </span>
        </div>
        {validation.password && (
          <div style={{ color: "red", marginBottom: "10px" }}>
            {validation.password}
          </div>
        )}

        <select
          value={role}
          onChange={(e) => setRole(e.target.value)}
          style={{
            width: "100%",
            padding: "12px",
            marginBottom: "15px",
            border: "1px solid #ccc",
            borderRadius: "6px",
          }}
        >
          <option value="user">User</option>
          
        </select>

        <button
          type="submit"
          style={{
            width: "100%",
            padding: "12px",
            background: "#16a34a",
            color: "white",
            border: "none",
            borderRadius: "6px",
            cursor: "pointer",
            fontWeight: "bold",
          }}
        >
          Register
        </button>

        <div style={{ textAlign: "center", marginTop: "10px" }}>
          <span style={{ fontSize: "14px", color: "#555" }}>
            Already have an account?{" "}
            <button
              type="button"
              onClick={() => navigate("/login")}
              style={{
                background: "none",
                border: "none",
                color: "#2563eb",
                cursor: "pointer",
                fontSize: "14px",
              }}
            >
              Login
            </button>
          </span>
        </div>
      </form>
      <ToastContainer />
    </div>
  );
}
