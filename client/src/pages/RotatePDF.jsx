import { useState } from 'react';
import axios from 'axios';

const RotatePDF = () => {
  const [file, setFile] = useState(null);
  const [rotation, setRotation] = useState('90');
  const [isProcessing, setIsProcessing] = useState(false);
  const [downloadUrl, setDownloadUrl] = useState('');
  const [error, setError] = useState('');

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
    setError('');
    setDownloadUrl('');
  };

  const handleRotate = async () => {
    if (!file) {
      setError('Please select a PDF file');
      return;
    }

    setIsProcessing(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('pdf', file);
      formData.append('rotation', rotation);

      const response = await axios.post(
        'http://localhost:5000/api/rotate-pdf',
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
        setError('Failed to rotate PDF');
      }
    } catch (err) {
      setError(err.response?.data?.error || 'An error occurred while rotating the PDF');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white rounded-lg shadow-md p-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-6 text-center">
          Rotate PDF
        </h1>
        
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Select PDF file to rotate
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
            Rotation angle
          </label>
          <div className="grid grid-cols-2 gap-4">
            {[
              { value: '90', label: '90° Clockwise' },
              { value: '180', label: '180° Upside Down' },
              { value: '270', label: '270° Counter-clockwise' },
              { value: '-90', label: '90° Counter-clockwise' }
            ].map((option) => (
              <label key={option.value} className="flex items-center p-3 border border-gray-300 rounded-lg hover:bg-gray-50 cursor-pointer">
                <input
                  type="radio"
                  name="rotation"
                  value={option.value}
                  checked={rotation === option.value}
                  onChange={(e) => setRotation(e.target.value)}
                  className="mr-3 text-blue-600"
                />
                <span className="text-sm text-gray-700">{option.label}</span>
              </label>
            ))}
          </div>
        </div>

        {error && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-600 text-sm">{error}</p>
          </div>
        )}

        {downloadUrl && (
          <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg">
            <p className="text-green-600 text-sm mb-2">
              PDF rotated successfully!
            </p>
            <a
              href={downloadUrl}
              download
              className="inline-block bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
            >
              Download Rotated PDF
            </a>
          </div>
        )}

        <button
          onClick={handleRotate}
          disabled={isProcessing || !file}
          className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
        >
          {isProcessing ? 'Rotating PDF...' : 'Rotate PDF'}
        </button>

        <div className="mt-4 text-sm text-gray-600 text-center">
          <p>
            Upload a PDF file and select the rotation angle to rotate all pages.
          </p>
        </div>
      </div>
    </div>
  );
};

export default RotatePDF;