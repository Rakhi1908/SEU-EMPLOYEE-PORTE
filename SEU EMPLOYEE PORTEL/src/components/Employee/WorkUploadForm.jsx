import React, { useState } from 'react';
import { Upload, File, X, AlertCircle, CheckCircle } from 'lucide-react';
import api from '../../services/api.js';
import authService from '../../services/auth.js';

const WorkUploadForm = ({ userGroups, onWorkUploaded }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    groupId: '',
    files: []
  });
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setUploading(true);
    setMessage('');

    try {
      const currentUser = authService.getCurrentUser();
      
      if (!formData.groupId) {
        setMessage('Please select a group');
        setUploading(false);
        return;
      }

      // Send first file to backend uploads, include uploader id
      if (!formData.files.length) {
        setMessage('Please attach at least one file');
        setUploading(false);
        return;
      }
      await api.uploadWork({ file: formData.files[0], uploadedBy: currentUser.id });
      
      setMessage('Work uploaded successfully!');
      setFormData({
        title: '',
        description: '',
        groupId: '',
        files: []
      });
      
      onWorkUploaded();
    } catch (error) {
      setMessage(error?.message || 'Failed to upload work. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const handleFileChange = (e) => {
    const selectedFiles = Array.from(e.target.files);
    setFormData({
      ...formData,
      files: [...formData.files, ...selectedFiles]
    });
  };

  const removeFile = (index) => {
    setFormData({
      ...formData,
      files: formData.files.filter((_, i) => i !== index)
    });
  };

  const getGroupName = (groupId) => {
    const group = userGroups.find(g => g.id === groupId);
    return group ? group.name : '';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">Upload Work</h2>
      </div>

      <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-200">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Group Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Group <span className="text-red-500">*</span>
            </label>
            <select
              value={formData.groupId}
              onChange={(e) => setFormData({...formData, groupId: e.target.value})}
              className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              required
            >
              <option value="">Choose a group...</option>
              {userGroups.map(group => (
                <option key={group.id} value={group.id}>{group.name}</option>
              ))}
            </select>
            {userGroups.length === 0 && (
              <p className="mt-2 text-sm text-red-600">
                You are not assigned to any groups. Contact your administrator.
              </p>
            )}
          </div>

          {/* Title */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Work Title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({...formData, title: e.target.value})}
              className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Enter a descriptive title for your work"
              required
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description <span className="text-red-500">*</span>
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
              rows={4}
              className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Describe your work, what you've accomplished, challenges faced, etc."
              required
            />
          </div>

          {/* File Upload */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Files (Optional)
            </label>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6">
              <div className="text-center">
                <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                <p className="text-sm text-gray-600 mb-2">
                  Click to upload files or drag and drop
                </p>
                <p className="text-xs text-gray-500">
                  Documents, images, videos, etc.
                </p>
                <input
                  type="file"
                  multiple
                  onChange={handleFileChange}
                  className="mt-3"
                  accept=".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png,.gif,.mp4,.avi,.mov,.zip,.rar"
                />
              </div>
            </div>

            {/* Selected Files */}
            {formData.files.length > 0 && (
              <div className="mt-4">
                <h4 className="text-sm font-medium text-gray-700 mb-2">Selected Files:</h4>
                <div className="space-y-2">
                  {formData.files.map((file, index) => (
                    <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                      <div className="flex items-center space-x-2">
                        <File className="h-4 w-4 text-gray-500" />
                        <span className="text-sm text-gray-700">{file.name}</span>
                        <span className="text-xs text-gray-500">
                          ({(file.size / 1024 / 1024).toFixed(2)} MB)
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFile(index)}
                        className="p-1 text-red-500 hover:text-red-700"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Submit Button */}
          <div className="flex space-x-3 pt-4">
            <button
              type="submit"
              disabled={uploading || userGroups.length === 0}
              className="flex-1 bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
            >
              {uploading ? 'Uploading...' : 'Upload Work'}
            </button>
          </div>

          {/* Message Display */}
          {message && (
            <div className={`p-3 rounded-lg flex items-center space-x-2 ${
              message.includes('Failed') 
                ? 'bg-red-50 text-red-700 border border-red-200' 
                : 'bg-green-50 text-green-700 border border-green-200'
            }`}>
              {message.includes('Failed') ? (
                <AlertCircle className="h-4 w-4" />
              ) : (
                <CheckCircle className="h-4 w-4" />
              )}
              <span className="text-sm">{message}</span>
            </div>
          )}
        </form>
      </div>

      {/* Guidelines */}
      <div className="bg-blue-50 p-6 rounded-xl border border-blue-200">
        <h4 className="text-sm font-medium text-blue-800 mb-2">Work Upload Guidelines:</h4>
        <ul className="text-sm text-blue-700 space-y-1">
          <li>• Provide clear, descriptive titles for your work</li>
          <li>• Include detailed descriptions of what you've accomplished</li>
          <li>• Upload relevant files (documents, images, videos)</li>
          <li>• Select the appropriate group for your work</li>
          <li>• Maximum file size: 10MB per file</li>
        </ul>
      </div>
    </div>
  );
};

export default WorkUploadForm;