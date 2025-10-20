// components/UploadData.jsx - Backend Connected
import React, { useState } from 'react';
import { Upload, FileText, CheckCircle, XCircle, Loader } from 'lucide-react';
import apiService from '../services/api';

export default function UploadData({ refreshData, addNotification }) {
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const handleFileUpload = async (files) => {
    setIsUploading(true);
    const fileArray = Array.from(files);

    // Add files with processing status
    const newFiles = fileArray.map(f => ({
      name: f.name,
      size: (f.size / 1024).toFixed(2) + ' KB',
      status: 'processing',
      cardsCreated: 0
    }));
    setUploadedFiles(prev => [...prev, ...newFiles]);

    // Upload each file
    for (let i = 0; i < fileArray.length; i++) {
      try {
        const result = await apiService.uploadFile(fileArray[i]);

        // Update file status
        setUploadedFiles(prev => prev.map(file =>
          file.name === fileArray[i].name
            ? { ...file, status: 'completed', cardsCreated: result.cards_created }
            : file
        ));

        // Show success notification
        if (addNotification) {
          addNotification({
            type: 'success',
            title: 'File Processed',
            message: `${fileArray[i].name} processed successfully. Created ${result.cards_created} knowledge cards.`,
            duration: 4000
          });
        }
      } catch (error) {
        // Update file status as failed
        setUploadedFiles(prev => prev.map(file =>
          file.name === fileArray[i].name
            ? { ...file, status: 'failed', error: error.message }
            : file
        ));

        // Show error notification
        if (addNotification) {
          addNotification({
            type: 'error',
            title: 'Upload Failed',
            message: `Failed to process ${fileArray[i].name}: ${error.message}`,
            duration: 5000
          });
        }

        console.error('Upload error:', error);
      }
    }

    setIsUploading(false);

    // Refresh knowledge cards in parent
    if (refreshData) {
      setTimeout(() => refreshData(), 1000);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    handleFileUpload(files);
  };

  const removeFile = (fileName) => {
    setUploadedFiles(prev => prev.filter(f => f.name !== fileName));
  };

  const totalCardsCreated = uploadedFiles.reduce((sum, file) => sum + (file.cardsCreated || 0), 0);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h2 className="text-3xl font-bold mb-2">Upload Project Data</h2>
        <p className="text-gray-400">Upload commits, chat logs, or documentation for AI processing</p>
      </div>

      {/* Upload Area */}
      <div
        className={`bg-white/5 backdrop-blur-md rounded-2xl p-8 border-2 border-dashed transition-all ${isDragging
          ? 'border-purple-500 bg-purple-500/10'
          : 'border-purple-500/20 hover:border-purple-500/40'
          }`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <input
          type="file"
          multiple
          onChange={(e) => handleFileUpload(e.target.files)}
          className="hidden"
          id="file-upload"
          accept=".json,.csv,.txt,.md"
          disabled={isUploading}
        />
        <label
          htmlFor="file-upload"
          className={`flex flex-col items-center justify-center cursor-pointer py-12 ${isUploading ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center mb-4">
            {isUploading ? <Loader size={32} className="animate-spin" /> : <Upload size={32} />}
          </div>
          <h3 className="text-xl font-bold mb-2">
            {isUploading ? 'Uploading...' : 'Drop files here or click to upload'}
          </h3>
          <p className="text-gray-400 text-sm mb-4">Supports: JSON, CSV, TXT, MD</p>
          <div className="flex gap-2 text-xs text-gray-500">
            <span>Max size: 10MB</span>
            <span>•</span>
            <span>Multiple files supported</span>
          </div>
        </label>
      </div>

      {/* Supported Sources */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { name: 'GitHub', desc: 'Commits, PRs, Issues', icon: '📦' },
          { name: 'Slack', desc: 'Team conversations', icon: '💬' },
          { name: 'Docs', desc: 'Documentation files', icon: '📄' }
        ].map(source => (
          <div
            key={source.name}
            className="bg-white/5 rounded-xl p-4 border border-purple-500/20 text-center hover:border-purple-500/40 transition-all"
          >
            <div className="text-3xl mb-2">{source.icon}</div>
            <h4 className="font-semibold mb-1">{source.name}</h4>
            <p className="text-xs text-gray-400">{source.desc}</p>
          </div>
        ))}
      </div>

      {/* Uploaded Files */}
      {uploadedFiles.length > 0 && (
        <div className="bg-white/5 backdrop-blur-md rounded-2xl p-6 border border-purple-500/20">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold">Uploaded Files ({uploadedFiles.length})</h3>
            <button
              onClick={() => setUploadedFiles([])}
              className="text-sm text-red-400 hover:text-red-300 transition-colors"
              disabled={isUploading}
            >
              Clear All
            </button>
          </div>
          <div className="space-y-2">
            {uploadedFiles.map((file, idx) => (
              <div
                key={idx}
                className="flex items-center gap-3 bg-white/5 rounded-lg p-3 hover:bg-white/10 transition-all"
              >
                <FileText size={20} className="text-purple-400 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{file.name}</p>
                  <p className="text-xs text-gray-400">
                    {file.size}
                    {file.cardsCreated > 0 && ` • Created ${file.cardsCreated} cards`}
                  </p>
                </div>
                {file.status === 'completed' ? (
                  <CheckCircle size={20} className="text-green-400 flex-shrink-0" />
                ) : file.status === 'failed' ? (
                  <XCircle size={20} className="text-red-400 flex-shrink-0" />
                ) : (
                  <div className="w-5 h-5 border-2 border-purple-400 border-t-transparent rounded-full animate-spin flex-shrink-0"></div>
                )}
                <button
                  onClick={() => removeFile(file.name)}
                  className="text-gray-400 hover:text-red-400 transition-colors"
                  disabled={file.status === 'processing'}
                >
                  <XCircle size={18} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Processing Stats */}
      {uploadedFiles.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white/5 rounded-xl p-4 border border-purple-500/20">
            <p className="text-gray-400 text-sm mb-1">Total Files</p>
            <p className="text-2xl font-bold">{uploadedFiles.length}</p>
          </div>
          <div className="bg-white/5 rounded-xl p-4 border border-purple-500/20">
            <p className="text-gray-400 text-sm mb-1">Processed</p>
            <p className="text-2xl font-bold text-green-400">
              {uploadedFiles.filter(f => f.status === 'completed').length}
            </p>
          </div>
          <div className="bg-white/5 rounded-xl p-4 border border-purple-500/20">
            <p className="text-gray-400 text-sm mb-1">Processing</p>
            <p className="text-2xl font-bold text-yellow-400">
              {uploadedFiles.filter(f => f.status === 'processing').length}
            </p>
          </div>
          <div className="bg-white/5 rounded-xl p-4 border border-purple-500/20">
            <p className="text-gray-400 text-sm mb-1">Cards Created</p>
            <p className="text-2xl font-bold text-purple-400">
              {totalCardsCreated}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}