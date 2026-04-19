import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  Home, FileText, Scissors, RotateCw, Droplets, Shield, 
  Image, Camera, FileEdit, BarChart3, Menu, X, 
  MoreHorizontal 
} from 'lucide-react';

const Navbar = () => {
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const tools = [
    { name: 'Home', path: '/', icon: Home },
    { name: 'Merge PDFs', path: '/merge', icon: FileText },
    { name: 'Split PDF', path: '/split', icon: Scissors },
    { name: 'Rotate PDF', path: '/rotate', icon: RotateCw },
    { name: 'Add Watermark', path: '/watermark', icon: Droplets },
    { name: 'Protect PDF', path: '/protect', icon: Shield },
    { name: 'PDF to Images', path: '/pdf-to-images', icon: Image },
    { name: 'Images to PDF', path: '/images-to-pdf', icon: Camera },
    { name: 'PDF to Word', path: '/pdf-to-word', icon: FileEdit },
    { name: 'Word to PDF', path: '/word-to-pdf', icon: FileText },
    { name: 'Excel to PDF', path: '/excel-to-pdf', icon: BarChart3 },
  ];

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link 
            to="/" 
            className="flex items-center space-x-3 text-gray-900 hover:text-blue-600 transition-colors duration-200 group"
          >
            <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center group-hover:bg-blue-600 transition-colors duration-200">
              <FileText className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="text-xl font-bold tracking-tight">PDF Tools</span>
              <div className="text-xs text-gray-500">Professional PDF Suite</div>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center space-x-2">
            {tools.slice(0, 6).map((tool) => {
              const IconComponent = tool.icon;
              return (
                <Link
                  key={tool.path}
                  to={tool.path}
                  className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                    location.pathname === tool.path
                      ? 'bg-blue-500 text-white shadow-md'
                      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                  }`}
                >
                  <IconComponent className="w-4 h-4" />
                  <span className="hidden xl:inline">{tool.name}</span>
                </Link>
              );
            })}
            
            {/* More dropdown for additional tools */}
            <div className="relative group">
              <button className="flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-all duration-200">
                <MoreHorizontal className="w-4 h-4" />
                <span className="hidden xl:inline">More</span>
              </button>
              
              {/* Dropdown Menu */}
              <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                <div className="py-2">
                  {tools.slice(6).map((tool) => {
                    const IconComponent = tool.icon;
                    return (
                      <Link
                        key={tool.path}
                        to={tool.path}
                        className={`flex items-center space-x-3 px-4 py-2 text-sm transition-colors duration-200 ${
                          location.pathname === tool.path
                            ? 'bg-blue-50 text-blue-600 border-r-2 border-blue-500'
                            : 'text-gray-700 hover:text-gray-900 hover:bg-gray-50'
                        }`}
                      >
                        <IconComponent className="w-4 h-4" />
                        <span>{tool.name}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            </div>

          </div>

          {/* Mobile controls */}
          <div className="lg:hidden flex items-center space-x-2">
            
            {/* Mobile menu button */}
            <button
              onClick={toggleMenu}
              className="flex items-center justify-center w-10 h-10 rounded-lg bg-gray-100 hover:bg-gray-200 transition-colors duration-200 text-gray-600"
            >
              {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Menu */}
        <div className={`lg:hidden transition-all duration-300 ease-in-out ${
          isMenuOpen 
            ? 'max-h-screen opacity-100 pb-4' 
            : 'max-h-0 opacity-0 overflow-hidden'
        }`}>
          <div className="pt-2 space-y-1 border-t border-gray-200">
            {tools.map((tool) => {
              const IconComponent = tool.icon;
              return (
                <Link
                  key={tool.path}
                  to={tool.path}
                  onClick={() => setIsMenuOpen(false)}
                  className={`flex items-center space-x-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 ${
                    location.pathname === tool.path
                      ? 'bg-blue-500 text-white shadow-md'
                      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                  }`}
                >
                  <IconComponent className="w-5 h-5" />
                  <span>{tool.name}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;