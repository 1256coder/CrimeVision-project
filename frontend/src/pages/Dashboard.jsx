import React, { useContext } from "react";
import { ThemeContext } from '../context/ThemeContext';
import Navbar from "../components/Navbar";
import CardsGrid from "../components/CardsGrid";

const Dashboard = () => { 
  const { isDarkMode } = useContext(ThemeContext);

  return (
    <div className={`${isDarkMode ? 'bg-[#222831]' : 'bg-[#F8FAFC]'} min-h-screen w-full`}>
      <Navbar />
      {/* Two rows with 3 cards each layout */}
      <div className="pt-16 w-full px-4">
        <CardsGrid />
      </div>
    </div>
  );
}

export default Dashboard;