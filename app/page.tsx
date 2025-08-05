
'use client';

import Link from 'next/link';
import { ArrowRight, Upload, Zap, BarChart3, Download, Shield, Clock, CheckCircle } from 'lucide-react';
import { GlassmorphismCard } from '@/components/ui/glassmorphism-card';
import { AnimatedCounter } from '@/components/ui/animated-counter';

export default function HomePage() {
  return (
    <div className="min-h-screen">
      {/* Navigation Header */}
      <header className="glass-header sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center">
                <BarChart3 className="w-5 h-5 text-white" />
              </div>
              <h1 className="text-xl font-bold text-gray-900">The Ledger Company</h1>
            </div>
            <nav className="hidden md:flex space-x-8">
              <Link href="#features" className="text-gray-700 hover:text-blue-600 transition-colors">
                Features
              </Link>
              <Link href="#demo" className="text-gray-700 hover:text-blue-600 transition-colors">
                Demo Data
              </Link>
              <Link href="#contact" className="text-gray-700 hover:text-blue-600 transition-colors">
                Contact
              </Link>
            </nav>
            <Link 
              href="/reconciliation" 
              className="glass-button px-6 py-2 rounded-lg text-sm font-medium text-gray-900 hover:text-blue-600 transition-colors"
            >
              Start Reconciliation
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="pt-20 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center animate-slide-in-top">
            <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
              Professional Bank
              <span className="block text-blue-600">Reconciliation</span>
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
              Streamline your financial operations with our advanced reconciliation platform. 
              Automated matching, intelligent discrepancy detection, and comprehensive reporting 
              for accounting professionals in Luxembourg and beyond.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link 
                href="/reconciliation"
                className="glass-button px-8 py-4 rounded-xl text-lg font-semibold text-gray-900 hover:text-blue-600 transition-all duration-200 hover:scale-105 inline-flex items-center justify-center space-x-2"
              >
                <span>Start Reconciliation</span>
                <ArrowRight className="w-5 h-5" />
              </Link>
              <button 
                onClick={() => {
                  document.getElementById('demo')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="glass-card px-8 py-4 rounded-xl text-lg font-semibold text-gray-700 hover:text-gray-900 transition-colors inline-flex items-center justify-center space-x-2"
              >
                <span>View Demo Data</span>
                <BarChart3 className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <GlassmorphismCard className="text-center animate-slide-in-left" padding="lg">
              <div className="text-3xl font-bold text-blue-600 mb-2">
                <AnimatedCounter value={99.8} decimals={1} suffix="%" />
              </div>
              <p className="text-gray-600 font-medium">Accuracy Rate</p>
            </GlassmorphismCard>
            
            <GlassmorphismCard className="text-center animate-slide-in-left" padding="lg">
              <div className="text-3xl font-bold text-green-600 mb-2">
                <AnimatedCounter value={85} suffix="%" />
              </div>
              <p className="text-gray-600 font-medium">Time Savings</p>
            </GlassmorphismCard>
            
            <GlassmorphismCard className="text-center animate-slide-in-left" padding="lg">
              <div className="text-3xl font-bold text-purple-600 mb-2">
                <AnimatedCounter value={1000} suffix="+" />
              </div>
              <p className="text-gray-600 font-medium">Transactions/Min</p>
            </GlassmorphismCard>
            
            <GlassmorphismCard className="text-center animate-slide-in-left" padding="lg">
              <div className="text-3xl font-bold text-orange-600 mb-2">
                <AnimatedCounter value={24} suffix="/7" />
              </div>
              <p className="text-gray-600 font-medium">Available</p>
            </GlassmorphismCard>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 bg-white/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Advanced Reconciliation Features
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Comprehensive tools designed for financial professionals who demand accuracy and efficiency
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <GlassmorphismCard hover className="group animate-fade-in">
              <div className="flex items-center mb-4">
                <div className="w-12 h-12 rounded-lg bg-blue-100 flex items-center justify-center mr-4 group-hover:scale-110 transition-transform">
                  <Zap className="w-6 h-6 text-blue-600" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900">Auto-Matching</h3>
              </div>
              <p className="text-gray-600">
                Intelligent algorithm matches transactions based on amount, date, and reference with configurable tolerance levels.
              </p>
            </GlassmorphismCard>

            <GlassmorphismCard hover className="group animate-fade-in">
              <div className="flex items-center mb-4">
                <div className="w-12 h-12 rounded-lg bg-green-100 flex items-center justify-center mr-4 group-hover:scale-110 transition-transform">
                  <Upload className="w-6 h-6 text-green-600" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900">File Processing</h3>
              </div>
              <p className="text-gray-600">
                Support for CSV and Excel formats with automatic validation and parsing of bank statements and ledger files.
              </p>
            </GlassmorphismCard>

            <GlassmorphismCard hover className="group animate-fade-in">
              <div className="flex items-center mb-4">
                <div className="w-12 h-12 rounded-lg bg-purple-100 flex items-center justify-center mr-4 group-hover:scale-110 transition-transform">
                  <BarChart3 className="w-6 h-6 text-purple-600" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900">Advanced Analytics</h3>
              </div>
              <p className="text-gray-600">
                Comprehensive reports and visualizations showing match rates, discrepancies, and reconciliation status.
              </p>
            </GlassmorphismCard>

            <GlassmorphismCard hover className="group animate-fade-in">
              <div className="flex items-center mb-4">
                <div className="w-12 h-12 rounded-lg bg-red-100 flex items-center justify-center mr-4 group-hover:scale-110 transition-transform">
                  <Shield className="w-6 h-6 text-red-600" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900">Exception Handling</h3>
              </div>
              <p className="text-gray-600">
                Sophisticated discrepancy detection with flagging, categorization, and resolution workflows.
              </p>
            </GlassmorphismCard>

            <GlassmorphismCard hover className="group animate-fade-in">
              <div className="flex items-center mb-4">
                <div className="w-12 h-12 rounded-lg bg-yellow-100 flex items-center justify-center mr-4 group-hover:scale-110 transition-transform">
                  <Clock className="w-6 h-6 text-yellow-600" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900">Bulk Operations</h3>
              </div>
              <p className="text-gray-600">
                Process multiple transactions simultaneously with batch matching, filtering, and bulk approval features.
              </p>
            </GlassmorphismCard>

            <GlassmorphismCard hover className="group animate-fade-in">
              <div className="flex items-center mb-4">
                <div className="w-12 h-12 rounded-lg bg-indigo-100 flex items-center justify-center mr-4 group-hover:scale-110 transition-transform">
                  <Download className="w-6 h-6 text-indigo-600" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900">Export & Reporting</h3>
              </div>
              <p className="text-gray-600">
                Generate detailed reconciliation reports in multiple formats with audit trails and summary statistics.
              </p>
            </GlassmorphismCard>
          </div>
        </div>
      </section>

      {/* Demo Data Section */}
      <section id="demo" className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Pre-loaded Demo Data
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Experience the platform with realistic sample data representing one month of transactions
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <GlassmorphismCard className="text-center" padding="lg">
              <h3 className="text-2xl font-bold text-gray-900 mb-4">Bank Statement</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Total Transactions:</span>
                  <span className="font-semibold">
                    <AnimatedCounter value={100} />
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Period:</span>
                  <span className="font-semibold">January 2024</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Currency:</span>
                  <span className="font-semibold">EUR (€)</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Starting Balance:</span>
                  <span className="font-semibold amount-positive">€25,000.00</span>
                </div>
              </div>
              <Link 
                href="/sample-data/bank-statement-sample.csv"
                className="glass-button px-6 py-3 rounded-lg mt-6 inline-flex items-center space-x-2"
                download
              >
                <Download className="w-4 h-4" />
                <span>Download Sample</span>
              </Link>
            </GlassmorphismCard>

            <GlassmorphismCard className="text-center" padding="lg">
              <h3 className="text-2xl font-bold text-gray-900 mb-4">Company Ledger</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Total Transactions:</span>
                  <span className="font-semibold">
                    <AnimatedCounter value={100} />
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Matching Rate:</span>
                  <span className="font-semibold amount-positive">
                    <AnimatedCounter value={80} suffix="%" />
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Accounts:</span>
                  <span className="font-semibold">
                    <AnimatedCounter value={10} />
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Transaction Types:</span>
                  <span className="font-semibold">Credit & Debit</span>
                </div>
              </div>
              <Link 
                href="/sample-data/ledger-sample.csv"
                className="glass-button px-6 py-3 rounded-lg mt-6 inline-flex items-center space-x-2"
                download
              >
                <Download className="w-4 h-4" />
                <span>Download Sample</span>
              </Link>
            </GlassmorphismCard>
          </div>

          <div className="text-center mt-12">
            <Link 
              href="/reconciliation"
              className="glass-button px-12 py-4 rounded-xl text-lg font-semibold text-gray-900 hover:text-blue-600 transition-all duration-200 hover:scale-105 inline-flex items-center space-x-3"
            >
              <CheckCircle className="w-6 h-6" />
              <span>Try Reconciliation with Demo Data</span>
              <ArrowRight className="w-6 h-6" />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 glass-header border-t">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center space-x-3 mb-4 md:mb-0">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center">
                <BarChart3 className="w-5 h-5 text-white" />
              </div>
              <span className="text-lg font-semibold text-gray-900">The Ledger Company</span>
            </div>
            <div className="flex space-x-8">
              <Link href="/reconciliation" className="text-gray-600 hover:text-blue-600 transition-colors">
                Reconciliation
              </Link>
              <Link href="#features" className="text-gray-600 hover:text-blue-600 transition-colors">
                Features
              </Link>
              <Link href="#demo" className="text-gray-600 hover:text-blue-600 transition-colors">
                Demo Data
              </Link>
            </div>
          </div>
          <div className="text-center text-gray-500 text-sm mt-8">
            © 2024 The Ledger Company. Professional Bank Reconciliation Software for Luxembourg & Beyond.
          </div>
        </div>
      </footer>
    </div>
  );
}
