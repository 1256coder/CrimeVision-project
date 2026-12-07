/* eslint-disable no-unused-vars */
import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { ArrowLeft, Calendar, Map, Filter, Download, BarChart2, PieChart, TrendingUp, Calendar as CalendarIcon, RefreshCw, AlertCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { 
  BarChart, Bar, LineChart, Line, PieChart as RechartsPieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, 
  AreaChart, Area, ScatterChart, Scatter, ZAxis
} from 'recharts';
import { ThemeContext } from '../context/ThemeContext';
import { API_BASE_URL_Deployed } from '../utils/apiConfig';


const API_BASE_URL = `${API_BASE_URL_Deployed}/api`;

// Mock data generators for fallback when API endpoints fail
const generateMockAgeDistribution = () => {
  return [
    { age: 'Under 18', count: Math.floor(Math.random() * 40) },
    { age: '18-24', count: Math.floor(Math.random() * 80) + 40 },
    { age: '25-34', count: Math.floor(Math.random() * 70) + 50 },
    { age: '35-44', count: Math.floor(Math.random() * 60) + 30 },
    { age: '45-54', count: Math.floor(Math.random() * 40) + 20 },
    { age: '55+', count: Math.floor(Math.random() * 30) + 10 }
  ];
};

const AnalyticsPage = () => {
  const { isDarkMode } = useContext(ThemeContext);
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [dateRange, setDateRange] = useState({
    start: new Date(new Date().setMonth(new Date().getMonth() - 3)).toISOString().split('T')[0],
    end: new Date().toISOString().split('T')[0]
  });
  const [chartData, setChartData] = useState({
    crimesByType: [],
    crimesByArea: [],
    crimesTrend: [],
    crimeTimeDistribution: [],
    crimesVsArrests: [],
    victimAgeDistribution: [],
    criminalAgeDistribution: [],
    crimeAreaCorrelation: []
  });
  const [error, setError] = useState(null);
  const [endpointErrors, setEndpointErrors] = useState({});
  
  // Color schemes for charts
  const COLORS = ['#8884d8', '#83a6ed', '#8dd1e1', '#82ca9d', '#a4de6c', '#d0ed57', '#ffc658', '#ff8042', '#ff3f34', '#A569BD', '#5DADE2', '#48C9B0', '#58D68D', '#F4D03F', '#EB984E', '#EC7063'];
  useEffect(() => {
    fetchAnalyticsData();
  }, [dateRange]);

  const fetchAnalyticsData = async () => {
    setIsLoading(true);
    setError(null);
    setEndpointErrors({});
    
    // Helper function to safely fetch data from an endpoint
    const safelyFetchData = async (endpoint, params = {}) => {
      try {
        const response = await axios.get(`${API_BASE_URL}/${endpoint}`, { params });
        return { data: response.data, error: null };
      } catch (error) {
        console.error(`Error fetching ${endpoint}:`, error);
        setEndpointErrors(prev => ({ ...prev, [endpoint]: error.message }));
        return { data: [], error: error };
      }
    };

    try {
      // Fetch data for each chart in parallel
      const [
        crimesByTypeResult,
        crimesByAreaResult,
        crimesTrendResult,
        crimeTimeResult,
        crimesVsArrestsResult,
        victimAgeResult,
        criminalAgeResult,
        areaCorrelationResult
      ] = await Promise.all([
        safelyFetchData('analytics/crimes-by-type', dateRange),
        safelyFetchData('analytics/crimes-by-area', dateRange),
        safelyFetchData('analytics/crimes-trend', dateRange),
        safelyFetchData('analytics/crime-time-distribution'),
        safelyFetchData('analytics/crimes-vs-arrests', dateRange),
        safelyFetchData('analytics/victim-age-distribution'),
        safelyFetchData('analytics/criminal-age-distribution'),
        safelyFetchData('analytics/crime-area-correlation')
      ]);
      
      // Use mock data for endpoints that failed
      const victimAgeData = victimAgeResult.error ? generateMockAgeDistribution() : victimAgeResult.data;
      const criminalAgeData = criminalAgeResult.error ? generateMockAgeDistribution() : criminalAgeResult.data;
      
      // Organize all data
      setChartData({
        crimesByType: crimesByTypeResult.data,
        crimesByArea: crimesByAreaResult.data,
        crimesTrend: crimesTrendResult.data,
        crimeTimeDistribution: crimeTimeResult.data,
        crimesVsArrests: crimesVsArrestsResult.data,
        victimAgeDistribution: victimAgeData,
        criminalAgeDistribution: criminalAgeData,
        crimeAreaCorrelation: areaCorrelationResult.data
      });
      
      // If all endpoints failed, show a general error
      const allFailed = [
        crimesByTypeResult, crimesByAreaResult, crimesTrendResult, 
        crimeTimeResult, crimesVsArrestsResult, areaCorrelationResult
      ].every(result => result.error);
      
      if (allFailed) {
        setError("Failed to fetch analytics data. Please try again later.");
      }
    } catch (error) {
      console.error('Error fetching analytics data:', error);
      setError("Failed to fetch analytics data. Please try again later.");
    } finally {
      setIsLoading(false);
    }
  };
  
  // Helper function to handle date range changes
  const handleDateRangeChange = (e) => {
    const { name, value } = e.target;
    setDateRange(prev => ({
      ...prev,
      [name]: value
    }));
  };
  
  // Function to export analytics data
  const handleExportData = () => {
    const jsonString = `data:text/json;chatset=utf-8,${encodeURIComponent(
      JSON.stringify(chartData)
    )}`;
    const link = document.createElement('a');
    link.href = jsonString;
    link.download = `crime_analytics_${new Date().toISOString()}.json`;
    link.click();
  };
  
  // Helper for navigating back
  const handleBackToDashboard = () => {
    navigate('/law-enforcement-dashboard');
  };
  
  const crimes = ['Carjacking','Kidnapping','Extortion','Assault','Aggravated Assault','Burglary','Armed Robbery','Robbery','Theft','Vandalism','Drug Offenses','Cyber Crime','Home Burglary','Commercial Burglary','Domestic Violence','Fraud'];

  const renderLegend = (props) => {
    const { payload } = props;
    
    return (
      <ul className="flex flex-col gap-1">
        {payload.map((entry, index) => (
          <li key={`item-${index}`} className="flex items-center">
            <div 
              className="w-3 h-3 mr-2" 
              style={{ backgroundColor: entry.color }}
            ></div>
            <span className="text-xs text-gray-300">{crimes[entry.payload.name]}</span>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <div className={`min-h-screen ${isDarkMode ? 'bg-[#222831]' : 'bg-[#F8FAFC]'} ${isDarkMode ? 'text-gray-300' : 'text-gray-900'}`}>
      <Navbar />
      <div className="pt-20 px-6 pb-6">
        <header className="flex items-center justify-between mb-6">
          <div className="flex items-center">
            <button 
              onClick={handleBackToDashboard}
              className="mr-4 hover:text-red-500 transition-colors"
            >
              <ArrowLeft className="h-6 w-6" />
            </button>
            <BarChart2 className="h-6 w-6 text-red-600 mr-2" />
            <h1 className="text-2xl font-bold">Crime Analytics Dashboard</h1>
          </div>
          
          <div className="flex space-x-3">
            <button 
              onClick={handleExportData}
              className="px-3 py-2 rounded-lg border transition-colors bg-black border-gray-800 text-gray-400 hover:bg-gray-900 hover:text-gray-200 flex items-center"
              disabled={isLoading}
            >
              <Download className="h-4 w-4 mr-2" />
              Export Data
            </button>
            <button 
              onClick={fetchAnalyticsData}
              className="px-3 py-2 rounded-lg border transition-colors bg-black border-gray-800 text-gray-400 hover:bg-gray-900 hover:text-gray-200 flex items-center"
              disabled={isLoading}
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>
        </header>
        
        {/* Filters & Date Range */}
        <div className={`${isDarkMode ? 'bg-black' : 'bg-[#D9EAFD]'} border ${isDarkMode ? 'border-gray-800' : 'border-gray-300'} p-4 rounded-lg shadow-lg mb-6`}>
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="mb-3 md:mb-0 font-medium text-gray-300 flex items-center">
              <Filter className="h-4 w-4 mr-2 text-red-500" />
              <span>Filter Analytics</span>
            </div>
            <div className="flex flex-col md:flex-row gap-3 w-full md:w-auto">
              <div className="flex items-center">
                <span className="text-sm mr-2">From:</span>
                <input 
                  type="date" 
                  name="start"
                  value={dateRange.start}
                  onChange={handleDateRangeChange}
                  className="bg-black/30 border border-gray-800 rounded-lg px-3 py-2 text-gray-300 text-sm"
                />
              </div>
              <div className="flex items-center">
                <span className="text-sm mr-2">To:</span>
                <input 
                  type="date" 
                  name="end"
                  value={dateRange.end}
                  onChange={handleDateRangeChange}
                  className="bg-black/30 border border-gray-800 rounded-lg px-3 py-2 text-gray-300 text-sm"
                />
              </div>
            </div>
          </div>
        </div>
        
        {isLoading ? (
          <div className="flex items-center justify-center h-96">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-600"></div>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center h-96 text-center">
            <div className="bg-red-900/30 border border-red-800 text-red-300 px-6 py-4 rounded-lg mb-4">
              <p className="mb-2 font-semibold">Error Loading Analytics</p>
              <p>{error}</p>
            </div>
            <button 
              onClick={fetchAnalyticsData}
              className="px-4 py-2 bg-red-900/80 text-white rounded-lg hover:bg-red-900 transition-colors flex items-center mt-4"
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Try Again
            </button>
          </div>
        ) : (
          <>
            {/* Top Row - Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <div className="bg-black border border-gray-800 p-4 rounded-lg shadow-lg">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-gray-400 text-sm">Total Crimes</p>
                    <h3 className="text-2xl font-bold">
                      {chartData.crimesByType.reduce((sum, item) => sum + (item.value || 0), 0)}
                    </h3>
                  </div>
                  <div className="bg-red-900/20 p-2 rounded-lg">
                    <BarChart2 className="h-6 w-6 text-red-500" />
                  </div>
                </div>
                <div className="mt-2 text-xs text-green-500">
                  {/* Dynamic percentage could be calculated with historical data */}
                  +2.5% from previous period
                </div>
              </div>
              
              <div className="bg-black border border-gray-800 p-4 rounded-lg shadow-lg">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-gray-400 text-sm">Most Common Crime</p>
                    <h3 className="text-xl font-bold">
                      {chartData.crimesByType.length > 0 ? 
                        (chartData.crimesByType.reduce((max, item) => 
                          (max.value || 0) > (item.value || 0) ? max : item, { value: 0 }
                        ).name || 'N/A')
                      : 'N/A'}
                    </h3>
                  </div>
                  <div className="bg-blue-900/20 p-2 rounded-lg">
                    <PieChart className="h-6 w-6 text-blue-500" />
                  </div>
                </div>
                <div className="mt-2 text-xs text-gray-400">
                  Based on current period data
                </div>
              </div>
              
              <div className="bg-black border border-gray-800 p-4 rounded-lg shadow-lg">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-gray-400 text-sm">High Risk Time</p>
                    <h3 className="text-xl font-bold">
                      {chartData.crimeTimeDistribution.length > 0 ? 
                        (chartData.crimeTimeDistribution.reduce((max, item) => 
                          (max.crimes || 0) > (item.crimes || 0) ? max : item, { crimes: 0 }
                        ).hour || 'N/A')
                      : 'N/A'}
                    </h3>
                  </div>
                  <div className="bg-purple-900/20 p-2 rounded-lg">
                    <CalendarIcon className="h-6 w-6 text-purple-500" />
                  </div>
                </div>
                <div className="mt-2 text-xs text-gray-400">
                  Highest crime occurrence time
                </div>
              </div>
              
              <div className="bg-black border border-gray-800 p-4 rounded-lg shadow-lg">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-gray-400 text-sm">High Risk Area</p>
                    <h3 className="text-xl font-bold">
                      {chartData.crimesByArea.length > 0 ? 
                        (chartData.crimesByArea.reduce((max, item) => 
                          (max.crimes || 0) > (item.crimes || 0) ? max : item, { crimes: 0 }
                        ).name || 'N/A')
                      : 'N/A'}
                    </h3>
                  </div>
                  <div className="bg-green-900/20 p-2 rounded-lg">
                    <Map className="h-6 w-6 text-green-500" />
                  </div>
                </div>
                <div className="mt-2 text-xs text-red-500">
                  {/* Dynamic percentage could be calculated with historical data */}
                  5.1% increase in incidents
                </div>
              </div>
            </div>
            
            {/* Row 1 - Main Charts */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              {/* Crimes by Type - Pie Chart */}
              <div className="bg-black border border-gray-800 p-4 rounded-lg shadow-lg">
                <h2 className="text-lg font-medium mb-4 text-gray-300">Crime Distribution by Type</h2>
                {chartData.crimesByType.length === 0 ? (
                  <div className="h-80 flex items-center justify-center text-gray-500">
                    No data available for the selected period
                  </div>
                ) : (
                  <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <RechartsPieChart>
                        <Pie
                          data={chartData.crimesByType}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="value"
                          label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                        >
                          {chartData.crimesByType.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip 
                          formatter={(value) => [`${value} incidents`, 'Count']} 
                          contentStyle={{ backgroundColor: '#111', border: '1px solid #333', borderRadius: '0.25rem' }}
                        />
                        <Legend content= {renderLegend} layout="vertical" verticalAlign="middle" align="right" />
                      </RechartsPieChart>
                    </ResponsiveContainer>
                  </div>
                )}
                <div className="text-xs text-gray-500 mt-2 text-center">
                  Distribution of crime incidents by category
                </div>
              </div>
              
              {/* Crimes by Area - Bar Chart */}
              <div className="bg-black border border-gray-800 p-4 rounded-lg shadow-lg">
                <h2 className="text-lg font-medium mb-4 text-gray-300">Crime Count by Area</h2>
                {chartData.crimesByArea.length === 0 ? (
                  <div className="h-80 flex items-center justify-center text-gray-500">
                    No data available for the selected period
                  </div>
                ) : (
                  <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        width={500}
                        height={300}
                        data={chartData.crimesByArea}
                        margin={{
                          top: 5,
                          right: 30,
                          left: 20,
                          bottom: 5,
                        }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                        <XAxis dataKey="name" stroke="#aaa" />
                        <YAxis stroke="#aaa" />
                        <Tooltip contentStyle={{ backgroundColor: '#111', border: '1px solid #333', borderRadius: '0.25rem' }} />
                        <Legend />
                        <Bar dataKey="crimes" fill="#8884d8" name="Total Crimes" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
                <div className="text-xs text-gray-500 mt-2 text-center">
                  Comparison of crime incidents across different areas
                </div>
              </div>
            </div>
            
            {/* Row 2 - Trend Charts */}
            <div className="grid grid-cols-1 mb-6">
              {/* Crime Trend Over Time - Line Chart */}
              <div className="bg-black border border-gray-800 p-4 rounded-lg shadow-lg">
                <h2 className="text-lg font-medium mb-4 text-gray-300">Crime Trend Analysis</h2>
                {chartData.crimesTrend.length === 0 ? (
                  <div className="h-80 flex items-center justify-center text-gray-500">
                    No trend data available for the selected period
                  </div>
                ) : (
                  <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart
                        width={500}
                        height={300}
                        data={chartData.crimesTrend}
                        margin={{
                          top: 5,
                          right: 30,
                          left: 20,
                          bottom: 5,
                        }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                        <XAxis dataKey="name" stroke="#aaa" />
                        <YAxis stroke="#aaa" />
                        <Tooltip contentStyle={{ backgroundColor: '#111', border: '1px solid #333', borderRadius: '0.25rem' }} />
                        <Legend />
                        <Line type="monotone" dataKey="violent" stroke="#ff3f34" activeDot={{ r: 8 }} name="Violent Crime" />
                        <Line type="monotone" dataKey="property" stroke="#3498db" name="Property Crime" />
                        <Line type="monotone" dataKey="cyber" stroke="#2ecc71" name="Cyber Crime" />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                )}
                <div className="text-xs text-gray-500 mt-2 text-center">
                  Monthly crime trends over the selected date range, categorized by crime type
                </div>
              </div>
            </div>
            
            {/* Row 3 - Additional Charts */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              {/* Crime Time Distribution - Area Chart */}
              <div className="bg-black border border-gray-800 p-4 rounded-lg shadow-lg">
                <h2 className="text-lg font-medium mb-4 text-gray-300">Crime Time Distribution</h2>
                {chartData.crimeTimeDistribution.length === 0 ? (
                  <div className="h-72 flex items-center justify-center text-gray-500">
                    No time distribution data available
                  </div>
                ) : (
                  <div className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart
                        width={500}
                        height={400}
                        data={chartData.crimeTimeDistribution}
                        margin={{
                          top: 10,
                          right: 30,
                          left: 0,
                          bottom: 0,
                        }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                        <XAxis dataKey="hour" stroke="#aaa" />
                        <YAxis stroke="#aaa" />
                        <Tooltip contentStyle={{ backgroundColor: '#111', border: '1px solid #333', borderRadius: '0.25rem' }} />
                        <Area type="monotone" dataKey="crimes" stroke="#8884d8" fill="#8884d8" name="Crime Count" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                )}
                <div className="text-xs text-gray-500 mt-2 text-center">
                  Distribution of crime incidents across different times of day
                </div>
              </div>
              
              {/* Crimes vs Arrests - Bar Chart */}
              <div className="bg-black border border-gray-800 p-4 rounded-lg shadow-lg">
                <h2 className="text-lg font-medium mb-4 text-gray-300">Crimes vs. Arrests by Type</h2>
                {chartData.crimesVsArrests.length === 0 ? (
                  <div className="h-72 flex items-center justify-center text-gray-500">
                    No arrest comparison data available
                  </div>
                ) : (
                  <div className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        width={500}
                        height={300}
                        data={chartData.crimesVsArrests}
                        margin={{
                          top: 20,
                          right: 30,
                          left: 20,
                          bottom: 5,
                        }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                        <XAxis dataKey="name" stroke="#aaa" />
                        <YAxis stroke="#aaa" />
                        <Tooltip contentStyle={{ backgroundColor: '#111', border: '1px solid #333', borderRadius: '0.25rem' }} />
                        <Legend />
                        <Bar dataKey="crimes" fill="#82ca9d" name="Total Crimes" />
                        <Bar dataKey="arrests" fill="#8884d8" name="Arrests Made" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
                <div className="text-xs text-gray-500 mt-2 text-center">
                  Comparison between reported crimes and arrests made by crime type
                </div>
              </div>
            </div>
            
            {/* Row 4 - Demographics Charts */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              {/* Victim Age Distribution */}
              <div className="bg-black border border-gray-800 p-4 rounded-lg shadow-lg">
                <h2 className="text-lg font-medium mb-4 text-gray-300 flex justify-between items-center">
                  <span>Victim Age Distribution</span>
                  {endpointErrors['analytics/victim-age-distribution'] && (
                    <div className="flex items-center text-xs text-yellow-400 bg-yellow-900/20 px-2 py-1 rounded">
                      <AlertCircle className="h-3 w-3 mr-1" />
                      Using sample data
                    </div>
                  )}
                </h2>
                {chartData.victimAgeDistribution.length === 0 ? (
                  <div className="h-72 flex items-center justify-center text-gray-500">
                    No victim age data available
                  </div>
                ) : (
                  <div className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        width={500}
                        height={300}
                        data={chartData.victimAgeDistribution}
                        margin={{
                          top: 5,
                          right: 30,
                          left: 20,
                          bottom: 5,
                        }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                        <XAxis dataKey="age" stroke="#aaa" />
                        <YAxis stroke="#aaa" />
                        <Tooltip contentStyle={{ backgroundColor: '#111', border: '1px solid #333', borderRadius: '0.25rem' }} />
                        <Bar dataKey="count" fill="#8dd1e1" name="Number of Victims" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
                <div className="text-xs text-gray-500 mt-2 text-center">
                  Distribution of victims across different age groups
                </div>
              </div>
              
              {/* Criminal Age Distribution */}
              <div className="bg-black border border-gray-800 p-4 rounded-lg shadow-lg">
                <h2 className="text-lg font-medium mb-4 text-gray-300 flex justify-between items-center">
                  <span>Criminal Age Distribution</span>
                  {endpointErrors['analytics/criminal-age-distribution'] && (
                    <div className="flex items-center text-xs text-yellow-400 bg-yellow-900/20 px-2 py-1 rounded">
                      <AlertCircle className="h-3 w-3 mr-1" />
                      Using sample data
                    </div>
                  )}
                </h2>
                {chartData.criminalAgeDistribution.length === 0 ? (
                  <div className="h-72 flex items-center justify-center text-gray-500">
                    No criminal age data available
                  </div>
                ) : (
                  <div className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        width={500}
                        height={300}
                        data={chartData.criminalAgeDistribution}
                        margin={{
                          top: 5,
                          right: 30,
                          left: 20,
                          bottom: 5,
                        }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                        <XAxis dataKey="age" stroke="#aaa" />
                        <YAxis stroke="#aaa" />
                        <Tooltip contentStyle={{ backgroundColor: '#111', border: '1px solid #333', borderRadius: '0.25rem' }} />
                        <Bar dataKey="count" fill="#a4de6c" name="Number of Criminals" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
                <div className="text-xs text-gray-500 mt-2 text-center">
                  Distribution of criminals across different age groups
                </div>
              </div>
            </div>
            
            {/* Row 5 - Advanced Analysis */}
            <div className="grid grid-cols-1 mb-6">
              {/* Area Crime Correlation - Scatter Chart */}
              <div className="bg-black border border-gray-800 p-4 rounded-lg shadow-lg">
                <h2 className="text-lg font-medium mb-4 text-gray-300">Area Crime Correlation Analysis</h2>
                {chartData.crimeAreaCorrelation.length === 0 ? (
                  <div className="h-80 flex items-center justify-center text-gray-500">
                    No correlation data available
                  </div>
                ) : (
                  <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <ScatterChart
                        width={500}
                        height={400}
                        margin={{
                          top: 20,
                          right: 20,
                          bottom: 20,
                          left: 20,
                        }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                        <XAxis type="number" dataKey="population" name="Population" stroke="#aaa" label={{ value: 'Population', position: 'insideBottom', offset: -5, fill: '#aaa' }} />
                        <YAxis type="number" dataKey="crimeRate" name="Crime Rate" stroke="#aaa" label={{ value: 'Crime Rate', angle: -90, position: 'insideLeft', fill: '#aaa' }} />
                        <ZAxis type="number" dataKey="z" range={[50, 400]} />
                        <Tooltip cursor={{ strokeDasharray: '3 3' }} contentStyle={{ backgroundColor: '#111', border: '1px solid #333', borderRadius: '0.25rem' }} 
                          formatter={(value, name, props) => {
                            if (name === 'Crime Rate') return [`${value} per 100,000`, name];
                            if (name === 'Population') return [`${value.toLocaleString()}`, name];
                            return [value, name];
                          }}
                          labelFormatter={(label) => chartData.crimeAreaCorrelation.find(item => item.population === label)?.name || ''} 
                        />
                        <Legend />
                        <Scatter name="Areas" data={chartData.crimeAreaCorrelation} fill="#8884d8" />
                      </ScatterChart>
                    </ResponsiveContainer>
                  </div>
                )}
                <div className="text-xs text-gray-500 mt-2 text-center">
                  Correlation between area population, crime rate, and total incidents (bubble size)
                </div>
              </div>
            </div>
            
            {/* Key Insights Section */}
            <div className="bg-black border border-gray-800 p-4 rounded-lg shadow-lg mb-6">
              <h2 className="text-lg font-medium mb-4 text-gray-300 flex items-center">
                <TrendingUp className="h-5 w-5 mr-2 text-red-500" />
                Key Insights & Recommendations
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-md font-medium mb-2 text-gray-400">Crime Pattern Analysis</h3>
                  <ul className="list-disc list-inside space-y-2 text-sm text-gray-400">
                    <li>
                      <span className="text-gray-300">High-risk areas identified:</span> {chartData.crimesByArea[0]?.name || 'N/A'} shows highest crime rate requiring increased patrol
                    </li>
                    <li>
                      <span className="text-gray-300">Peak crime hours:</span> Most incidents occur around {
                        chartData.crimeTimeDistribution.length > 0 ? 
                          (chartData.crimeTimeDistribution.reduce((max, item) => 
                            (max.crimes || 0) > (item.crimes || 0) ? max : item, { crimes: 0 }
                          ).hour || 'N/A') 
                        : 'N/A'
                      }, suggesting a need for increased patrols
                    </li>
                    <li>
                      <span className="text-gray-300">Trending crime types:</span> {chartData.crimesByType[0]?.name || 'N/A'} has the highest occurrence rate in the current period
                    </li>
                  </ul>
                </div>
                
                <div>
                  <h3 className="text-md font-medium mb-2 text-gray-400">Recommended Actions</h3>
                  <ul className="list-disc list-inside space-y-2 text-sm text-gray-400">
                    <li>
                      <span className="text-gray-300">Resource allocation:</span> Increase patrol units in {chartData.crimesByArea[0]?.name || 'high-risk areas'} during peak crime hours
                    </li>
                    <li>
                      <span className="text-gray-300">Community engagement:</span> Target awareness programs for prevalent crime types in high-risk neighborhoods
                    </li>
                    <li>
                      <span className="text-gray-300">Investigation focus:</span> Review low arrest-to-crime ratio for {chartData.crimesVsArrests[0]?.name || 'common crime types'} cases
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default AnalyticsPage;