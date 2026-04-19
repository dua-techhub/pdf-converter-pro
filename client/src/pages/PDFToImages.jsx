import { useState } from 'react';
import axios from 'axios';

const PDFToImages = () => {
  const [file, setFile] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [images, setImages] = useState([]);
  const [error, setError] = useState('');

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
    setError('');
    setImages([]);
  };

  const handleConvert = async () => {
    if (!file) {
      setError('Please select a PDF file');
      return;
    }

    setIsProcessing(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('pdf', file);

      const response = await axios.post(
        'http://localhost:5000/api/pdf-to-images',
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );

      if (response.data.success) {
        setImages(response.data.images || []);
      } else {
        setError('Failed to convert PDF to images');
      }
    } catch (err) {
      setError(err.response?.data?.error || 'An error occurred while converting PDF');
    } finally {
      setIsProcessing(false);
    }
  };

  const downloadAllImages = () => {
    images.forEach((image, index) => {
      setTimeout(() => {
        const link = document.createElement('a');
        link.href = `http://localhost:5000${image.downloadUrl}`;
        link.download = image.filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }, index * 200); // Stagger downloads
    });
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white rounded-lg shadow-md p-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-6 text-center">
          PDF to Images
        </h1>
        
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Select PDF file to convert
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

        {error && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-600 text-sm">{error}</p>
          </div>
        )}

        {images.length > 0 && (
          <div className="mb-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-medium text-gray-900">
                Converted Images ({images.length} pages)
              </h3>
              <button
                onClick={downloadAllImages}
                className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors text-sm"
              >
                Download All Images
              </button>
            </div>
            
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
              <p className="text-blue-800 text-sm">
                <strong>Note:</strong> This implementation extracts and renders the text content from your PDF pages. 
                While it may not preserve complex formatting, images, or graphics from the original PDF, 
                it provides a readable representation of the textual content on each page.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {images.map((image, index) => (
                <div key={index} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm font-medium text-gray-700">
                      Page {image.page}
                    </span>
                    <a
                      href={`http://localhost:5000${image.downloadUrl}`}
                      download={image.filename}
                      className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                    >
                      Download
                    </a>
                  </div>
                  
                  <div className="bg-gray-100 rounded-lg p-4 text-center">
                    <svg className="w-12 h-12 mx-auto text-gray-400 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <p className="text-xs text-gray-500">{image.filename}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <button
          onClick={handleConvert}
          disabled={isProcessing || !file}
          className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
        >
          {isProcessing ? 'Converting PDF...' : 'Convert to Images'}
        </button>

        <div className="mt-4 text-sm text-gray-600 text-center">
          <p>
            Upload a PDF file to convert each page into a separate image file.
          </p>
          <p className="mt-2 text-xs">
            Supported output format: PNG
          </p>
        </div>
      </div>
    </div>
  );
};

export default PDFToImages;