import { useState } from 'react';
import axios from 'axios';

const WatermarkPDF = () => {
  const [file, setFile] = useState(null);
  const [text, setText] = useState('');
  const [opacity, setOpacity] = useState('0.3');
  const [isProcessing, setIsProcessing] = useState(false);
  const [downloadUrl, setDownloadUrl] = useState('');
  const [error, setError] = useState('');

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
    setError('');
    setDownloadUrl('');
  };

  const handleAddWatermark = async () => {
    if (!file) {
      setError('Please select a PDF file');
      return;
    }

    if (!text.trim()) {
      setError('Please enter watermark text');
      return;
    }

    setIsProcessing(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('pdf', file);
      formData.append('text', text.trim());
      formData.append('opacity', opacity);

      const response = await axios.post(
        'http://localhost:5000/api/watermark-pdf',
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
        setError('Failed to add watermark');
      }
    } catch (err) {
      setError(err.response?.data?.error || 'An error occurred while adding watermark');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white rounded-lg shadow-md p-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-6 text-center">
          Add Watermark
        </h1>
        
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Select PDF file
          </label>
          <input
            type="file"
            accept=".pdf"
            onChange={handleFileChange}
            className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
          />
        </div>

        {file && (
          <div className="mb-6">
            <div className="p-3 bg-gray-50 rounded-lg">
              <span className="text-sm text-gray-700">
                Selected: {file.name}
              </span>
            </div>
          </div>
        )}

        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Watermark text
          </label>
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Enter watermark text"
            className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Opacity: {(parseFloat(opacity) * 100).toFixed(0)}%
          </label>
          <input
            type="range"
            min="0.1"
            max="1.0"
            step="0.1"
            value={opacity}
            onChange={(e) => setOpacity(e.target.value)}
            className="block w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
          />
          <div className="flex justify-between text-xs text-gray-500 mt-1">
            <span>10%</span>
            <span>100%</span>
          </div>
        </div>

        {text && (
          <div className="mb-6 p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600 mb-2">Preview:</p>
            <div 
              className="text-gray-500 text-center transform -rotate-45 py-8"
              style={{ opacity: parseFloat(opacity) }}
            >
              {text}
            </div>
          </div>
        )}

        {error && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-600 text-sm">{error}</p>
          </div>
        )}

        {downloadUrl && (
          <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg">
            <p className="text-green-600 text-sm mb-2">
              Watermark added successfully!
            </p>
            <a
              href={downloadUrl}
              download
              className="inline-block bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
            >
              Download Watermarked PDF
            </a>
          </div>
        )}

        <button
          onClick={handleAddWatermark}
          disabled={isProcessing || !file || !text.trim()}
          className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
        >
          {isProcessing ? 'Adding Watermark...' : 'Add Watermark'}
        </button>

        <div className="mt-4 text-sm text-gray-600 text-center">
          <p>
            Upload a PDF file and enter text to add as a diagonal watermark.
          </p>
        </div>
      </div>
    </div>
  );
};

export default WatermarkPDF;