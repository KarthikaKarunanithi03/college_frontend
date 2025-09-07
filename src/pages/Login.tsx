// src/pages/Login.tsx
import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { setToken, setRole } from "../auth";

const Login: React.FC = () => {
  const [mode, setMode] = useState<"login" | "signup">("login"); // ✅ Toggle between login/signup
  const [name, setName] = useState(""); // only for signup
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [userType, setUserType] = useState<"student" | "faculty" | "admin">("student");
  const navigate = useNavigate();

  // ------------------ LOGIN ------------------
  const handleLogin = async () => {
    try {
      let url = "";
      if (userType === "student") url = "http://localhost:8000/auth/student/login";
      else if (userType === "faculty") url = "http://localhost:8000/auth/faculty/login";
      else url = "http://localhost:8000/admin/login";

      const res = await axios.post(url, { email, password });
      setToken(res.data.access_token);
      setRole(userType);

      if (userType === "student") navigate("/student-dashboard");
      else if (userType === "faculty") navigate("/faculty-dashboard");
      else navigate("/admin-dashboard");
    } catch (err: any) {
      console.error(err.response || err);
      alert("Login failed! Check credentials.");
    }
  };

  // ------------------ SIGNUP ------------------
  const handleSignup = async () => {
    try {
      let url = "";
      if (userType === "student") url = "http://localhost:8000/auth/student/login";
      else if (userType === "faculty") url = "http://localhost:8000/auth/faculty/signup";
      else url = "http://localhost:8000/admin/signup";

      const res = await axios.post(url, { name, email, password });
      alert("Signup successful! Please login now.");
      setMode("login"); // ✅ Switch back to login after signup
    } catch (err: any) {
      console.error(err.response || err);
      alert("Signup failed! Try again.");
    }
  };

  return (
    <div className="d-flex align-items-center justify-content-center min-vh-100 bg-light">
      <div className="card shadow-lg p-4" style={{ width: "100%", maxWidth: "400px" }}>
        <div className="text-center mb-4">
          <i className="bi bi-lock-fill text-primary" style={{ fontSize: "3rem" }}></i>
          <h3 className="mt-2">{mode === "login" ? "Login" : "Signup"}</h3>
          <p className="text-muted">
            {mode === "login" ? "Sign in to continue" : "Create your account"}
          </p>
        </div>

        {/* Signup field: Name */}
        {mode === "signup" && (
          <div className="mb-3">
            <label className="form-label">Name</label>
            <input
              type="text"
              className="form-control"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your name"
            />
          </div>
        )}

        {/* Email */}
        <div className="mb-3">
          <label className="form-label">Email</label>
          <input
            type="email"
            className="form-control"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email"
          />
        </div>

        {/* Password */}
        <div className="mb-3">
          <label className="form-label">Password</label>
          <input
            type="password"
            className="form-control"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
          />
        </div>

        {/* User Type */}
        <div className="mb-3">
          <label className="form-label">User Type</label>
          <select
            className="form-select"
            value={userType}
            onChange={(e) => setUserType(e.target.value as any)}
          >
            <option value="student">Student</option>
            <option value="faculty">Faculty</option>
            <option value="admin">Admin</option>
          </select>
        </div>

        {/* Submit button */}
        {mode === "login" ? (
          <button onClick={handleLogin} className="btn btn-primary w-100 fw-bold mb-2">
            <i className="bi bi-box-arrow-in-right me-2"></i> Login
          </button>
        ) : (
          <button onClick={handleSignup} className="btn btn-success w-100 fw-bold mb-2">
            <i className="bi bi-person-plus me-2"></i> Signup
          </button>
        )}

        {/* Switch mode link */}
        <p className="text-center mt-3">
          {mode === "login" ? (
            <>
              Don’t have an account?{" "}
              <span
                role="button"
                className="fw-bold text-decoration-none text-primary"
                onClick={() => setMode("signup")}
              >
                Create one
              </span>
            </>
          ) : (
            <>
              Already have an account?{" "}
              <span
                role="button"
                className="fw-bold text-decoration-none text-primary"
                onClick={() => setMode("login")}
              >
                Login
              </span>
            </>
          )}
        </p>
      </div>
    </div>
  );
};

export default Login;
