import { useState } from 'react';
import axios from 'axios';

const PDFToWord = () => {
  const [file, setFile] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [downloadUrl, setDownloadUrl] = useState('');
  const [error, setError] = useState('');

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
    setError('');
    setDownloadUrl('');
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
        'http://localhost:5000/api/pdf-to-word',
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
        setError('Failed to convert PDF to Word');
      }
    } catch (err) {
      setError(err.response?.data?.error || 'An error occurred while converting PDF to Word');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white rounded-lg shadow-md p-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-6 text-center">
          PDF to Word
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
              <span className="text-xs text-gray-500 ml-2">
                ({(file.size / 1024 / 1024).toFixed(2)} MB)
              </span>
            </div>
          </div>
        )}

        <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-blue-800 text-sm">
            <strong>Note:</strong> This tool extracts text content from PDF files and converts it to Word format. 
            The conversion preserves text content but may not maintain complex formatting, images, or layouts 
            from the original PDF.
          </p>
        </div>

        {error && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-600 text-sm">{error}</p>
          </div>
        )}

        {downloadUrl && (
          <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg">
            <p className="text-green-600 text-sm mb-2">
              PDF converted to Word successfully!
            </p>
            <a
              href={downloadUrl}
              download
              className="inline-block bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
            >
              Download Word Document
            </a>
          </div>
        )}

        <button
          onClick={handleConvert}
          disabled={isProcessing || !file}
          className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
        >
          {isProcessing ? 'Converting to Word...' : 'Convert to Word'}
        </button>

        <div className="mt-4 text-sm text-gray-600 text-center">
          <p>
            Upload a PDF file to convert it to an editable Word document (.docx).
          </p>
          <p className="mt-2 text-xs">
            Best results with text-based PDFs. Scanned documents may have limited conversion quality.
          </p>
        </div>
      </div>
    </div>
  );
};

export default PDFToWord;