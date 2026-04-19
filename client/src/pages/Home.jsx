import { Link } from 'react-router-dom';
import { useState } from 'react';
import { 
  FileText, Scissors, RotateCw, Droplets, Shield, 
  Image, Camera, FileEdit, BarChart3,
  Settings, TrendingUp, Globe, CheckCircle, 
  Zap, Lock, Gem 
} from 'lucide-react';

const Home = () => {
  const [hoveredTool, setHoveredTool] = useState(null);

  const tools = [
    {
      name: 'Merge PDFs',
      path: '/merge',
      description: 'Combine multiple PDF files into one document',
      icon: FileText,
      color: 'from-blue-500 to-blue-600',
      features: ['Multiple files', 'Custom order', 'Fast processing']
    },
    {
      name: 'Split PDF',
      path: '/split',
      description: 'Extract specific pages from a PDF file',
      icon: Scissors,
      color: 'from-green-500 to-green-600',
      features: ['Page ranges', 'Individual pages', 'Batch processing']
    },
    {
      name: 'Rotate PDF',
      path: '/rotate',
      description: 'Rotate pages in your PDF document',
      icon: RotateCw,
      color: 'from-purple-500 to-purple-600',
      features: ['Any angle', 'Batch rotate', 'Preview mode']
    },
    {
      name: 'Add Watermark',
      path: '/watermark',
      description: 'Add text watermarks to your PDF pages',
      icon: Droplets,
      color: 'from-cyan-500 to-cyan-600',
      features: ['Custom text', 'Positioning', 'Transparency']
    },
    {
      name: 'Protect PDF',
      path: '/protect',
      description: 'Add password protection to your PDF files',
      icon: Shield,
      color: 'from-red-500 to-red-600',
      features: ['Strong encryption', 'User permissions', 'Secure access']
    },
    {
      name: 'PDF to Images',
      path: '/pdf-to-images',
      description: 'Convert PDF pages to image files',
      icon: Image,
      color: 'from-orange-500 to-orange-600',
      features: ['High quality', 'Multiple formats', 'Batch export']
    },
    {
      name: 'Images to PDF',
      path: '/images-to-pdf',
      description: 'Create PDF from multiple image files',
      icon: Camera,
      color: 'from-pink-500 to-pink-600',
      features: ['Auto-arrange', 'Resize options', 'Quality control']
    },
    {
      name: 'PDF to Word',
      path: '/pdf-to-word',
      description: 'Convert PDF files to editable Word documents',
      icon: FileEdit,
      color: 'from-indigo-500 to-indigo-600',
      features: ['Editable format', 'Layout preserved', 'Text extraction']
    },
    {
      name: 'Word to PDF',
      path: '/word-to-pdf',
      description: 'Convert Word documents to PDF format',
      icon: FileText,
      color: 'from-teal-500 to-teal-600',
      features: ['Format retention', 'Font support', 'Quick conversion']
    },
    {
      name: 'Excel to PDF',
      path: '/excel-to-pdf',
      description: 'Convert Excel spreadsheets to PDF format',
      icon: BarChart3,
      color: 'from-emerald-500 to-emerald-600',
      features: ['Multi-sheet', 'Table format', 'Data integrity']
    },
  ];

  const stats = [
    { label: 'Tools Available', value: '10+', icon: Settings },
    { label: 'Files Processed', value: '1M+', icon: TrendingUp },
    { label: 'Users Worldwide', value: '100K+', icon: Globe },
    { label: 'Success Rate', value: '99.9%', icon: CheckCircle }
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <div className="relative overflow-hidden bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800">
        <div className="absolute inset-0 bg-black/20"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center">
          <div className="animate-fade-in">
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold text-white mb-6 leading-tight">
              Professional
              <span className="block bg-gradient-to-r from-yellow-400 to-orange-500 bg-clip-text text-transparent">
                PDF Tools
              </span>
            </h1>
            <p className="text-xl md:text-2xl text-blue-100 mb-8 max-w-3xl mx-auto leading-relaxed">
              Transform, edit, and manage your PDF files with our comprehensive suite of professional tools
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Link
                to="/merge"
                className="bg-white text-blue-700 px-8 py-4 rounded-xl font-semibold text-lg hover:bg-blue-50 transition-all duration-200 shadow-lg hover:shadow-xl animate-pulse-hover"
              >
                Start Now - It's Free
              </Link>
              <div className="flex items-center space-x-2 text-blue-100">
                <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
                <span className="text-sm">No registration required</span>
              </div>
            </div>
          </div>
        </div>
        
        {/* Decorative elements */}
        <div className="absolute top-1/4 left-10 w-72 h-72 bg-blue-400/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-1/4 right-10 w-96 h-96 bg-purple-400/10 rounded-full blur-3xl"></div>
      </div>

      {/* Stats Section */}
      <div className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => {
              const IconComponent = stat.icon;
              return (
                <div key={index} className="text-center animate-fade-in glass-card p-6">
                  <div className="flex justify-center mb-3">
                    <div className="w-12 h-12 bg-blue-500/20 rounded-xl flex items-center justify-center">
                      <IconComponent className="w-6 h-6 text-blue-600" />
                    </div>
                  </div>
                  <div className="text-3xl font-bold text-primary mb-1" style={{color: 'var(--text-primary)'}}>{stat.value}</div>
                  <div className="text-sm" style={{color: 'var(--text-secondary)'}}>{stat.label}</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Tools Grid Section */}
      <div className="bg-gray-50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Choose Your Tool
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Select from our comprehensive collection of PDF tools, each designed for specific tasks
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {tools.map((tool, index) => {
              const IconComponent = tool.icon;
              return (
                <Link
                  key={tool.path}
                  to={tool.path}
                  onMouseEnter={() => setHoveredTool(index)}
                  onMouseLeave={() => setHoveredTool(null)}
                  className="group block animate-fade-in"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <div className="relative glass-card hover:shadow-2xl transition-all duration-300 overflow-hidden card-hover">
                    {/* Gradient background on hover */}
                    <div className={`absolute inset-0 bg-gradient-to-br ${tool.color} opacity-0 group-hover:opacity-10 transition-opacity duration-300`}></div>
                    
                    <div className="relative p-6">
                      {/* Icon */}
                      <div className="flex items-center justify-center w-16 h-16 mb-4 mx-auto">
                        <div className={`w-full h-full rounded-xl bg-gradient-to-br ${tool.color} flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                          <IconComponent className="w-8 h-8 text-white" />
                        </div>
                      </div>
                      
                      {/* Content */}
                      <div className="text-center">
                        <h3 className="text-xl font-bold mb-2 group-hover:text-blue-600 transition-colors duration-200" style={{color: 'var(--text-primary)'}}>
                          {tool.name}
                        </h3>
                        <p className="text-sm mb-4 leading-relaxed" style={{color: 'var(--text-secondary)'}}>
                          {tool.description}
                        </p>
                        
                        {/* Features - shown on hover */}
                        <div className={`transition-all duration-300 ${
                          hoveredTool === index ? 'opacity-100 max-h-20' : 'opacity-0 max-h-0 overflow-hidden'
                        }`}>
                          <div className="border-t pt-3 mt-3" style={{borderColor: 'var(--border-primary)'}}>
                            <div className="flex flex-wrap gap-1 justify-center">
                              {tool.features.map((feature, idx) => (
                                <span
                                  key={idx}
                                  className={`text-xs px-2 py-1 rounded-full bg-gradient-to-r ${tool.color} text-white`}
                                >
                                  {feature}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Hover indicator */}
                      <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                        <div className="w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center">
                          <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                          </svg>
                        </div>
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4" style={{color: 'var(--text-primary)'}}>
              Why Choose Our PDF Tools?
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center p-8 glass-card">
              <div className="w-16 h-16 bg-blue-500 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <Zap className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-bold mb-4" style={{color: 'var(--text-primary)'}}>Lightning Fast</h3>
              <p style={{color: 'var(--text-secondary)'}}>Process your PDFs in seconds with our optimized algorithms and modern infrastructure.</p>
            </div>

            <div className="text-center p-8 glass-card">
              <div className="w-16 h-16 bg-green-500 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <Lock className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-bold mb-4" style={{color: 'var(--text-primary)'}}>100% Secure</h3>
              <p style={{color: 'var(--text-secondary)'}}>Your files are processed locally and automatically deleted. We never store your data.</p>
            </div>

            <div className="text-center p-8 glass-card">
              <div className="w-16 h-16 bg-purple-500 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <Gem className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-bold mb-4" style={{color: 'var(--text-primary)'}}>Professional Quality</h3>
              <p style={{color: 'var(--text-secondary)'}}>Enterprise-grade tools with professional results for all your PDF needs.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;