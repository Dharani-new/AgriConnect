import React, { useEffect, useState } from "react";
import "./BuyersPage.css"; // Import styles

const BuyersPage = () => {
  const [harvests, setHarvests] = useState([]);

  useEffect(() => {
    // Fetch crops from the database (replace with actual API)
    fetch("http://localhost:5000/api/harvest")
      .then((response) => {
        if (!response.ok) {
          throw new Error("Network response was not ok");
        }
        return response.json();
      })
      .then((data) => {
        console.log("Fetched crops:", data); // Log the fetched data
        setHarvests(data);
      })
      .catch((error) => console.error("Error fetching crops:", error));
  }, []);

  return (
    <section className="harvest-list">
      {harvests.length === 0 ? (
        <p>No harvests listed yet.</p>
      ) : (
        harvests.map((item, index) => (
          <article className="harvest-card" key={index}>
            <img
              src={item.imageUrl?.startsWith("http") ? item.imageUrl : `http://localhost:5000${item.imageUrl || "/default-image.jpg"}`}
              alt={item.harvestName || "Harvest"}
            />
            <div className="harvest-info">
              <h4>{item.harvestName}</h4>
              <p>₹{item.price} per kg</p>
              <p>{item.growDetails}</p>
              <span className="contact-info">📞 {item.contactInfo}</span>
            </div>
          </article>
        ))
      )}
    </section>
  );
};

export default BuyersPage;
