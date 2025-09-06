import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-scroll';
import { FaStore, FaLeaf, FaChartLine, FaBug, FaRobot } from 'react-icons/fa';
import { IoMdDoneAll } from "react-icons/io";
import { useNavigate } from 'react-router-dom';
const Feature = ({ icon, title, description, index }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 50 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.2 }}
      className="flex flex-col items-center p-6 bg-white rounded-lg shadow-lg hover:shadow-xl transition-shadow duration-300"
    >
      <motion.div
        whileHover={{ scale: 1.1 }}
        className="text-4xl text-green-600 mb-4"
      >
        {icon}
      </motion.div>
      <h3 className="text-xl font-semibold mb-2">{title}</h3>
      <p className="text-gray-600 text-center">{description}</p>
    </motion.div>
  );
};

const LandingPage = () => {
    const navigate = useNavigate()
    const handleClick = ()=> {
        navigate('/login')
    }
  return (
    <div className="font-sans bg-gray-100 min-h-screen">
      <nav className="bg-white shadow-md p-4 fixed w-full z-10">
        <div className="container mx-auto flex justify-between items-center">
          <motion.h1
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="text-2xl font-bold text-green-600"
          >
            AgriConnect AI
          </motion.h1>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleClick}
            className="bg-green-600 text-white px-6 py-2 rounded-full font-semibold hover:bg-green-700 transition-colors duration-300"
          >
            Get Started
          </motion.button>
        </div>
      </nav>

      <header className="pt-32 pb-20 text-center bg-gradient-to-b from-green-400 to-green-600 text-white">
        <motion.h1
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-5xl font-bold mb-4"
        >
          Welcome to AgriConnect AI
        </motion.h1>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="text-xl mb-8"
        >
          Empowering farmers with AI-driven solutions
        </motion.p>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="bg-white text-green-600 px-8 py-3 rounded-full font-semibold text-lg hover:bg-gray-100 transition-colors duration-300"
        >
          Learn More
        </motion.button>
      </header>

      <main className="container mx-auto py-20">
        <h2 className="text-3xl font-bold text-center mb-12">Our Features</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <Feature
            icon={<FaStore />}
            title="Direct Market Access"
            description="Connect directly with consumers and retailers, eliminating middlemen and improving profitability."
            index={0}
          />
          <Feature
            icon={<FaLeaf />}
            title="AI-Powered Sustainability"
            description="Get real-time suggestions for crop rotation, water management, and eco-friendly practices."
            index={1}
          />
          <Feature
            icon={<FaChartLine />}
            title="Market Price Prediction"
            description="AI-driven tools to forecast market prices and demand, helping you time your sales for optimal profits."
            index={2}
          />
          <Feature
            icon={<FaBug />}
            title="Crop Disease Detection"
            description="Image recognition system to identify crop diseases and provide immediate remedies."
            index={3}
          />
          <Feature
            icon={<FaRobot />}
            title="Multilingual AI Assiatant"
            description="Get guidance in multiple languages for managing crop health, market access, and sustainability practices."
            index={4}
          />
           <Feature
            icon={<IoMdDoneAll />}
            title="A to Z  Solution"
            description="Get guidance from Crop recommendations to Crop selling using advanced Machine Algorithms."
            index={4}
          />
        </div>
      </main>

      <footer className="bg-green-800 text-white py-8">
        <div className="container mx-auto text-center">
          <p>&copy; 2024 AgriConnect AI. All rights reserved.</p>
        </div>
      </footer>

      <Link
        to="top"
        smooth={true}
        duration={500}
        className="fixed bottom-8 right-8 bg-green-600 text-white p-3 rounded-full shadow-lg hover:bg-green-700 transition-colors duration-300"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-6 w-6"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M5 10l7-7m0 0l7 7m-7-7v18"
          />
        </svg>
      </Link>
    </div>
  );
};

export default LandingPage;