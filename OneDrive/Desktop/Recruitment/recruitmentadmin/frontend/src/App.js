
import React, { useState, useEffect } from "react";
import "./App.css";
import RecruitmentPage from "./pages/RecruitmentPage";

// Backend API base URL
{/*const API_BASE_URL = (
  process.env.REACT_APP_API_BASE_URL ||
  process.env.PUBLIC_URL ||
  "/recruitmentadmin"
).replace(/\/$/, "");*/}

const isDevelopment = process.env.NODE_ENV === "development";

const isDeployment =
  process.env.REACT_APP_ENV === "deployment";

const baseURL = isDevelopment
  ? (process.env.REACT_APP_API_BASE_URL || "http://localhost:8080")
  : (process.env.REACT_APP_API_BASE_URL || "").replace(/\/+$/, "");

const API_BASE_URL = isDeployment
  ? (/\/recruitmentadmin$/i.test(baseURL)
      ? baseURL
      : `${baseURL}/recruitmentadmin`)
  : baseURL;

// Permitted division codes
{/*const ALLOWED_DIV_CODES = [
  "0911002",
  "0901010",
  "0901009",
  "0901152"
];*/}

// Convert backend employee response into the user object
// expected by RecruitmentPage.
const mapEmployee = (employee) => {
  const roles = employee.functionalRoles || [];

  const divisions = [
    ...new Set(
      roles
        .map((role) => role.divName ?? role.div_name)
        .filter(Boolean)
    )
  ];

  return {
    empCode: employee.empCode,
    name: employee.empName,
    designation: employee.designation,
    division: divisions.join(", ") || "--",
    functionalRoles: roles
  };
};

function App() {
  const [loginId, setLoginId] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [isCheckingSession, setIsCheckingSession] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Restore existing authenticated session on page refresh
  useEffect(() => {
    let active = true;

    const checkSession = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/auth/me`, {
          method: "GET",
          credentials: "include"
        });

        if (response.ok) {
          const employee = await response.json();

          if (active) {
            setUser(mapEmployee(employee));
            setIsAuthenticated(true);
          }
        }
      } catch (err) {
        console.error("Session verification failed:", err);
      } finally {
        if (active) {
          setIsCheckingSession(false);
        }
      }
    };

    checkSession();

    return () => {
      active = false;
    };
  }, []);

  // Login
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const empCode = loginId.trim();

    if (!empCode) {
      setError("Please enter Login ID.");
      return;
    }

    if (!/^\d+$/.test(empCode)) {
      setError("Login ID must contain numbers only.");
      return;
    }

    if (!password) {
      setError("Please enter Password.");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          loginId: empCode,
          password: password
        })
      });

      const result = await response.json();

      if (!response.ok) {
        setError(
          result.message || "Login failed. Please check your credentials."
        );
        return;
      }

      setUser(mapEmployee(result));
      setIsAuthenticated(true);

      setLoginId("");
      setPassword("");
      setError("");

    } catch (err) {
      console.error("Login error:", err);
      setError(
        "Unable to connect to the authentication server. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // Logout
  const handleLogout = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/logout`, {
        method: "POST",
        credentials: "include"
      });

      if (!response.ok) {
        throw new Error("Logout request failed.");
      }

      setIsAuthenticated(false);
      setUser(null);
      setLoginId("");
      setPassword("");
      setError("");
      setShowPassword(false);

    } catch (err) {
      console.error("Logout error:", err);
      window.alert(
        "Unable to complete logout. Please check your connection and try again."
      );
    }
  };

  // Show a loading message while checking an existing session
  if (isCheckingSession) {
    return (
      <div className="admin-app">
        <main className="login-main">
          <div className="login-heading">
            <h1>Recruitment Administration Portal</h1>
            <p>Verifying your session...</p>
          </div>
        </main>
      </div>
    );
  }

  // Show admin recruitment page after successful authentication
  if (isAuthenticated && user) {
    return (
      <RecruitmentPage
        user={user}
        onLogout={handleLogout}
      />
    );
  }

  // Login page
  return (
    <div className="admin-app">

      {/* Header */}
      <header className="admin-header">

        <div className="header-left">
          <img
  src={`${process.env.PUBLIC_URL}/images/digitalnic_logo_website.png`}
  alt="Digital NIC"
  className="digital-nic-header-logo"
/>
        </div>

        <div className="header-right">

          <img
  src={`${process.env.PUBLIC_URL}/images/niclogopatch.jpg`}
  alt="National Informatics Centre"
  className="nic-header-logo"
/>

          <div className="header-divider"></div>

          <img
            src={`${process.env.PUBLIC_URL}/images/Digital-India-logo.png`}
            alt="Digital India - Power to Empower"
            className="digital-india-header-logo"
          />

        </div>
      </header>

      {/* Main Content */}
      <main className="login-main">

        <div className="login-heading">
          <h1>Recruitment Administration Portal</h1>
          <p>National Informatics Centre</p>
        </div>

        {/* Login Card */}
        <section className="login-card">

          <div className="login-card-heading">

            <div className="login-icon">
              <img
  src={`${process.env.PUBLIC_URL}/images/logo-icon.png`}
  alt="Digital NIC"
/>
            </div>

            <h2>Administrator Login</h2>

            <p>
              Sign in to manage recruitment notifications
            </p>

          </div>

          <form onSubmit={handleSubmit}>

            <div className="form-group">

              <label htmlFor="loginId">
                Login ID
              </label>

              <input
                id="loginId"
                type="text"
                placeholder="Enter your Employee Code"
                value={loginId}
                onChange={(e) => setLoginId(e.target.value)}
                autoComplete="username"
                inputMode="numeric"
              />

            </div>

            <div className="form-group">

              <label htmlFor="password">
                Password
              </label>

              <div className="password-wrapper">

                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={
                    showPassword ? "Hide password" : "Show password"
                  }
                >
                  {showPassword ? "Hide" : "Show"}
                </button>

              </div>

            </div>

            {error && (
              <div className="login-error" role="alert">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="login-button"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Signing in..." : "Login"}
            </button>

          </form>

          <div className="login-security-note">
            <span>🔒</span>
            Authorized users only
          </div>

        </section>

      </main>

      {/* Footer */}
      <footer className="admin-footer">

        <div className="footer-left">
          <strong>Office Automation Division</strong>
          <span>National Informatics Centre</span>
        </div>

        <p>
          © {new Date().getFullYear()} National Informatics Centre.
          All Rights Reserved.
        </p>

      </footer>

    </div>
  );
}

export default App;
