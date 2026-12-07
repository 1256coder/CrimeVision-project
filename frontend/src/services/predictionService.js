import axios from 'axios';
import { API_BASE_URL_Deployed } from '../utils/apiConfig';


const API_BASE_URL = `${API_BASE_URL_Deployed}/api`;

/**
 * Fetches cached predictions or generates new ones if cache is empty
 */
export const fetchCachedPredictions = async (timeframe = '90', areaLimit = '5') => {
  try {
    const response = await axios.get(`${API_BASE_URL}/ai/cached-predictions`, {
      params: { timeframe, areaLimit }
    });
    
    // Set a timestamp if one isn't provided by the API
    const timestamp = response.headers['x-cache-timestamp'] || 
                      response.data?.metadata?.generated_at || 
                      new Date().toISOString();
    
    return {
      data: response.data,
      fromCache: response.headers['x-from-cache'] === 'true',
      timestamp: timestamp
    };
  } catch (error) {
    console.error('Error fetching cached predictions:', error);
    throw error;
  }
};

/**
 * Forces a refresh of predictions by hitting the refresh-predictions endpoint
 */
export const fetchFreshPredictions = async (timeframe, areaLimit) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/ai/refresh-predictions`, {
      timeframe,
      areaLimit
    });
    
    // Always use the current timestamp for fresh predictions
    const timestamp = new Date().toISOString();
    
    return {
      data: response.data,
      timestamp: timestamp,
      fromCache: false
    };
  } catch (error) {
    console.error('Error fetching fresh predictions:', error);
    throw error;
  }
};
