import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { 
  FileText, Scissors, Shield, BarChart3, 
  Zap, Lock, Smartphone, Gem, Heart,
  Mail, MessageCircle, Github, Twitter
} from 'lucide-react';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import MergePDFs from './pages/MergePDFs';
import SplitPDF from './pages/SplitPDF';
import RotatePDF from './pages/RotatePDF';
import WatermarkPDF from './pages/WatermarkPDF';
import ProtectPDF from './pages/ProtectPDF';
import PDFToImages from './pages/PDFToImages';
import ImagesToPDF from './pages/ImagesToPDF';
import PDFToWord from './pages/PDFToWord';
import WordToPDF from './pages/WordToPDF';
import ExcelToPDF from './pages/ExcelToPDF';

function App() {
  const currentYear = new Date().getFullYear();

  return (
    <Router>
        <div className="min-h-screen transition-colors duration-300">
          <Navbar />
          <main className="animate-fade-in">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/merge" element={<MergePDFs />} />
              <Route path="/split" element={<SplitPDF />} />
              <Route path="/rotate" element={<RotatePDF />} />
              <Route path="/watermark" element={<WatermarkPDF />} />
              <Route path="/protect" element={<ProtectPDF />} />
              <Route path="/pdf-to-images" element={<PDFToImages />} />
              <Route path="/images-to-pdf" element={<ImagesToPDF />} />
              <Route path="/pdf-to-word" element={<PDFToWord />} />
              <Route path="/word-to-pdf" element={<WordToPDF />} />
              <Route path="/excel-to-pdf" element={<ExcelToPDF />} />
            </Routes>
          </main>

        {/* Footer */}
        <footer className="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white mt-20 relative overflow-hidden">
          {/* Background decoration */}
          <div className="absolute inset-0">
            <div className="absolute top-0 left-1/4 w-64 h-64 bg-blue-500/5 rounded-full blur-3xl"></div>
            <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-purple-500/5 rounded-full blur-3xl"></div>
          </div>

          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              
              {/* Company Info */}
              <div className="lg:col-span-2">
                <div className="flex items-center space-x-3 mb-6">
                  <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
                    <FileText className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <span className="text-2xl font-bold">PDF Tools</span>
                    <div className="text-sm text-gray-400">Professional PDF Suite</div>
                  </div>
                </div>
                <p className="text-gray-300 mb-6 max-w-md leading-relaxed">
                  Professional PDF tools that work entirely in your browser. 
                  Fast, secure, and completely free to use. Transform your documents with ease.
                </p>
                
                {/* Feature highlights */}
                <div className="grid grid-cols-2 gap-3 mb-6">
                  <div className="flex items-center space-x-2 text-sm">
                    <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                    <span className="text-gray-300">Always Free</span>
                  </div>
                  <div className="flex items-center space-x-2 text-sm">
                    <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse"></div>
                    <span className="text-gray-300">Secure Processing</span>
                  </div>
                  <div className="flex items-center space-x-2 text-sm">
                    <div className="w-2 h-2 bg-purple-400 rounded-full animate-pulse"></div>
                    <span className="text-gray-300">No Registration</span>
                  </div>
                  <div className="flex items-center space-x-2 text-sm">
                    <div className="w-2 h-2 bg-orange-400 rounded-full animate-pulse"></div>
                    <span className="text-gray-300">Browser-Based</span>
                  </div>
                </div>

                {/* Social links */}
                <div className="flex space-x-4">
                  <a href="#" className="w-10 h-10 bg-gray-800 hover:bg-gray-700 rounded-lg flex items-center justify-center transition-colors duration-200 group">
                    <Twitter className="w-5 h-5 text-gray-400 group-hover:text-blue-400" />
                  </a>
                  <a href="#" className="w-10 h-10 bg-gray-800 hover:bg-gray-700 rounded-lg flex items-center justify-center transition-colors duration-200 group">
                    <Github className="w-5 h-5 text-gray-400 group-hover:text-white" />
                  </a>
                  <a href="#" className="w-10 h-10 bg-gray-800 hover:bg-gray-700 rounded-lg flex items-center justify-center transition-colors duration-200 group">
                    <Mail className="w-5 h-5 text-gray-400 group-hover:text-green-400" />
                  </a>
                  <a href="#" className="w-10 h-10 bg-gray-800 hover:bg-gray-700 rounded-lg flex items-center justify-center transition-colors duration-200 group">
                    <MessageCircle className="w-5 h-5 text-gray-400 group-hover:text-purple-400" />
                  </a>
                </div>
              </div>
              
              {/* Popular Tools */}
              <div>
                <h3 className="text-lg font-semibold mb-6 flex items-center">
                  <div className="w-1 h-6 bg-blue-500 rounded-full mr-3"></div>
                  Popular Tools
                </h3>
                <ul className="space-y-3">
                  <li>
                    <a href="/merge" className="flex items-center space-x-3 text-gray-300 hover:text-white transition-colors duration-200 group">
                      <FileText className="w-4 h-4 text-blue-400 group-hover:scale-110 transition-transform duration-200" />
                      <span>Merge PDFs</span>
                    </a>
                  </li>
                  <li>
                    <a href="/split" className="flex items-center space-x-3 text-gray-300 hover:text-white transition-colors duration-200 group">
                      <Scissors className="w-4 h-4 text-green-400 group-hover:scale-110 transition-transform duration-200" />
                      <span>Split PDF</span>
                    </a>
                  </li>
                  <li>
                    <a href="/protect" className="flex items-center space-x-3 text-gray-300 hover:text-white transition-colors duration-200 group">
                      <Shield className="w-4 h-4 text-red-400 group-hover:scale-110 transition-transform duration-200" />
                      <span>Protect PDF</span>
                    </a>
                  </li>
                  <li>
                    <a href="/word-to-pdf" className="flex items-center space-x-3 text-gray-300 hover:text-white transition-colors duration-200 group">
                      <BarChart3 className="w-4 h-4 text-purple-400 group-hover:scale-110 transition-transform duration-200" />
                      <span>Word to PDF</span>
                    </a>
                  </li>
                </ul>
              </div>
              
              {/* Features */}
              <div>
                <h3 className="text-lg font-semibold mb-6 flex items-center">
                  <div className="w-1 h-6 bg-purple-500 rounded-full mr-3"></div>
                  Why Choose Us
                </h3>
                <ul className="space-y-3">
                  <li className="flex items-center space-x-3 text-gray-300">
                    <div className="w-8 h-8 bg-blue-500/10 rounded-lg flex items-center justify-center">
                      <Zap className="w-4 h-4 text-blue-400" />
                    </div>
                    <span>Lightning Fast</span>
                  </li>
                  <li className="flex items-center space-x-3 text-gray-300">
                    <div className="w-8 h-8 bg-green-500/10 rounded-lg flex items-center justify-center">
                      <Lock className="w-4 h-4 text-green-400" />
                    </div>
                    <span>100% Secure</span>
                  </li>
                  <li className="flex items-center space-x-3 text-gray-300">
                    <div className="w-8 h-8 bg-purple-500/10 rounded-lg flex items-center justify-center">
                      <Smartphone className="w-4 h-4 text-purple-400" />
                    </div>
                    <span>Mobile Friendly</span>
                  </li>
                  <li className="flex items-center space-x-3 text-gray-300">
                    <div className="w-8 h-8 bg-orange-500/10 rounded-lg flex items-center justify-center">
                      <Gem className="w-4 h-4 text-orange-400" />
                    </div>
                    <span>Professional Quality</span>
                  </li>
                </ul>
              </div>
            </div>
            
            {/* Bottom section */}
            <div className="border-t border-gray-800/50 mt-12 pt-8">
              <div className="flex flex-col md:flex-row items-center justify-between space-y-4 md:space-y-0">
                <div className="text-sm text-gray-400 flex items-center">
                  <span>&copy; {currentYear} PDF Tools. All rights reserved. Built with</span>
                  <Heart className="w-4 h-4 text-red-400 mx-1 animate-pulse" />
                  <span>for productivity.</span>
                </div>
                
                {/* Quick stats */}
                <div className="flex items-center space-x-6 text-sm text-gray-400">
                  <div className="flex items-center space-x-1">
                    <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                    <span>10+ Tools</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                    <span>1M+ Files Processed</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <div className="w-2 h-2 bg-purple-400 rounded-full"></div>
                    <span>99.9% Uptime</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </Router>
  );
}

export default App;