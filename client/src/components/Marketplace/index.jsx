import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import farImage from "../../assets/farme.jpg";
import buyImage from "../../assets/buyer.webp";
import "./Marketplace.css"; // Import the CSS file for styling

export const Marketplace = () => {
  const navigate = useNavigate();

  return (
    <div className="marketplace-container">
      <h1>Welcome to Farmers Market</h1>
      <div className="market-options">
        <div className="option" onClick={() => navigate("/sell")}> 
          <img src={farImage} alt="Farmer" />
          <p>Farmer?</p>
          <button>→</button>
        </div>
        <div className="option" onClick={() => navigate("/buy")}> 
          <img src={buyImage} alt="Buyer" />
          <p>Buyer?</p>
          <button>→</button>
        </div>
      </div>
    </div>
  );
};

export default Marketplace;

