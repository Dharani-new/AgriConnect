import React, { useEffect, useState } from "react";
import { Route, Routes } from "react-router-dom";
import { setAuthToken } from "./hooks/globalAuth";
import RouteManagement from "./components/RouteManagement";
import Login from "./components/Login";
import SignUp from "./components/SignUp";
import './App.css';
import { LanguageProvider } from "./hooks/languageContext";
import LandingPage from "./components/LandingPage";

const API_BASE_URL = "http://127.0.0.1:8000"; // Ensure this matches the Flask server port

function App() {
  // State for token
  const [token, setToken] = useState(localStorage.getItem('token'));
  const isLogin = token
  // Function to update the token in both localStorage and state
  const handleTokenChange = (newToken) => {
    if (newToken) {
      localStorage.setItem('token', newToken);
    } else {
      localStorage.removeItem('token');
    }
    setToken(newToken);
  };

  // Monitor localStorage token changes and update the token state
  useEffect(() => {
    setAuthToken(token);  // Set auth token for API requests
  }, [token]);

  return (
    <LanguageProvider>
    <Routes>
      <Route path="/" element={<LandingPage/>} />
      <Route
        path="/signup"
        element={!isLogin ? <SignUp /> : <Login/>}
      />
      <Route
        path="/login"
        element={!isLogin ? <Login /> : <RouteManagement isLogin={isLogin}/>}
      />
      <Route path="/*" element={<RouteManagement isLogin={isLogin} />} />
    </Routes>
    </LanguageProvider>
  );
}

export default App;
