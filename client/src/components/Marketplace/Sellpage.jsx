import React, { useState, useEffect } from "react";
import axios from "axios";
import "./Sellpage.css";

export const SellPage = () => {
    const [formData, setFormData] = useState({
        harvestName: "",
        price: "",
        growDetails: "",
        contactInfo: "",
        state: "",
        district: "",
        image: null
    });

    const statesAndDistricts = {
        "Andhra Pradesh": ["Vishakhapatnam", "Vijayawada", "Guntur", "Tirupati", "Kakinada", "Nellore", "Anantapur", "Rajahmundry", "Eluru", "Ongole"],
        "Karnataka": ["Bengaluru", "Mysuru", "Mangalore", "Hubli", "Belgaum", "Gulbarga", "Davanagere", "Bellary", "Shimoga", "Tumkur"],
        "Kerala": ["Thiruvananthapuram", "Kochi", "Kozhikode", "Thrissur", "Palakkad", "Kollam", "Kottayam", "Alappuzha", "Pathanamthitta", "Kannur"],
        "Tamil Nadu": ["Chennai", "Coimbatore", "Madurai", "Tiruchirappalli", "Salem", "Tirunelveli", "Vellore", "Erode", "Thoothukudi", "Dindigul"],
        "Telangana": ["Hyderabad", "Warangal", "Nizamabad", "Khammam", "Karimnagar", "Ramagundam", "Mahbubnagar", "Nalgonda", "Adilabad", "Suryapet"]
    };

    const [harvests, setHarvests] = useState([]);
    const [activeTab, setActiveTab] = useState("sell");

    useEffect(() => {
        fetchHarvests();
    }, []);

    const fetchHarvests = async () => {
        try {
            const loggedInUserId = localStorage.getItem("userId"); // Get logged-in farmer's ID
            if (!loggedInUserId) {
                console.error("No logged-in user found.");
                return;
            }

            console.log("Logged-in User ID:", loggedInUserId);

            // Fetch the farmer’s details to get the phone number
            const farmerRes = await axios.get(`http://localhost:5000/api/farmer/${loggedInUserId}`);
            const farmerPhone = farmerRes.data.phone; // Assuming farmer object has a phone field

            if (!farmerPhone) {
                console.error("No phone number found for the logged-in user.");
                return;
            }

            console.log("Farmer Phone:", farmerPhone);

            // Fetch harvests and filter them by the farmer’s phone number
            const harvestRes = await axios.get("http://localhost:5000/api/harvest");
            const filteredHarvests = harvestRes.data.filter(item => item.contactInfo === farmerPhone);

            console.log("Filtered Harvests:", filteredHarvests);

            setHarvests(filteredHarvests);
        } catch (err) {
            console.error("Error fetching harvests:", err);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        if (name === "contactInfo" && !/^[0-9]{0,10}$/.test(value)) return;
        setFormData({ ...formData, [name]: value });
    };

    const handleFileChange = (e) => {
        setFormData({ ...formData, image: e.target.files[0] });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const data = new FormData();
            Object.entries(formData).forEach(([key, value]) => {
                data.append(key, value);
            });

            await axios.post("http://localhost:5000/api/harvest", data, {
                headers: { "Content-Type": "multipart/form-data" }
            });

            alert("Harvest listed successfully!");
            setFormData({
                harvestName: "",
                price: "",
                growDetails: "",
                contactInfo: "",
                state: "",
                district: "",
                image: null
            });
            document.querySelector("form").reset();
            fetchHarvests();
        } catch (err) {
            console.error(err);
            alert("Error listing harvest!");
        }
    };

    return (
        <div className="container">
            <header className="header">Sell Your Harvest</header>
            <nav className="nav-buttons">
                <button onClick={() => setActiveTab("sell")} className={activeTab === "sell" ? "active" : ""}>Sell</button>
                <button onClick={() => setActiveTab("listings")} className={activeTab === "listings" ? "active" : ""}>Listings</button>
            </nav>
            <main>
                {activeTab === "sell" ? (
                    <section className="sell-page">
                        <h2>Enter Harvest Details</h2>
                        <form onSubmit={handleSubmit}>
                            <input type="text" name="harvestName" placeholder="Harvest Name" onChange={handleChange} required />
                            <input type="number" name="price" placeholder="Price (₹ per kg)" onChange={handleChange} required />
                            <textarea name="growDetails" placeholder="Growth Details" onChange={handleChange} required></textarea>
                            <input type="text" name="contactInfo" placeholder="Contact" onChange={handleChange} value={formData.contactInfo} required />
                            <select name="state" onChange={handleChange} required>
                                <option value="">Select State</option>
                                {Object.keys(statesAndDistricts).map((state) => (
                                    <option key={state} value={state}>{state}</option>
                                ))}
                            </select>
                            <select name="district" onChange={handleChange} required>
                                <option value="">Select District</option>
                                {(statesAndDistricts[formData.state] || []).map((district) => (
                                    <option key={district} value={district}>{district}</option>
                                ))}
                            </select>
                            <input type="file" accept="image/*" onChange={handleFileChange} required />
                            <button type="submit">Sell Now</button>
                        </form>
                    </section>
                ) : (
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
                )}
            </main>
        </div>
    );
};

export default SellPage;
