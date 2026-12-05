import React from 'react';
import {
  Shield,
  BarChart2,
  MapPin,
  Users,
  AlertCircle,
  Settings,
  Database,
  Brain
} from 'lucide-react';
import { Link } from 'react-router-dom';

const Sidebar = () => {
  return (
    <aside className="w-64 bg-slate-900 p-6 space-y-6 h-screen text-white"> {/* Ensure text-white is applied here */}
      <div className="flex items-center space-x-2">
        <Shield className="h-8 w-8 text-blue-400" />
        <span className="text-lg font-bold">CrimeVision</span>
      </div>
      <nav className="space-y-4">
        <a href="#crime-analytics" className="flex items-center space-x-2 hover:text-blue-400 transition">
          <BarChart2 className="h-5 w-5" />
          <span>Crime Analytics</span>
        </a>

        <Link to="/hotspot-prediction" className="flex items-center space-x-2 hover:text-blue-400 transition">
          <MapPin className="h-5 w-5" />
          <span>Hotspot Prediction</span>
        </Link>
        
        <Link to="/crime-prediction" className="flex items-center space-x-2 hover:text-blue-400 transition">
          <Brain className="h-5 w-5" />
          <span>AI Predictions</span>
        </Link>

        <a href="#resource-allocation" className="flex items-center space-x-2 hover:text-blue-400 transition">
          <Users className="h-5 w-5" />
          <span>Resource Allocation</span>
        </a>

        <Link to="/community-reports" className="flex items-center space-x-2 hover:text-blue-400 transition">
          <AlertCircle className="h-5 w-5" />
          <span>Community Reports</span>
        </Link>

        <a href="#admin-tools" className="flex items-center space-x-2 hover:text-blue-400 transition">
          <Settings className="h-5 w-5" />
          <span>Admin Tools</span>
        </a>
        {/* New navigation link for Data Management */}
        <Link to="/data-management" className="flex items-center space-x-2 hover:text-blue-400 transition">
          <Database className="h-5 w-5" />
          <span>Data Management</span>
        </Link>
      </nav>
    </aside>
  );
}

export default Sidebar;