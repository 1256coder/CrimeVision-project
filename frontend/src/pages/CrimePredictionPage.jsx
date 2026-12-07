import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, Shield, AlertTriangle, Clock, TrendingUp, Brain, 
  RefreshCw, Filter, MapPin, BarChart2, Lightbulb, AlertCircle, 
  Info, ExternalLink, Zap, History
} from 'lucide-react';
import Navbar from '../components/Navbar';
import { fetchCachedPredictions, fetchFreshPredictions } from '../services/predictionService';

const CrimePredictionPage = () => {
  const navigate = useNavigate();
  const [predictionData, setPredictionData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isFetchingFresh, setIsFetchingFresh] = useState(false);
  const [error, setError] = useState(null);
  const [timeframe, setTimeframe] = useState('90');
  const [areaLimit, setAreaLimit] = useState('5');
  const [cacheInfo, setCacheInfo] = useState({
    fromCache: false,
    timestamp: null
  });

  // Fetch predictions - default to cached data
  const fetchPredictions = async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const result = await fetchCachedPredictions(timeframe, areaLimit);
      console.log('Cached API Response:', result); // Debug the entire cached response
      
      // Extract timestamp with better fallback handling
      let timestamp = null;
      if (result.timestamp) {
        timestamp = result.timestamp;
        console.log('Using cached response timestamp:', timestamp);
      } else {
        timestamp = new Date().toISOString();
        console.log('Using fallback timestamp for cached data:', timestamp);
      }
      
      setPredictionData(result.data);
      setCacheInfo({
        fromCache: result.fromCache,
        timestamp: timestamp
      });
    } catch (err) {
      console.error('Error fetching prediction data:', err);
      setError('Failed to load prediction data. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // Force fetch fresh predictions
  const fetchFreshData = async () => {
    setIsFetchingFresh(true);
    setError(null);
    
    try {
      const result = await fetchFreshPredictions(timeframe, areaLimit);
      console.log('API Response:', result); // Debug the entire response
      
      // Use timestamp directly from the API response object
      let timestamp = result.timestamp;
      console.log('Using API response timestamp:', timestamp);
      
      setPredictionData(result.data);
      setCacheInfo({
        fromCache: false,
        timestamp: timestamp
      });
    } catch (err) {
      console.error('Error fetching fresh prediction data:', err);
      setError('Failed to load fresh prediction data. Please try again.');
    } finally {
      setIsFetchingFresh(false);
    }
  };

  useEffect(() => {
    fetchPredictions();
  }, []);

  const handleBackToDashboard = () => {
    navigate('/law-enforcement-dashboard');
  };

  // Handle filter changes
  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    if (name === 'timeframe') setTimeframe(value);
    if (name === 'areaLimit') setAreaLimit(value);
  };

  const applyFilters = () => {
    fetchPredictions();
  };

  // Helper function to format the cache timestamp with better error handling
  const formatCacheTime = (timestamp) => {
    if (!timestamp) return 'unknown time';
    try {
      const date = new Date(timestamp);
      // Check if date is valid
      if (isNaN(date.getTime())) {
        console.error('Invalid date format:', timestamp);
        return 'invalid date';
      }
      return date.toLocaleString();
    } catch (error) {
      console.error('Error formatting date:', error);
      return 'error formatting date';
    }
  };

  // Helper function to render risk level badge
  const renderRiskBadge = (score) => {
    // Color classes for dark and light mode
    let color = '';
    let text = '';
    let lightColor = '';
    let lightText = '';

    if (score >= 8) {
      color = 'bg-red-900/30 text-red-400 border-red-800';
      text = 'High';
      lightColor = 'bg-blue-200 text-blue-700 border-blue-400';
      lightText = 'High';
    } else if (score >= 5) {
      color = 'bg-yellow-900/30 text-yellow-400 border-yellow-800';
      text = 'Medium';
      lightColor = 'bg-yellow-100 text-yellow-700 border-yellow-400';
      lightText = 'Medium';
    } else {
      color = 'bg-green-900/30 text-green-400 border-green-800';
      text = 'Low';
      lightColor = 'bg-green-100 text-green-700 border-green-400';
      lightText = 'Low';
    }

    return (
      <span
        className={`
          text-xs px-2 py-0.5 rounded border inline-flex items-center
          ${color}
          light-mode:${lightColor}
        `}
        style={{
          color: undefined,
        }}
      >
        <AlertCircle className="h-3 w-3 mr-1 light-mode:text-blue-500" />
        <span className="light-mode:hidden">{text} ({score}/10)</span>
        <span className="hidden light-mode:inline">{lightText} ({score}/10)</span>
      </span>
    );
  };

  // Helper function to render confidence badge
  const renderConfidenceBadge = (score) => {
    let color = '';
    let lightColor = '';

    if (score >= 8) {
      color = 'bg-green-900/30 text-green-400 border-green-800';
      lightColor = 'bg-green-100 text-green-700 border-green-400';
    } else if (score >= 5) {
      color = 'bg-yellow-900/30 text-yellow-400 border-yellow-800';
      lightColor = 'bg-yellow-100 text-yellow-700 border-yellow-400';
    } else {
      color = 'bg-red-900/30 text-red-400 border-red-800';
      lightColor = 'bg-blue-200 text-blue-700 border-blue-400';
    }

    return (
      <span
        className={`
          text-xs px-2 py-0.5 rounded border inline-flex items-center
          ${color}
          light-mode:${lightColor}
        `}
      >
        <span className="light-mode:text-black">Confidence: {score}/10</span>
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-[#222831] text-gray-300 light-mode:bg-[#F8FAFC] light-mode:text-gray-900">
      <Navbar />
      <div className="pt-16 px-6 pb-6">
        <header className="flex items-center justify-between mb-6">
          <div className="flex items-center">
            <button 
              onClick={handleBackToDashboard}
              className="mr-4 hover:text-red-500 transition-colors light-mode:hover:text-blue-600"
            >
              <ArrowLeft className="h-6 w-6" />
            </button>
            <Brain className="h-6 w-6 text-red-600 mr-2 light-mode:text-blue-700" />
            <h1 className="text-2xl font-bold">AI Crime Prediction</h1>
          </div>
          
          <div className="flex space-x-3">
            <button 
              onClick={fetchFreshData}
              className="px-3 py-2 rounded-lg border transition-colors bg-red-900/30 border-red-800 text-gray-300 hover:bg-red-900/50 hover:text-white flex items-center 
              light-mode:bg-blue-200 light-mode:border-blue-400 light-mode:text-gray-900 light-mode:hover:bg-blue-300"
              disabled={isFetchingFresh}
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${isFetchingFresh ? 'animate-spin' : ''}`} />
              {isFetchingFresh ? 'Generating...' : 'Generate New Predictions'}
            </button>
          </div>
        </header>

        {/* Cache Information Banner */}
        {cacheInfo.fromCache && predictionData && (
          <div className="bg-blue-900/20 border border-blue-800/40 rounded-lg px-4 py-3 mb-4 flex items-center justify-between">
            <div className="flex items-center">
              <History className="h-4 w-4 text-blue-400 mr-2" />
              <span className="text-sm text-blue-300">
                Showing cached predictions from {formatCacheTime(cacheInfo.timestamp)}
              </span>
            </div>
            <button 
              onClick={fetchFreshData}
              className="text-xs bg-blue-800/30 hover:bg-blue-800/50 px-2 py-1 rounded flex items-center transition-colors"
              disabled={isFetchingFresh}
            >
              <RefreshCw className={`h-3 w-3 mr-1 ${isFetchingFresh ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>
        )}

        {/* Filters */}
        <div className="bg-[#393E46] border border-gray-800 p-4 rounded-lg shadow-lg mb-6 light-mode:bg-[#D9EAFD] light-mode:border-gray-300">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="mb-3 md:mb-0 font-medium text-gray-300 flex items-center light-mode:text-gray-800">
              <Filter className="h-4 w-4 mr-2 text-red-500 light-mode:text-blue-600" />
              <span>Prediction Configuration</span>
            </div>
            <div className="flex flex-wrap gap-3 items-center">
              <div className="flex items-center">
                <span className="text-sm mr-2 light-mode:text-gray-700">Timeframe (days):</span>
                <select
                  name="timeframe"
                  value={timeframe}
                  onChange={handleFilterChange}
                  className="bg-[#222831]/30 border border-gray-800 rounded-lg px-3 py-2 text-gray-300 text-sm light-mode:bg-[#BCCCDC]/30 light-mode:border-gray-300 light-mode:text-gray-800"
                >
                  <option value="30">30 days</option>
                  <option value="60">60 days</option>
                  <option value="90">90 days</option>
                  <option value="180">180 days</option>
                </select>
              </div>
              <div className="flex items-center">
                <span className="text-sm mr-2 light-mode:text-gray-700">Areas to analyze:</span>
                <select
                  name="areaLimit"
                  value={areaLimit}
                  onChange={handleFilterChange}
                  className="bg-[#222831]/30 border border-gray-800 rounded-lg px-3 py-2 text-gray-300 text-sm light-mode:bg-[#BCCCDC]/30 light-mode:border-gray-300 light-mode:text-gray-800"
                >
                  <option value="3">Top 3</option>
                  <option value="5">Top 5</option>
                  <option value="10">Top 10</option>
                  <option value="15">Top 15</option>
                </select>
              </div>
              <button
                onClick={applyFilters}
                className="px-4 py-2 bg-red-900/50 hover:bg-red-900 text-white rounded transition-colors"
                disabled={isLoading || isFetchingFresh}
              >
                Apply
              </button>
            </div>
          </div>
        </div>
        
        {isLoading ? (
          <div className="flex flex-col items-center justify-center h-96 space-y-4">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-600"></div>
            <div className="text-gray-400">Loading cached predictions...</div>
          </div>
        ) : isFetchingFresh ? (
          <div className="flex flex-col items-center justify-center h-96 space-y-4">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-600"></div>
            <div className="text-gray-400">AI is analyzing crime patterns...</div>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center h-96 text-center">
            <div className="bg-red-900/30 border border-red-800 text-red-300 px-6 py-4 rounded-lg mb-4 light-mode:bg-blue-200 light-mode:border-blue-400 light-mode:text-blue-700">
              <p className="mb-2 font-semibold">Error Loading Predictions</p>
              <p>{error}</p>
            </div>
            <button 
              onClick={fetchPredictions}
              className="px-4 py-2 bg-red-900/80 text-white rounded-lg hover:bg-red-900 transition-colors flex items-center mt-4"
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Try Again
            </button>
          </div>
        ) : (
          // ... Rest of the component with prediction display remains unchanged
          <>
            {/* AI Prediction Info Card */}
            {predictionData?.metadata && (
              <div className="relative border rounded-lg p-4 mb-6 shadow-lg
                dark-gradient border-gray-800
                light-mode:light-gradient light-mode:border-gray-300">
                <div className="grid grid-cols-1 md:grid-cols-1 gap-4">
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-4">
                    <div className="flex items-center mb-3 md:mb-0">
                      <Brain className="h-5 w-5 text-red-500 mr-2 light-mode:text-blue-600" />
                      <h2 className="text-lg font-medium text-white light-mode:text-gray-900">AI Crime Prediction System</h2>
                    </div>
                    <div className="text-sm text-gray-400 flex items-center light-mode:text-gray-700">
                      <Clock className="h-4 w-4 mr-1" />
                      Generated: {formatCacheTime(cacheInfo.timestamp)}
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                    <div className="bg-black/40 p-3 rounded-lg border border-gray-800 light-mode:bg-[#E2E8F0] light-mode:border-gray-300">
                      <div className="font-medium mb-1 text-gray-400 light-mode:text-gray-700">Analysis Timeframe</div>
                      <div className="text-white light-mode:text-gray-900">{predictionData.metadata.timeframe}</div>
                    </div>
                    <div className="bg-black/40 p-3 rounded-lg border border-gray-800 light-mode:bg-[#E2E8F0] light-mode:border-gray-300">
                      <div className="font-medium mb-1 text-gray-400 light-mode:text-gray-700">Areas Analyzed</div>
                      <div className="text-white light-mode:text-gray-900">{predictionData.metadata.data_points.areas_analyzed} areas</div>
                    </div>
                    <div className="bg-black/40 p-3 rounded-lg border border-gray-800 light-mode:bg-[#E2E8F0] light-mode:border-gray-300">
                      <div className="font-medium mb-1 text-gray-400 light-mode:text-gray-700">Crimes Analyzed</div>
                      <div className="text-white light-mode:text-gray-900">{predictionData.metadata.data_points.total_crimes_analyzed} incidents</div>
                    </div>
                  </div>
                </div>
              </div>
            )}
            
            {/* High Risk Areas */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div className="bg-[#393E46] border border-gray-800 rounded-lg p-4 shadow-lg light-mode:bg-[#D9EAFD] light-mode:border-gray-300">
                <h2 className="text-lg font-medium mb-4 text-gray-300 flex items-center light-mode:text-gray-900">
                  <MapPin className="h-5 w-5 mr-2 text-red-500 light-mode:text-blue-600" />
                  High Risk Areas
                </h2>
                
                {predictionData?.predictions?.high_risk_areas?.length > 0 ? (
                  <div className="space-y-4">
                    {predictionData.predictions.high_risk_areas.map((area, index) => (
                      <div 
                        key={index} 
                        className="bg-black/30 border border-gray-800 hover:border-red-800/50 p-3 rounded-lg transition-colors
                          light-mode:bg-[#BCCCDC]/30 light-mode:border-gray-300 light-mode:hover:border-blue-400"
                      >
                        <div className="flex justify-between items-start mb-2">
                          <h3 className="font-medium text-white light-mode:text-gray-900">{area.name}</h3>
                          {renderRiskBadge(area.risk_score)}
                        </div>
                        <div className="mb-2">
                          <span className="text-xs text-gray-400 light-mode:text-gray-700">Predominant Crime Types:</span>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {area.predominant_crime_types.map((type, i) => (
                              <span 
                                key={i} 
                                className="text-xs bg-red-900/20 text-white px-2 py-0.5 rounded light-mode:bg-blue-200 light-mode:text-blue-700"
                              >
                                {type}
                              </span>
                            ))}
                          </div>
                        </div>
                        <p className="text-sm text-gray-400 mt-2 light-mode:text-gray-700">{area.reasoning}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-gray-500 text-sm italic p-4 text-center light-mode:text-gray-500">
                    No high risk areas identified
                  </div>
                )}
              </div>
              
              {/* Predicted Crime Times */}
              <div className="bg-[#393E46] border border-gray-800 rounded-lg p-4 shadow-lg light-mode:bg-[#D9EAFD] light-mode:border-gray-300">
                <h2 className="text-lg font-medium mb-4 text-gray-300 flex items-center light-mode:text-gray-900">
                  <Clock className="h-5 w-5 mr-2 text-red-500 light-mode:text-blue-600" />
                  Predicted Crime Times
                </h2>
                
                {predictionData?.predictions?.crime_time_predictions?.length > 0 ? (
                  <div className="space-y-3">
                    {predictionData.predictions.crime_time_predictions.map((prediction, index) => (
                      <div 
                        key={index} 
                        className="bg-black/30 border border-gray-800 hover:border-red-800/50 p-3 rounded-lg transition-colors
                          light-mode:bg-[#BCCCDC]/30 light-mode:border-gray-300 light-mode:hover:border-blue-400"
                      >
                        <div className="flex justify-between mb-2">
                          <h3 className="font-medium text-white light-mode:text-gray-900">{prediction.time_period}</h3>
                          {renderConfidenceBadge(prediction.confidence)}
                        </div>
                        <div>
                          <span className="text-xs text-gray-400 light-mode:text-gray-700">Expected Crime Types:</span>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {prediction.crime_types.map((type, i) => (
                              <span 
                                key={i} 
                                className="text-xs bg-red-900/20 text-white px-2 py-0.5 rounded light-mode:bg-blue-200 light-mode:text-blue-700"
                              >
                                {type}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-gray-500 text-sm italic p-4 text-center light-mode:text-gray-500">
                    No crime time predictions available
                  </div>
                )}
              </div>
            </div>
            
            {/* Emerging Trends */}
            <div className="bg-[#393E46] border border-gray-800 rounded-lg p-4 shadow-lg mb-6 light-mode:bg-[#D9EAFD] light-mode:border-gray-300">
              <h2 className="text-lg font-medium mb-4 text-gray-300 flex items-center light-mode:text-gray-900">
                <TrendingUp className="h-5 w-5 mr-2 text-red-500 light-mode:text-blue-600" />
                Emerging Crime Trends
              </h2>
              
              {predictionData?.predictions?.emerging_trends?.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {predictionData.predictions.emerging_trends.map((trend, index) => (
                    <div 
                      key={index} 
                      className="bg-black/30 border border-gray-800 hover:border-red-800/50 p-3 rounded-lg transition-colors
                        light-mode:bg-[#BCCCDC]/30 light-mode:border-gray-300 light-mode:hover:border-blue-400"
                    >
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="font-medium text-white light-mode:text-gray-900">{trend.trend}</h3>
                        {renderConfidenceBadge(trend.confidence)}
                      </div>
                      <p className="text-sm text-gray-400 mt-2 light-mode:text-gray-700">{trend.reasoning}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-gray-500 text-sm italic p-4 text-center light-mode:text-gray-500">
                  No emerging trends detected
                </div>
              )}
            </div>
            
            {/* Insights & Correlations */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              {/* Pattern Analysis */}
              <div className="bg-[#393E46] border border-gray-800 rounded-lg p-4 shadow-lg light-mode:bg-[#D9EAFD] light-mode:border-gray-300">
                <h2 className="text-lg font-medium mb-4 text-gray-300 flex items-center light-mode:text-gray-900">
                  <BarChart2 className="h-5 w-5 mr-2 text-red-500 light-mode:text-blue-600" />
                  Pattern Analysis
                </h2>
                
                {predictionData?.insights?.pattern_analysis ? (
                  <div className="text-gray-400 text-sm leading-relaxed bg-black/30 p-4 rounded border border-gray-800 light-mode:text-gray-700 light-mode:bg-[#BCCCDC]/30 light-mode:border-gray-300">
                    {predictionData.insights.pattern_analysis}
                  </div>
                ) : (
                  <div className="text-gray-500 text-sm italic p-4 text-center light-mode:text-gray-500">
                    No pattern analysis available
                  </div>
                )}
              </div>
              
              {/* Correlations */}
              <div className="bg-[#393E46] border border-gray-800 rounded-lg p-4 shadow-lg light-mode:bg-[#D9EAFD] light-mode:border-gray-300">
                <h2 className="text-lg font-medium mb-4 text-gray-300 flex items-center light-mode:text-gray-900">
                  <Info className="h-5 w-5 mr-2 text-red-500 light-mode:text-blue-600" />
                  Crime Correlations
                </h2>
                
                {predictionData?.insights?.correlations?.length > 0 ? (
                  <div className="space-y-3">
                    {predictionData.insights.correlations.map((correlation, index) => (
                      <div 
                        key={index} 
                        className="bg-black/30 border border-gray-800 p-3 rounded-lg light-mode:bg-[#BCCCDC]/30 light-mode:border-gray-300"
                      >
                        <div className="flex justify-between mb-1">
                          <div className="font-medium text-gray-300 text-sm light-mode:text-gray-900">
                            {correlation.factor1} ↔ {correlation.factor2}
                          </div>
                          <div className="text-xs text-gray-400 light-mode:text-gray-700">
                            Strength: {correlation.strength}/10
                          </div>
                        </div>
                        <p className="text-xs text-gray-400 light-mode:text-gray-700">{correlation.explanation}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-gray-500 text-sm italic p-4 text-center light-mode:text-gray-500">
                    No correlations identified
                  </div>
                )}
              </div>
            </div>
            
            {/* Recommendations */}
            <div className="bg-[#393E46] border border-gray-800 rounded-lg p-4 shadow-lg mb-6 light-mode:bg-[#D9EAFD] light-mode:border-gray-300">
              <h2 className="text-lg font-medium mb-4 text-gray-300 flex items-center light-mode:text-gray-900">
                <Lightbulb className="h-5 w-5 mr-2 text-yellow-500" />
                AI Recommendations
              </h2>
              
              {predictionData?.insights?.recommendations?.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {predictionData.insights.recommendations.map((recommendation, index) => (
                    <div 
                      key={index} 
                      className="bg-yellow-900/10 border border-yellow-900/30 p-4 rounded-lg flex light-mode:bg-blue-100 light-mode:border-blue-200"
                    >
                      <div className="mr-3 mt-1">
                        <Zap className="h-4 w-4 text-yellow-500 light-mode:text-blue-500" />
                      </div>
                      <p className="text-sm text-gray-300 light-mode:text-gray-900">{recommendation}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-gray-500 text-sm italic p-4 text-center light-mode:text-gray-500">
                  No recommendations available
                </div>
              )}
            </div>
            
            {/* AI Model Disclaimer */}
            <div className="bg-[#393E46]/50 border border-gray-800 rounded-lg p-4 text-sm text-gray-400 flex items-start light-mode:bg-[#BCCCDC]/30 light-mode:border-gray-300 light-mode:text-gray-700">
              <AlertTriangle className="h-5 w-5 text-yellow-500 mr-2 flex-shrink-0 mt-0.5" />
              <div>
                <p className="mb-1"><strong>AI Prediction Disclaimer:</strong></p>
                <p>
                  The predictions shown are generated by an AI model and should be used as a supplementary tool for 
                  decision making. These predictions are based on historical data patterns and may not account for 
                  unexpected events or changes in social conditions. Law enforcement strategies should incorporate 
                  these insights alongside professional judgment and community-specific knowledge.
                </p>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default CrimePredictionPage;