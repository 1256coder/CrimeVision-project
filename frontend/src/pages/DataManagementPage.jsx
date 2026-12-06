/* eslint-disable no-unused-vars */
import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { ArrowLeft, Plus, Pencil, Trash2, Database, Eye, Search, Filter, Save, X, CheckCircle, AlertTriangle, Map } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import RecordForm from '../components/RecordForm';
import CrimeForm from '../components/CrimeForm';
import StationForm from '../components/StationForm';
import { ThemeContext } from '../context/ThemeContext';
import { API_BASE_URL_Deployed } from '../utils/apiConfig';


const API_BASE_URL = `${API_BASE_URL_Deployed}/api`;

const DataManagementPage = () => {
  const { isDarkMode } = useContext(ThemeContext);
  const [selectedTable, setSelectedTable] = useState('crimes');
  const [data, setData] = useState([]);
  const [columns, setColumns] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [currentRecord, setCurrentRecord] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [editingRow, setEditingRow] = useState(null);
  const [editFormData, setEditFormData] = useState({});
  const [updateStatus, setUpdateStatus] = useState({ success: false, message: '' });
  const [showCrimeForm, setShowCrimeForm] = useState(false);
  const [showStationForm, setShowStationForm] = useState(false);
  const [currentStation, setCurrentStation] = useState(null);

  const navigate = useNavigate();

  useEffect(() => {
    if (selectedTable) {
      fetchData(selectedTable);
    }
  }, [selectedTable]);

  const fetchData = async (table) => {
    setIsLoading(true);
    try {
      const response = await axios.get(`${API_BASE_URL}/${table}`);
      
      // Handle specific formatting for stations data
      if (table === 'stations') {
        // No need to flatten data as latitude and longitude are now direct properties
        setData(response.data);
        
        if (response.data.length > 0) {
          setColumns(
            Object.keys(response.data[0]).map((key) => ({
              key: key,
              name: key.charAt(0).toUpperCase() + key.slice(1).replace('_', ' '),
            }))
          );
        }
      } else {
        setData(response.data);
        
        if (response.data.length > 0) {
          setColumns(
            Object.keys(response.data[0]).map((key) => ({
              key: key,
              name: key.charAt(0).toUpperCase() + key.slice(1),
            }))
          );
        }
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleTableSelection = (table) => {
    setSelectedTable(table);
  };

  const handleAddRecord = () => {
    if (selectedTable === 'crimes') {
      setShowCrimeForm(true);
    } else if (selectedTable === 'stations') {
      setShowStationForm(true);
      setCurrentStation(null);
    } else {
      setShowAddModal(true);
    }
  };

  const handleEditRecord = (record) => {
    if (selectedTable === 'stations') {
      setCurrentStation(record);
      setShowStationForm(true);
    } else {
      setEditingRow(record.victim_id || record.criminal_id || record.id);
      setEditFormData({
        name: record.name || '',
        age: record.age || '',
        address: record.address || ''
      });
    }
  };

  const handleCancelEdit = () => {
    setEditingRow(null);
    setEditFormData({});
  };

  const handleEditFormChange = (e) => {
    const { name, value } = e.target;
    setEditFormData({
      ...editFormData,
      [name]: value
    });
  };

  const handleSaveEdit = async (id) => {
    try {
      if (!editFormData.name || editFormData.name.trim() === '') {
        setUpdateStatus({
          success: false,
          message: 'Name is required'
        });
        return;
      }

      const endpoint = `${API_BASE_URL}/${selectedTable}/${id}`;
      const response = await axios.put(endpoint, editFormData);

      const updatedData = data.map(item => {
        if ((item.victim_id === id) || (item.criminal_id === id) || (item.id === id)) {
          return { ...item, ...editFormData };
        }
        return item;
      });

      setData(updatedData);

      setUpdateStatus({
        success: true,
        message: `${selectedTable.slice(0, -1)} updated successfully`
      });

      setTimeout(() => {
        setEditingRow(null);
        setEditFormData({});
        setUpdateStatus({ success: false, message: '' });
      }, 2000);

    } catch (error) {
      console.error(`Error updating ${selectedTable.slice(0, -1)}:`, error);
      setUpdateStatus({
        success: false,
        message: error.response?.data?.error || `Failed to update ${selectedTable.slice(0, -1)}`
      });
    }
  };

  const handleDeleteRecord = async (id) => {
    if (!id) {
      console.error('No ID provided for deletion');
      return;
    }

    if (window.confirm('Are you sure you want to delete this record?')) {
      setIsLoading(true);

      try {
        // Determine the endpoint and ID field based on the selected table
        const endpoint = `${API_BASE_URL}/${selectedTable}/${id}`;
        
        // Call the delete API endpoint
        const response = await axios.delete(endpoint);
        
        // Update the state to remove the deleted record
        setData(prevData => prevData.filter(item => {
          // Check against the appropriate ID field
          if (selectedTable === 'victims') {
            return item.victim_id !== id;
          } else if (selectedTable === 'criminals') {
            return item.criminal_id !== id;
          } else if (selectedTable === 'stations') {
            return item.station_id !== id;
          }
          return item.id !== id;
        }));
        
        // Show success message
        setUpdateStatus({
          success: true,
          message: `${selectedTable.slice(0, -1)} deleted successfully`
        });
        
        // Clear status message after 2 seconds
        setTimeout(() => {
          setUpdateStatus({ success: false, message: '' });
        }, 2000);
        
      } catch (error) {
        console.error(`Error deleting ${selectedTable.slice(0, -1)}:`, error);
        
        // Show error message
        setUpdateStatus({
          success: false,
          message: error.response?.data?.error || `Failed to delete ${selectedTable.slice(0, -1)}`
        });
        
        // Clear error message after 3 seconds
        setTimeout(() => {
          setUpdateStatus({ success: false, message: '' });
        }, 3000);
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleBackToDashboard = () => {
    navigate('/law-enforcement-dashboard');
  };

  const handleAddFormSubmit = async (formData) => {
    try {
      const response = await axios.post(`${API_BASE_URL}/${selectedTable}`, formData);
      fetchData(selectedTable);
      return response.data;
    } catch (error) {
      console.error(`Error adding ${selectedTable}:`, error);
      throw error;
    }
  };

  const handleAddStation = async (formData) => {
    try {
      const response = await axios.post(`${API_BASE_URL}/stations`, formData);
      
      // Show success message
      setUpdateStatus({
        success: true,
        message: 'Station added successfully'
      });
      
      // Refresh the data
      fetchData('stations');
      
      // Clear status message after 2 seconds
      setTimeout(() => {
        setUpdateStatus({ success: false, message: '' });
      }, 2000);
      
      return response.data;
    } catch (error) {
      console.error('Error adding station:', error);
      setUpdateStatus({
        success: false,
        message: error.response?.data?.error || 'Failed to add station'
      });
      
      // Clear error message after 3 seconds
      setTimeout(() => {
        setUpdateStatus({ success: false, message: '' });
      }, 3000);
      
      throw error;
    }
  };

  const handleUpdateStation = async (formData) => {
    try {
      const response = await axios.put(`${API_BASE_URL}/stations/${currentStation.station_id}`, formData);
      
      // Show success message
      setUpdateStatus({
        success: true,
        message: 'Station updated successfully'
      });
      
      // Refresh the data
      fetchData('stations');
      
      // Clear status message after 2 seconds
      setTimeout(() => {
        setUpdateStatus({ success: false, message: '' });
      }, 2000);
      
      return response.data;
    } catch (error) {
      console.error('Error updating station:', error);
      setUpdateStatus({
        success: false,
        message: error.response?.data?.error || 'Failed to update station'
      });
      
      // Clear error message after 3 seconds
      setTimeout(() => {
        setUpdateStatus({ success: false, message: '' });
      }, 3000);
      
      throw error;
    }
  };

  const closeForm = () => {
    setShowAddModal(false);
    setShowEditModal(false);
    setCurrentRecord(null);
  };

  const getModalTitle = () => {
    const tableName = selectedTable.charAt(0).toUpperCase() + selectedTable.slice(1);
    return `Add New ${tableName.endsWith('s') ? tableName.slice(0, -1) : tableName}`;
  };

  const filteredData = data.filter(item => 
    Object.values(item).some(
      value => value && value.toString().toLowerCase().includes(searchTerm.toLowerCase())
    )
  );

  const handleAddCrime = async (formData) => {
    try {
      const response = await axios.post(`${API_BASE_URL}/crimes`, formData);
      
      // Show success message
      setUpdateStatus({
        success: true,
        message: 'Crime added successfully'
      });
      
      // Refresh the data
      fetchData('crimes');
      
      // Clear status message after 2 seconds
      setTimeout(() => {
        setUpdateStatus({ success: false, message: '' });
      }, 2000);
      
      return response.data;
    } catch (error) {
      console.error('Error adding crime:', error);
      setUpdateStatus({
        success: false,
        message: error.response?.data?.error || 'Failed to add crime'
      });
      
      // Clear error message after 3 seconds
      setTimeout(() => {
        setUpdateStatus({ success: false, message: '' });
      }, 3000);
      
      throw error;
    }
  };

  return (
    <div className={`min-h-screen ${isDarkMode ? 'bg-[#222831]' : 'bg-[#F8FAFC]'} ${isDarkMode ? 'text-gray-300' : 'text-gray-900'}`}>
      <Navbar />
      <div className="pt-20 px-2 sm:px-4 pb-6 w-full">
        <header className="flex items-center justify-between mb-6">
          <div className="flex items-center">
            <button 
              onClick={handleBackToDashboard}
              className="mr-4 hover:text-red-500 transition-colors"
            >
              <ArrowLeft className="h-6 w-6" />
            </button>
            <Database className="h-6 w-6 text-red-600 mr-2" />
            <h1 className="text-2xl font-bold">Data Management</h1>
          </div>
          
          <div className="flex space-x-3">
            <button 
              onClick={() => handleTableSelection('crimes')} 
              className={`px-3 py-2 rounded-lg border transition-colors ${
                selectedTable === 'crimes' 
                  ? isDarkMode ? 'bg-red-900/30 border-red-800 text-white' : 'bg-blue-500/30 border-blue-400 text-gray-800'
                  : isDarkMode ? 'bg-black border-gray-800 text-gray-400 hover:bg-gray-900 hover:text-gray-200' : 'bg-white border-gray-300 text-gray-600 hover:bg-gray-100'
              }`}
            >
              Crimes
            </button>
            <button 
              onClick={() => handleTableSelection('criminals')} 
              className={`px-3 py-2 rounded-lg border transition-colors ${
                selectedTable === 'criminals' 
                  ? isDarkMode ? 'bg-red-900/30 border-red-800 text-white' : 'bg-blue-500/30 border-blue-400 text-gray-800'
                  : isDarkMode ? 'bg-black border-gray-800 text-gray-400 hover:bg-gray-900 hover:text-gray-200' : 'bg-white border-gray-300 text-gray-600 hover:bg-gray-100'
              }`}
            >
              Criminals
            </button>
            <button 
              onClick={() => handleTableSelection('victims')} 
              className={`px-3 py-2 rounded-lg border transition-colors ${
                selectedTable === 'victims' 
                  ? isDarkMode ? 'bg-red-900/30 border-red-800 text-white' : 'bg-blue-500/30 border-blue-400 text-gray-800'
                  : isDarkMode ? 'bg-black border-gray-800 text-gray-400 hover:bg-gray-900 hover:text-gray-200' : 'bg-white border-gray-300 text-gray-600 hover:bg-gray-100'
              }`}
            >
              Victims
            </button>
            <button 
              onClick={() => handleTableSelection('stations')} 
              className={`px-3 py-2 rounded-lg border transition-colors flex items-center ${
                selectedTable === 'stations' 
                  ? isDarkMode ? 'bg-red-900/30 border-red-800 text-white' : 'bg-blue-500/30 border-blue-400 text-gray-800'
                  : isDarkMode ? 'bg-black border-gray-800 text-gray-400 hover:bg-gray-900 hover:text-gray-200' : 'bg-white border-gray-300 text-gray-600 hover:bg-gray-100'
              }`}
            >
              <Map className="h-4 w-4 mr-1" /> Stations
            </button>
          </div>
        </header>
        
        {updateStatus.message && (
          <div 
            className={`mb-4 px-4 py-3 rounded-md flex items-center ${
              updateStatus.success ? 
                (isDarkMode ? 'bg-green-900/30 border border-green-800 text-green-300' : 'bg-green-100 border border-green-300 text-green-700') : 
                (isDarkMode ? 'bg-red-900/30 border border-red-800 text-red-300' : 'bg-red-100 border border-red-300 text-red-700')
            }`}
          >
            {updateStatus.success ? (
              <CheckCircle className="h-5 w-5 mr-2" />
            ) : (
              <AlertTriangle className="h-5 w-5 mr-2" />
            )}
            <span>{updateStatus.message}</span>
          </div>
        )}
        
        {selectedTable && (
          <>
            <div className="flex justify-between items-center mb-4 w-full">
              <div className="flex items-center w-1/3 relative">
                <input
                  type="text"
                  placeholder={`Search ${selectedTable}...`}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className={`w-full pl-10 pr-4 py-2 ${
                    isDarkMode ? 'bg-black/30 border-gray-800 text-gray-300' : 'bg-white/90 border-gray-300 text-gray-700'
                  } border rounded-lg focus:outline-none ${
                    isDarkMode ? 'focus:border-red-900/50' : 'focus:border-blue-500/50'
                  }`}
                />
                <Search className="h-4 w-4 text-gray-500 absolute left-3" />
              </div>
              
              <div className="flex space-x-3">
                <button 
                  onClick={handleAddRecord}
                  className={`flex items-center space-x-2 ${
                    isDarkMode ? 
                      'bg-red-900/80 hover:bg-red-800 text-white' : 
                      'bg-blue-500 hover:bg-blue-600 text-white'
                  } px-3 py-2 rounded-lg transition-colors`}
                >
                  <Plus className="h-4 w-4" />
                  <span>Add {selectedTable === 'crimes' ? 'Crime' : selectedTable === 'stations' ? 'Station' : 'Record'}</span>
                </button>
                <button className={`flex items-center space-x-2 ${
                  isDarkMode ? 
                    'bg-black border border-gray-800 text-gray-300' : 
                    'bg-white border border-gray-300 text-gray-600'
                } px-3 py-2 rounded-lg ${
                  isDarkMode ? 'hover:bg-gray-900' : 'hover:bg-gray-100'
                } transition-colors`}>
                  <Filter className="h-4 w-4" />
                  <span>Filter</span>
                </button>
              </div>
            </div>
            
            <div className={`overflow-hidden border ${isDarkMode ? 'border-gray-800' : 'border-gray-300'} rounded-lg ${isDarkMode ? 'bg-gradient-to-br from-black to-gray-900' : 'bg-white'} w-full`}>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-800">
                  <thead className={isDarkMode ? 'bg-black/60' : 'bg-gray-100'}>
                    <tr>
                      {columns.map((column) => (
                        <th 
                          key={column.key} 
                          className={`px-6 py-3 text-left text-xs font-medium ${
                            isDarkMode ? 'text-red-400' : 'text-blue-600'
                          } uppercase tracking-wider`}
                        >
                          {column.name}
                        </th>
                      ))}
                      <th className={`px-6 py-3 text-right text-xs font-medium ${
                        isDarkMode ? 'text-red-400' : 'text-blue-600'
                      } uppercase tracking-wider`}>
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className={`divide-y ${isDarkMode ? 'divide-gray-800' : 'divide-gray-200'}`}>
                    {isLoading ? (
                      <tr>
                        <td 
                          colSpan={columns.length + 1}
                          className={`px-6 py-4 text-center text-sm ${
                            isDarkMode ? 'text-gray-400' : 'text-gray-500'
                          }`}
                        >
                          Loading...
                        </td>
                      </tr>
                    ) : filteredData.length === 0 ? (
                      <tr>
                        <td 
                          colSpan={columns.length + 1}
                          className={`px-6 py-4 text-center text-sm ${
                            isDarkMode ? 'text-gray-400' : 'text-gray-500'
                          }`}
                        >
                          No data available
                        </td>
                      </tr>
                    ) : (
                      filteredData.map((row, index) => {
                        const rowId = row.victim_id || row.criminal_id || row.id || row.station_id;
                        const isEditing = editingRow === rowId;
                        
                        return (
                          <tr 
                            key={index} 
                            className={`${
                              isEditing
                                ? isDarkMode ? 'bg-red-900/10 hover:bg-red-900/15' : 'bg-blue-50 hover:bg-blue-100' 
                                : index % 2 === 0 
                                  ? isDarkMode ? 'bg-black/30 hover:bg-red-900/10' : 'bg-white hover:bg-blue-50'
                                  : isDarkMode ? 'bg-black/60 hover:bg-red-900/10' : 'bg-gray-50 hover:bg-blue-50'
                            } transition-colors`}
                          >
                            {columns.map((column) => (
                              <td 
                                key={`${index}-${column.key}`}
                                className={`px-6 py-4 whitespace-nowrap text-sm ${
                                  isDarkMode ? 'text-gray-300' : 'text-gray-800'
                                }`}
                              >
                                {isEditing && !['victim_id', 'criminal_id', 'id', 'station_id', 'created_at', 'updated_at'].includes(column.key) ? (
                                  ['name', 'age', 'address'].includes(column.key) ? (
                                    <input
                                      type={column.key === 'age' ? 'number' : 'text'}
                                      name={column.key}
                                      value={editFormData[column.key] || ''}
                                      onChange={handleEditFormChange}
                                      className={`w-full ${
                                        isDarkMode ? 'bg-black/30 border-gray-800 text-gray-300' : 'bg-white border-gray-300 text-gray-700'
                                      } border rounded-lg px-3 py-1 focus:outline-none ${
                                        isDarkMode ? 'focus:border-red-900/50' : 'focus:border-blue-500/50'
                                      } transition-colors`}
                                      placeholder={`Enter ${column.name}`}
                                    />
                                  ) : (
                                    row[column.key]?.toString() || ''
                                  )
                                ) : (
                                  row[column.key]?.toString() || ''
                                )}
                              </td>
                            ))}
                            <td className={`px-6 py-4 whitespace-nowrap text-right text-sm ${
                              isDarkMode ? 'text-gray-300' : 'text-gray-800'
                            }`}>
                              <div className="flex justify-end space-x-2">
                                {isEditing ? (
                                  <>
                                    <button 
                                      onClick={() => handleSaveEdit(rowId)}
                                      className="p-1 hover:bg-green-900/30 rounded-full transition-colors"
                                      title="Save changes"
                                    >
                                      <Save className="h-4 w-4 text-green-500 hover:text-green-400" />
                                    </button>
                                    <button 
                                      onClick={handleCancelEdit}
                                      className="p-1 hover:bg-gray-800 rounded-full transition-colors"
                                      title="Cancel"
                                    >
                                      <X className="h-4 w-4 text-gray-400 hover:text-white" />
                                    </button>
                                  </>
                                ) : (
                                  <>
                                    <button 
                                      onClick={() => console.log('View details', row)}
                                      className="p-1 hover:bg-gray-800 rounded-full transition-colors"
                                      title="View details"
                                    >
                                      <Eye className="h-4 w-4 text-gray-400 hover:text-white" />
                                    </button>
                                    <button 
                                      onClick={() => handleEditRecord(row)}
                                      className="p-1 hover:bg-blue-900/30 rounded-full transition-colors"
                                      title="Edit record"
                                    >
                                      <Pencil className="h-4 w-4 text-gray-400 hover:text-blue-400" />
                                    </button>
                                    <button 
                                      onClick={() => handleDeleteRecord(rowId)}
                                      className="p-1 hover:bg-red-900/30 rounded-full transition-colors group"
                                      title="Delete record"
                                      disabled={isLoading}
                                    >
                                      <Trash2 className={`h-4 w-4 text-gray-400 group-hover:text-red-500 transition-colors ${isLoading ? 'opacity-50' : ''}`} />
                                    </button>
                                  </>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
              <div className={`${isDarkMode ? 'bg-black' : 'bg-gray-50'} py-3 px-4 border-t ${
                isDarkMode ? 'border-gray-800' : 'border-gray-200'
              } flex items-center justify-between`}>
                <div className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                  Showing <span className="font-medium">{filteredData.length}</span> records
                </div>
                <div className="flex space-x-1">
                  <button className={`px-2 py-1 border ${
                    isDarkMode ? 'border-gray-800 hover:bg-gray-900' : 'border-gray-300 hover:bg-gray-100'
                  } rounded text-xs`}>Previous</button>
                  <button className={`px-2 py-1 border ${
                    isDarkMode ? 'border-red-900/30 bg-red-900/20' : 'border-blue-500/30 bg-blue-500/20'
                  } rounded text-xs`}>1</button>
                  <button className={`px-2 py-1 border ${
                    isDarkMode ? 'border-gray-800 hover:bg-gray-900' : 'border-gray-300 hover:bg-gray-100'
                  } rounded text-xs`}>Next</button>
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      <RecordForm 
        isOpen={showAddModal} 
        onClose={closeForm} 
        onSubmit={handleAddFormSubmit}
        title={getModalTitle()}
        type={selectedTable}
      />

      <CrimeForm
        isOpen={showCrimeForm}
        onClose={() => setShowCrimeForm(false)}
        onSubmit={handleAddCrime}
      />

      <StationForm
        isOpen={showStationForm}
        onClose={() => setShowStationForm(false)}
        onSubmit={currentStation ? handleUpdateStation : handleAddStation}
        stationData={currentStation}
        title={currentStation ? 'Edit Police Station' : 'Add New Police Station'}
      />
    </div>
  );
};

export default DataManagementPage;