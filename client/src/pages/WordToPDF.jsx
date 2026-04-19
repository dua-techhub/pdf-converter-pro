import { useState } from 'react';
import axios from 'axios';
import { 
  FileText, Upload, CheckCircle, AlertCircle, 
  Download, X, Zap, Shield, Lightbulb, Folder 
} from 'lucide-react';

const WordToPDF = () => {
  const [file, setFile] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [downloadUrl, setDownloadUrl] = useState('');
  const [error, setError] = useState('');
  const [dragOver, setDragOver] = useState(false);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      setError('');
      setDownloadUrl('');
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile && (droppedFile.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' || droppedFile.name.endsWith('.docx') || droppedFile.name.endsWith('.doc'))) {
      setFile(droppedFile);
      setError('');
      setDownloadUrl('');
    } else {
      setError('Please drop a valid Word document file');
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setDragOver(false);
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handleConvert = async () => {
    if (!file) {
      setError('Please select a Word file');
      return;
    }

    setIsProcessing(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('word', file);

      const response = await axios.post(
        'http://localhost:5000/api/word-to-pdf',
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );

      if (response.data.success) {
        setDownloadUrl(`http://localhost:5000${response.data.downloadUrl}`);
      } else {
        setError('Failed to convert Word to PDF');
      }
    } catch (err) {
      setError(err.response?.data?.error || 'An error occurred while converting Word to PDF');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12 animate-fade-in">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-teal-500 to-teal-600 rounded-2xl shadow-lg mb-6">
            <FileText className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-4" style={{color: 'var(--text-primary)'}}>
            Word to PDF
          </h1>
          <p className="text-lg max-w-2xl mx-auto leading-relaxed" style={{color: 'var(--text-secondary)'}}>
            Convert your Word documents to professional PDF format
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            <div className="glass-card overflow-hidden animate-fade-in">
              <div className="p-8">
                {/* File Upload Area */}
                <div className="mb-8">
                  <label className="block text-sm font-semibold mb-4 flex items-center" style={{color: 'var(--text-primary)'}}>
                    <Folder className="w-4 h-4 mr-2" />
                    Select Word File
                  </label>
                  <div
                    onDrop={handleDrop}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-all duration-300 ${
                      dragOver
                        ? 'border-teal-400 bg-teal-50'
                        : file
                        ? 'border-teal-300 bg-teal-50'
                        : 'border-gray-300 hover:border-teal-400 hover:bg-gray-50'
                    }`}
                  >
                    <input
                      type="file"
                      accept=".doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                      onChange={handleFileChange}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                    
                    {!file ? (
                      <div className="space-y-4">
                        <div className="flex justify-center">
                          <div className="w-12 h-12 bg-teal-100 rounded-lg flex items-center justify-center">
                            <Upload className="w-6 h-6 text-teal-600" />
                          </div>
                        </div>
                        <div>
                          <p className="text-lg font-medium mb-1" style={{color: 'var(--text-primary)'}}>
                            Drop your Word file here
                          </p>
                          <p className="text-sm" style={{color: 'var(--text-secondary)'}}>
                            or <span className="text-teal-600 font-medium">browse</span> to choose a file
                          </p>
                        </div>
                        <p className="text-xs" style={{color: 'var(--text-tertiary)'}}>
                          Supports .doc and .docx files up to 100MB
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <div className="flex justify-center">
                          <div className="w-12 h-12 bg-teal-500 rounded-lg flex items-center justify-center">
                            <CheckCircle className="w-6 h-6 text-white" />
                          </div>
                        </div>
                        <div>
                          <p className="font-semibold" style={{color: 'var(--text-primary)'}}>{file.name}</p>
                          <p className="text-sm" style={{color: 'var(--text-secondary)'}}>{formatFileSize(file.size)}</p>
                        </div>
                        <button
                          onClick={() => setFile(null)}
                          className="text-xs text-red-500 hover:text-red-700 transition-colors flex items-center justify-center"
                        >
                          <X className="w-3 h-3 mr-1" />
                          Remove file
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <div className="mb-6 p-4 glass-effect rounded-lg border border-blue-200">
                  <p className="text-sm font-medium mb-2 flex items-center" style={{color: 'var(--text-primary)'}}>
                    <Lightbulb className="w-4 h-4 mr-2 text-blue-600" />
                    Supported formats:
                  </p>
                  <ul className="text-xs space-y-1 ml-4" style={{color: 'var(--text-secondary)'}}>
                    <li>• Word 97-2003 (.doc)</li>
                    <li>• Word 2007+ (.docx)</li>
                  </ul>
                  <p className="text-sm font-medium mt-3 mb-2" style={{color: 'var(--text-primary)'}}>
                    Features:
                  </p>
                  <ul className="text-xs space-y-1 ml-4" style={{color: 'var(--text-secondary)'}}>
                    <li>• Extracts and preserves text content</li>
                    <li>• Clean PDF formatting with proper pagination</li>
                    <li>• Automatic Unicode character handling</li>
                    <li>• Page numbering included</li>
                  </ul>
                </div>

                {/* Error Message */}
                {error && (
                  <div className="mb-6 p-4 glass-effect border-l-4 border-red-400 rounded-lg animate-slide-down">
                    <div className="flex items-center">
                      <AlertCircle className="w-5 h-5 text-red-500 mr-3" />
                      <p className="text-red-600 font-medium">{error}</p>
                    </div>
                  </div>
                )}

                {/* Success Message */}
                {downloadUrl && (
                  <div className="mb-6 p-6 glass-effect border border-green-200 rounded-xl animate-slide-down">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <CheckCircle className="w-8 h-8 text-green-500 mr-4" />
                        <div>
                          <p className="font-semibold mb-1" style={{color: 'var(--text-primary)'}}>Word document converted successfully!</p>
                          <p className="text-sm text-green-600">Your PDF is ready for download</p>
                        </div>
                      </div>
                      <a
                        href={downloadUrl}
                        download
                        className="inline-flex items-center px-6 py-3 bg-teal-600 text-white font-semibold rounded-xl hover:bg-teal-700 transition-all duration-200 shadow-lg hover:shadow-xl animate-pulse-hover"
                      >
                        <Download className="w-4 h-4 mr-2" />
                        Download PDF
                      </a>
                    </div>
                  </div>
                )}

                {/* Action Button */}
                <button
                  onClick={handleConvert}
                  disabled={isProcessing || !file}
                  className={`w-full py-4 px-6 rounded-xl font-semibold text-lg transition-all duration-200 ${
                    isProcessing || !file
                      ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      : 'bg-gradient-to-r from-teal-600 to-teal-700 text-white hover:from-teal-700 hover:to-teal-800 shadow-lg hover:shadow-xl transform hover:scale-[1.02]'
                  }`}
                >
                  {isProcessing ? (
                    <div className="flex items-center justify-center">
                      <div className="spinner mr-3"></div>
                      Converting to PDF...
                    </div>
                  ) : (
                    <div className="flex items-center justify-center">
                      <FileText className="w-5 h-5 mr-2" />
                      Convert to PDF
                    </div>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Features */}
            <div className="glass-card p-6 animate-fade-in">
              <h3 className="text-lg font-bold mb-4 flex items-center" style={{color: 'var(--text-primary)'}}>
                <Zap className="w-5 h-5 mr-2 text-blue-600" />
                Features
              </h3>
              <div className="space-y-3">
                <div className="flex items-center text-sm" style={{color: 'var(--text-secondary)'}}>
                  <span className="w-2 h-2 bg-teal-500 rounded-full mr-3"></span>
                  Format retention
                </div>
                <div className="flex items-center text-sm" style={{color: 'var(--text-secondary)'}}>
                  <span className="w-2 h-2 bg-teal-500 rounded-full mr-3"></span>
                  Font support
                </div>
                <div className="flex items-center text-sm" style={{color: 'var(--text-secondary)'}}>
                  <span className="w-2 h-2 bg-teal-500 rounded-full mr-3"></span>
                  Quick conversion
                </div>
                <div className="flex items-center text-sm" style={{color: 'var(--text-secondary)'}}>
                  <span className="w-2 h-2 bg-teal-500 rounded-full mr-3"></span>
                  Page numbering
                </div>
              </div>
            </div>

            {/* Security */}
            <div className="glass-card p-6 animate-fade-in border border-blue-200">
              <h3 className="text-lg font-bold mb-4 flex items-center" style={{color: 'var(--text-primary)'}}>
                <Shield className="w-5 h-5 mr-2 text-blue-600" />
                Privacy & Security
              </h3>
              <div className="space-y-3">
                <div className="flex items-center text-sm" style={{color: 'var(--text-secondary)'}}>
                  <span className="w-2 h-2 bg-blue-500 rounded-full mr-3"></span>
                  Files processed locally
                </div>
                <div className="flex items-center text-sm" style={{color: 'var(--text-secondary)'}}>
                  <span className="w-2 h-2 bg-blue-500 rounded-full mr-3"></span>
                  Automatic file deletion
                </div>
                <div className="flex items-center text-sm" style={{color: 'var(--text-secondary)'}}>
                  <span className="w-2 h-2 bg-blue-500 rounded-full mr-3"></span>
                  No data stored
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WordToPDF;