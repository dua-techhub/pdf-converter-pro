import { useState } from 'react';
import axios from 'axios';

const ExcelToPDF = () => {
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
      setError('Please select an Excel file');
      return;
    }

    setIsProcessing(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('excel', file);

      const response = await axios.post(
        'http://localhost:5000/api/excel-to-pdf',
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
        setError('Failed to convert Excel to PDF');
      }
    } catch (err) {
      setError(err.response?.data?.error || 'An error occurred while converting Excel to PDF');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white rounded-lg shadow-md p-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-6 text-center">
          Excel to PDF
        </h1>
        
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Select Excel file to convert
          </label>
          <input
            type="file"
            accept=".xls,.xlsx,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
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
            <strong>Supported formats:</strong> 
          </p>
          <ul className="text-blue-800 text-sm mt-2 ml-4">
            <li>• Excel 97-2003 (.xls)</li>
            <li>• Excel 2007+ (.xlsx)</li>
          </ul>
          <p className="text-blue-800 text-sm mt-2">
            <strong>Conversion details:</strong>
          </p>
          <ul className="text-blue-800 text-sm mt-1 ml-4">
            <li>• Each worksheet becomes a separate PDF page</li>
            <li>• Tables are converted to text format with column separators</li>
            <li>• Large tables may be truncated to fit page dimensions</li>
            <li>• Charts and images are not preserved</li>
          </ul>
        </div>

        {error && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-600 text-sm">{error}</p>
          </div>
        )}

        {downloadUrl && (
          <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg">
            <p className="text-green-600 text-sm mb-2">
              Excel file converted to PDF successfully!
            </p>
            <a
              href={downloadUrl}
              download
              className="inline-block bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
            >
              Download PDF
            </a>
          </div>
        )}

        <button
          onClick={handleConvert}
          disabled={isProcessing || !file}
          className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
        >
          {isProcessing ? 'Converting to PDF...' : 'Convert to PDF'}
        </button>

        <div className="mt-4 text-sm text-gray-600 text-center">
          <p>
            Upload an Excel spreadsheet to convert it to PDF format.
          </p>
          <p className="mt-2 text-xs">
            Multiple worksheets will be converted to separate pages in the PDF.
          </p>
        </div>
      </div>
    </div>
  );
};

export default ExcelToPDF;