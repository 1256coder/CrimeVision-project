import React, { useState, useEffect, useContext, useRef } from 'react';
import axios from 'axios';
import supabase from '../utils/SupabaseClient';
import { ArrowLeft, Send, ThumbsUp, MessageSquare, AlertTriangle, User, Image, X, Tag, Reply, Loader, MapPin } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { ThemeContext } from '../context/ThemeContext';
import { API_BASE_URL_Deployed } from '../utils/apiConfig';


const API_BASE_URL = `${API_BASE_URL_Deployed}/api`;

const CommunityReportsPage = () => {
  const { isDarkMode } = useContext(ThemeContext);
  const [reports, setReports] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [userId, setUserId] = useState(null);
  const [selectedImages, setSelectedImages] = useState([]);
  const [previewImages, setPreviewImages] = useState([]);
  const [currentTag, setCurrentTag] = useState('');
  const [tags, setTags] = useState([]);
  const [activeReportId, setActiveReportId] = useState(null);
  const [replyContent, setReplyContent] = useState('');
  const [comments, setComments] = useState({});
  const [loadingComments, setLoadingComments] = useState(false);
  const [replyToComment, setReplyToComment] = useState(null);
  const [replyToCommentContent, setReplyToCommentContent] = useState('');
  const [commentCounts, setCommentCounts] = useState({});
  const fileInputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const checkUserSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session && session.user) {
        setUserId(session.user.id);
      } else {
        console.error('No user logged in');
      }
    };

    checkUserSession();
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/community-reports`);
      setReports(response.data);
      
      // Fetch comment counts for all reports
      response.data.forEach(report => {
        fetchCommentCount(report._id);
      });
    } catch (error) {
      console.error('Error fetching reports:', error);
    }
  };

  // Add a new function to fetch comment count
  const fetchCommentCount = async (reportId) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/community-reports/${reportId}/comment-count`);
      setCommentCounts(prev => ({
        ...prev,
        [reportId]: response.data.comment_count
      }));
    } catch (error) {
      console.error(`Error fetching comment count for report ${reportId}:`, error);
    }
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    setSelectedImages([...selectedImages, ...files]);

    // Create preview URLs
    const newPreviewImages = files.map(file => URL.createObjectURL(file));
    setPreviewImages([...previewImages, ...newPreviewImages]);
  };

  const removeImage = (index) => {
    // Remove from selected files
    const newSelectedImages = [...selectedImages];
    newSelectedImages.splice(index, 1);
    setSelectedImages(newSelectedImages);
    
    // Revoke URL to prevent memory leaks and remove from previews
    URL.revokeObjectURL(previewImages[index]);
    const newPreviewImages = [...previewImages];
    newPreviewImages.splice(index, 1);
    setPreviewImages(newPreviewImages);
  };

  const handleAddTag = () => {
    if (currentTag.trim() && !tags.includes(currentTag.trim())) {
      setTags([...tags, currentTag.trim()]);
      setCurrentTag('');
    }
  };

  const handleRemoveTag = (tagToRemove) => {
    setTags(tags.filter(tag => tag !== tagToRemove));
  };

  const handleTagKeyPress = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      handleAddTag();
    }
  };

  const uploadImages = async () => {
    if (selectedImages.length === 0) return [];
    
    // In a real application, you would upload to a storage service
    // Here we'll just convert to base64 strings as a placeholder
    const imagePromises = selectedImages.map(file => {
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          resolve(reader.result);
        };
        reader.readAsDataURL(file);
      });
    });
    
    return await Promise.all(imagePromises);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!userId) {
      console.error('User ID required');
      return;
    }

    try {
      // Upload images first
      const imageUrls = await uploadImages();
      
      await axios.post(`${API_BASE_URL}/community-reports`, {
        title,
        description,
        user_id: isAnonymous ? `anonymous-${Date.now()}` : userId,
        images: imageUrls,
        tags,
        location: {} // Provide location data if available
      });
      
      // Reset form
      setTitle('');
      setDescription('');
      setTags([]);
      setSelectedImages([]);
      setPreviewImages([]);
      fetchReports(); // Refresh reports
    } catch (error) {
      console.error('Error adding report:', error);
    }
  };

  // Fetch comments for a specific report
  const fetchComments = async (reportId) => {
    try {
      setLoadingComments(true);
      const response = await axios.get(`${API_BASE_URL}/community-reports/${reportId}/comments`);
      
      // Organize comments into threads
      const rootComments = response.data.filter(comment => !comment.parent_comment_id);
      const replies = response.data.filter(comment => comment.parent_comment_id);
      
      // Organize replies by parent comment
      const commentThreads = rootComments.map(rootComment => {
        const commentReplies = replies.filter(reply => 
          reply.parent_comment_id && reply.parent_comment_id.toString() === rootComment._id.toString()
        );
        
        // Auto-expand comments that have replies
        if (commentReplies.length > 0) {
          setReplyToComment(prevState => 
            commentReplies.length > 0 ? rootComment._id : prevState
          );
        }
        
        return { ...rootComment, replies: commentReplies };
      });
      
      setComments({...comments, [reportId]: commentThreads});
      setLoadingComments(false);
    } catch (error) {
      console.error('Error fetching comments:', error);
      setLoadingComments(false);
    }
  };

  const handleAddComment = async (reportId) => {
    if (!replyContent.trim() || !userId) return;

    try {
      await axios.post(`${API_BASE_URL}/community-reports/${reportId}/comments`, {
        user_id: userId,
        comment: replyContent
      });
      
      setReplyContent('');
      fetchComments(reportId); // Refresh comments
      fetchCommentCount(reportId); // Update comment count
    } catch (error) {
      console.error('Error adding comment:', error);
    }
  };

  const handleAddReply = async (reportId, commentId) => {
    if (!replyToCommentContent.trim() || !userId) return;

    try {
      await axios.post(`${API_BASE_URL}/community-reports/${reportId}/comments/${commentId}/reply`, {
        user_id: userId,
        comment: replyToCommentContent
      });
      
      setReplyToCommentContent('');
      // Don't reset replyToComment to keep the reply section open
      fetchComments(reportId); // Refresh comments
      fetchCommentCount(reportId); // Update comment count
    } catch (error) {
      console.error('Error adding reply:', error);
    }
  };

  const handleLikeComment = async (reportId, commentId) => {
    try {
      await axios.put(`${API_BASE_URL}/community-reports/${reportId}/comments/${commentId}/like`, {
        user_id: userId
      });
      
      // Refresh comments to get updated likes
      fetchComments(reportId);
    } catch (error) {
      console.error('Error liking comment:', error);
    }
  };

  const handleUnlikeComment = async (reportId, commentId) => {
    try {
      await axios.put(`${API_BASE_URL}/community-reports/${reportId}/comments/${commentId}/unlike`, {
        user_id: userId
      });
      
      // Refresh comments to get updated likes
      fetchComments(reportId);
    } catch (error) {
      console.error('Error unliking comment:', error);
    }
  };

  const toggleCommentLike = async (reportId, commentId, isLiked) => {
    if (isLiked) {
      await handleUnlikeComment(reportId, commentId);
    } else {
      await handleLikeComment(reportId, commentId);
    }
  };

  const handleViewComments = (reportId) => {
    // Toggle comments visibility
    if (activeReportId === reportId) {
      setActiveReportId(null);
    } else {
      setActiveReportId(reportId);
      // If comments not loaded yet, fetch them
      if (!comments[reportId]) {
        fetchComments(reportId);
      }
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const handleBackToDashboard = () => {
    navigate('/law-enforcement-dashboard');
  };

  const handleLikeReport = async (reportId) => {
    if (!userId) {
      console.error('User ID required');
      return;
    }

    try {
      // Check if user has already liked the report
      const report = reports.find(r => r._id === reportId);
      const hasLiked = report?.likes?.includes(userId);
      
      // Determine which endpoint to call
      const endpoint = hasLiked 
        ? `${API_BASE_URL}/community-reports/${reportId}/unlike`
        : `${API_BASE_URL}/community-reports/${reportId}/like`;
      
      // Call the API
      const response = await axios.put(endpoint, { user_id: userId });
      
      // Update reports in state to reflect the change
      setReports(prevReports => 
        prevReports.map(r => {
          if (r._id === reportId) {
            return {
              ...r,
              likes: response.data.likes || []
            };
          }
          return r;
        })
      );
    } catch (error) {
      console.error('Error updating report like:', error);
    }
  };

  return (
    <div className={`min-h-screen ${isDarkMode ? 'bg-[#222831]' : 'bg-[#F8FAFC]'} ${isDarkMode ? 'text-gray-300' : 'text-gray-900'}`}>
      <Navbar />
      <div className="pt-20 px-6 pb-6 max-w-4xl mx-auto">
        <header className="flex items-center mb-6">
          <button 
            onClick={handleBackToDashboard}
            className="mr-4 hover:text-red-500 transition-colors"
          >
            <ArrowLeft className="h-6 w-6" />
          </button>
          <AlertTriangle className="h-6 w-6 text-red-600 mr-2" />
          <h1 className="text-2xl font-bold">Community Reports</h1>
        </header>
        
        {/* Create New Post */}
        <div className={`${isDarkMode ? 'bg-black' : 'bg-[#D9EAFD]'} border ${isDarkMode ? 'border-gray-800' : 'border-gray-300'} rounded-lg shadow-lg p-4 mb-6`}>
          <h2 className={`text-xl font-medium mb-4 ${isDarkMode ? 'text-red-500' : 'text-blue-600'}`}>Create New Report</h2>
          <form onSubmit={handleSubmit}>
            <input
              className={`w-full p-3 ${isDarkMode ? 'bg-black/30' : 'bg-white'} border ${isDarkMode ? 'border-gray-800' : 'border-gray-300'} rounded-lg mb-3 ${isDarkMode ? 'text-gray-300' : 'text-gray-900'} focus:outline-none focus:${isDarkMode ? 'border-red-900/50' : 'border-blue-500'}`}
              placeholder="Title of your report"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />

            <textarea
              className={`w-full p-3 ${isDarkMode ? 'bg-black/30' : 'bg-white'} border ${isDarkMode ? 'border-gray-800' : 'border-gray-300'} rounded-lg mb-3 ${isDarkMode ? 'text-gray-300' : 'text-gray-900'} focus:outline-none focus:${isDarkMode ? 'border-red-900/50' : 'border-blue-500'}`}
              placeholder="Share information about suspicious activity or safety concerns..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              required
            />

            {/* Tags input */}
            <div className="mb-3">
              <div className="flex mb-2">
                <input
                  type="text"
                  className={`flex-grow p-2 ${isDarkMode ? 'bg-black/30' : 'bg-white'} border ${isDarkMode ? 'border-gray-800' : 'border-gray-300'} rounded-lg ${isDarkMode ? 'text-gray-300' : 'text-gray-900'} focus:outline-none`}
                  placeholder="Add tags (press Enter or comma to add)"
                  value={currentTag}
                  onChange={(e) => setCurrentTag(e.target.value)}
                  onKeyPress={handleTagKeyPress}
                />
                <button
                  type="button"
                  onClick={handleAddTag}
                  className="ml-2 bg-red-900/80 hover:bg-red-800 text-white px-3 py-2 rounded-md"
                >
                  <Tag className="h-4 w-4" />
                </button>
              </div>
              
              {tags.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {tags.map((tag, index) => (
                    <div key={index} className="flex items-center bg-red-900/30 text-red-300 rounded px-2 py-1 text-sm">
                      #{tag}
                      <button 
                        type="button" 
                        onClick={() => handleRemoveTag(tag)}
                        className="ml-1 text-red-400 hover:text-red-200"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Image upload */}
            <div className="mb-3">
              <div className="flex items-center">
                <button
                  type="button"
                  onClick={() => fileInputRef.current.click()}
                  className={`flex items-center space-x-2 p-2 ${isDarkMode ? 'bg-gray-800' : 'bg-gray-100'} rounded-md hover:bg-opacity-80 transition-colors`}
                >
                  <Image className="h-4 w-4" />
                  <span>Add Images</span>
                </button>
                <input 
                  ref={fileInputRef}
                  type="file" 
                  multiple 
                  accept="image/*"
                  className="hidden"
                  onChange={handleImageChange}
                />
              </div>
              
              {previewImages.length > 0 && (
                <div className="grid grid-cols-3 gap-2 mt-2">
                  {previewImages.map((preview, index) => (
                    <div key={index} className="relative">
                      <img 
                        src={preview} 
                        alt={`Preview ${index}`} 
                        className="w-full h-20 object-cover rounded"
                      />
                      <button
                        type="button"
                        onClick={() => removeImage(index)}
                        className="absolute top-1 right-1 bg-black/70 text-white rounded-full p-1 hover:bg-red-600 transition-colors"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
            
            <div className="flex justify-between items-center">
              <label className="flex items-center space-x-2 text-sm text-gray-400">
                <input
                  type="checkbox"
                  checked={isAnonymous}
                  onChange={(e) => setIsAnonymous(e.target.checked)}
                  className="rounded border-gray-700 text-red-600 focus:ring-red-500"
                /> 
                <span>Post anonymously</span>
              </label>
              <button 
                type="submit" 
                className="bg-red-900/80 hover:bg-red-800 text-white px-4 py-2 rounded-md flex items-center space-x-2 transition-colors"
              >
                <Send className="h-4 w-4" />
                <span>Submit</span>
              </button>
            </div>
          </form>
        </div>
        
        {/* Reports Feed */}
        <div className="space-y-4">
          {reports.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              No reports yet. Be the first to share information!
            </div>
          ) : (
            reports.map((report) => (
              <div key={report._id} className={`${isDarkMode ? 'bg-black' : 'bg-white'} border ${isDarkMode ? 'border-gray-800' : 'border-gray-300'} rounded-lg shadow-lg p-4 hover:${isDarkMode ? 'border-gray-700' : 'border-gray-400'} transition-colors`}>
                <div className="flex items-center space-x-2 mb-2">
                  <div className="bg-gray-800 rounded-full p-1">
                    <User className="h-4 w-4 text-red-500" />
                  </div>
                  <span className="text-sm font-medium">
                    {report.user_id?.startsWith('anonymous') ? 'Anonymous' : `User ${report.user_id?.substring(0, 8)}`}
                  </span>
                  <span className="text-xs text-gray-500">• {formatDate(report.timestamp || new Date())}</span>
                </div>
                
                <h3 className="text-lg font-medium mb-1">{report.title}</h3>
                <p className="py-2">{report.description}</p>
                
                {/* Display tags */}
                {report.tags && report.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2 my-2">
                    {report.tags.map((tag, index) => (
                      <div key={index} className="bg-red-900/20 text-red-400 rounded px-2 py-1 text-xs">
                        #{tag}
                      </div>
                    ))}
                  </div>
                )}
                
                {/* Display images */}
                {report.images && report.images.length > 0 && (
                  <div className="grid grid-cols-2 gap-2 my-3">
                    {report.images.map((image, index) => (
                      <img 
                        key={index} 
                        src={image} 
                        alt={`Report ${index}`}
                        className="w-full h-40 object-cover rounded"
                      />
                    ))}
                  </div>
                )}
                
                {/* Actions */}
                <div className="flex items-center space-x-4 mt-2 text-gray-400 text-sm">
                  <button 
                    className={`flex items-center space-x-1 hover:text-red-500 transition-colors ${
                      report.likes?.includes(userId) ? 'text-red-500' : ''
                    }`}
                    onClick={() => handleLikeReport(report._id)}
                  >
                    <ThumbsUp className="h-4 w-4" />
                    <span>{(report.likes?.length || 0)}</span>
                  </button>
                  <button 
                    className={`flex items-center space-x-1 hover:text-red-500 transition-colors ${
                      activeReportId === report._id ? 'text-red-500' : ''
                    }`}
                    onClick={() => handleViewComments(report._id)}
                  >
                    <MessageSquare className="h-4 w-4" />
                    <span>{commentCounts[report._id] || 0}</span>
                  </button>
                </div>
                
                {/* Comments section */}
                {activeReportId === report._id && (
                  <div className="mt-4 pl-4 border-l-2 border-gray-800">
                    <div className="mb-3">
                      <textarea
                        className={`w-full p-2 ${isDarkMode ? 'bg-black/30' : 'bg-white'} border ${isDarkMode ? 'border-gray-800' : 'border-gray-300'} rounded-md ${isDarkMode ? 'text-gray-300' : 'text-gray-900'} text-sm`}
                        placeholder="Write a comment..."
                        value={replyContent}
                        onChange={(e) => setReplyContent(e.target.value)}
                        rows={2}
                      />
                      <div className="flex justify-end mt-1">
                        <button
                          onClick={() => handleAddComment(report._id)}
                          className="bg-red-900/60 hover:bg-red-800 text-white px-3 py-1 rounded text-xs flex items-center"
                          disabled={!replyContent.trim()}
                        >
                          <Send className="h-3 w-3 mr-1" /> Comment
                        </button>
                      </div>
                    </div>
                    
                    {loadingComments ? (
                      <div className="flex justify-center py-4">
                        <Loader className="animate-spin h-6 w-6 text-red-500" />
                      </div>
                    ) : (
                      <>
                        {comments[report._id] && comments[report._id].length > 0 ? (
                          <div className="space-y-3">
                            {comments[report._id].map((comment) => (
                              <div key={comment._id} className={`${isDarkMode ? 'bg-gray-900/30' : 'bg-gray-100'} rounded-md p-3 text-sm`}>
                                <div className="flex justify-between items-center mb-1">
                                  <span className="font-medium">
                                    {comment.user_id?.startsWith('anonymous') ? 'Anonymous' : `User ${comment.user_id?.substring(0, 8)}`}
                                  </span>
                                  <span className="text-xs text-gray-500">{formatDate(comment.timestamp)}</span>
                                </div>
                                
                                <p className="mb-2">{comment.comment}</p>
                                
                                <div className="flex items-center gap-3 mt-1 text-xs text-gray-500">
                                  <button 
                                    className={`flex items-center hover:text-red-500 ${comment.likes?.includes(userId) ? 'text-red-500' : ''}`}
                                    onClick={() => toggleCommentLike(report._id, comment._id, comment.likes?.includes(userId))}
                                  >
                                    <ThumbsUp className="h-3 w-3 mr-1" />
                                    {comment.likes?.length || 0}
                                  </button>
                                  <button 
                                    className={`flex items-center hover:text-red-500 ${
                                      replyToComment === comment._id ? 'text-red-500' : ''
                                    }`}
                                    onClick={() => replyToComment === comment._id ? setReplyToComment(null) : setReplyToComment(comment._id)}
                                  >
                                    <Reply className="h-3 w-3 mr-1" />
                                    {comment.replies?.length || 0}
                                  </button>
                                </div>
                                
                                {/* Reply form - shown when replying or when there are already replies */}
                                {(replyToComment === comment._id || (comment.replies && comment.replies.length > 0)) && (
                                  <>
                                    {replyToComment === comment._id && (
                                      <div className="mt-2 pl-3 border-l-2 border-gray-700">
                                        <textarea
                                          className={`w-full p-2 ${isDarkMode ? 'bg-black/30' : 'bg-white'} border ${isDarkMode ? 'border-gray-800' : 'border-gray-300'} rounded-md ${isDarkMode ? 'text-gray-300' : 'text-gray-900'} text-xs`}
                                          placeholder="Write a reply..."
                                          value={replyToCommentContent}
                                          onChange={(e) => setReplyToCommentContent(e.target.value)}
                                          rows={2}
                                        />
                                        <div className="flex justify-end mt-1">
                                          <button
                                            onClick={() => handleAddReply(report._id, comment._id)}
                                            className="bg-red-900/60 hover:bg-red-800 text-white px-2 py-1 rounded text-xs flex items-center"
                                            disabled={!replyToCommentContent.trim()}
                                          >
                                            <Send className="h-3 w-3 mr-1" /> Reply
                                          </button>
                                        </div>
                                      </div>
                                    )}
                                    
                                    {/* Nested replies - always shown when they exist */}
                                    {comment.replies && comment.replies.length > 0 && (
                                      <div className="mt-2 pl-3 border-l-2 border-gray-700 space-y-2">
                                        {comment.replies.map((reply) => (
                                          <div key={reply._id} className={`${isDarkMode ? 'bg-gray-900/50' : 'bg-gray-200'} rounded-md p-2 text-xs`}>
                                            <div className="flex justify-between items-center mb-1">
                                              <span className="font-medium">
                                                {reply.user_id?.startsWith('anonymous') ? 'Anonymous' : `User ${reply.user_id?.substring(0, 8)}`}
                                              </span>
                                              <span className="text-xs text-gray-500">{formatDate(reply.timestamp)}</span>
                                            </div>
                                            <p>{reply.comment}</p>
                                            <div className="flex items-center mt-1 text-xs text-gray-500">
                                              <button 
                                                className={`flex items-center hover:text-red-500 ${reply.likes?.includes(userId) ? 'text-red-500' : ''}`}
                                                onClick={() => toggleCommentLike(report._id, reply._id, reply.likes?.includes(userId))}
                                              >
                                                <ThumbsUp className="h-2 w-2 mr-1" />
                                                {reply.likes?.length || 0}
                                              </button>
                                            </div>
                                          </div>
                                        ))}
                                      </div>
                                    )}
                                  </>
                                )}
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="text-center py-2 text-sm text-gray-500">
                            No comments yet. Be the first to comment!
                          </div>
                        )}
                      </>
                    )}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default CommunityReportsPage;