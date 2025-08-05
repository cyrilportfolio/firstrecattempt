
'use client';

import { useState } from 'react';
import { ArrowLeft, Upload, Download, Settings, Play, BarChart3 } from 'lucide-react';
import Link from 'next/link';
import { GlassmorphismCard } from '@/components/ui/glassmorphism-card';
import { FileUpload } from '@/components/ui/file-upload';
import { ExportButton } from '@/components/ui/export-button';
import { ReconciliationInterface } from '@/components/reconciliation/reconciliation-interface';
import { ReconciliationResults } from '@/components/reconciliation/reconciliation-results';
import { BankTransaction, LedgerTransaction, ReconciliationMatch } from '@/lib/types';
import { toast } from 'sonner';

export default function ReconciliationPage() {
  const [bankTransactions, setBankTransactions] = useState<BankTransaction[]>([]);
  const [ledgerTransactions, setLedgerTransactions] = useState<LedgerTransaction[]>([]);
  const [matches, setMatches] = useState<ReconciliationMatch[]>([]);
  const [currentStep, setCurrentStep] = useState<'upload' | 'reconcile' | 'results'>('upload');
  const [sessionId] = useState(() => `session_${Date.now()}`);

  const parseCSV = (content: string, type: 'bank' | 'ledger'): BankTransaction[] | LedgerTransaction[] => {
    const lines = content.split('\n').filter(line => line.trim());
    const headers = lines[0].split(',');
    const data = lines.slice(1);

    if (type === 'bank') {
      return data.map((line, index) => {
        const values = line.split(',');
        return {
          id: values[0]?.replace(/"/g, '') || `bank_${index}`,
          externalId: values[0]?.replace(/"/g, ''),
          date: values[1]?.replace(/"/g, '') || '',
          description: values[2]?.replace(/"/g, '') || '',
          amount: parseFloat(values[3]) || 0,
          reference: values[4]?.replace(/"/g, '') || '',
          balance: parseFloat(values[5]) || 0,
          sessionId
        } as BankTransaction;
      });
    } else {
      return data.map((line, index) => {
        const values = line.split(',');
        return {
          id: values[0]?.replace(/"/g, '') || `ledger_${index}`,
          externalId: values[0]?.replace(/"/g, ''),
          date: values[1]?.replace(/"/g, '') || '',
          description: values[2]?.replace(/"/g, '') || '',
          amount: parseFloat(values[3]) || 0,
          reference: values[4]?.replace(/"/g, '') || '',
          account: values[5]?.replace(/"/g, '') || '',
          type: (values[6]?.replace(/"/g, '') as 'DEBIT' | 'CREDIT') || 'DEBIT',
          sessionId
        } as LedgerTransaction;
      });
    }
  };

  const handleBankFileUpload = (file: File, content: string) => {
    try {
      const transactions = parseCSV(content, 'bank') as BankTransaction[];
      setBankTransactions(transactions);
      toast.success(`Bank statement uploaded: ${transactions.length} transactions`);
    } catch (error) {
      toast.error('Failed to parse bank statement file');
      console.error('Parse error:', error);
    }
  };

  const handleLedgerFileUpload = (file: File, content: string) => {
    try {
      const transactions = parseCSV(content, 'ledger') as LedgerTransaction[];
      setLedgerTransactions(transactions);
      toast.success(`Ledger uploaded: ${transactions.length} transactions`);
    } catch (error) {
      toast.error('Failed to parse ledger file');
      console.error('Parse error:', error);
    }
  };

  const canProceed = bankTransactions.length > 0 && ledgerTransactions.length > 0;

  const loadSampleData = async () => {
    try {
      // Load sample bank statement
      const bankResponse = await fetch('/sample-data/bank-statement-sample.csv');
      const bankContent = await bankResponse.text();
      const bankTxs = parseCSV(bankContent, 'bank') as BankTransaction[];
      setBankTransactions(bankTxs);

      // Load sample ledger
      const ledgerResponse = await fetch('/sample-data/ledger-sample.csv');
      const ledgerContent = await ledgerResponse.text();
      const ledgerTxs = parseCSV(ledgerContent, 'ledger') as LedgerTransaction[];
      setLedgerTransactions(ledgerTxs);

      toast.success('Sample data loaded successfully!');
    } catch (error) {
      toast.error('Failed to load sample data');
      console.error('Sample data error:', error);
    }
  };

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="glass-header sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-4">
              <Link 
                href="/"
                className="flex items-center space-x-2 text-gray-700 hover:text-blue-600 transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
                <span>Back to Home</span>
              </Link>
              <div className="w-px h-6 bg-gray-300"></div>
              <h1 className="text-xl font-bold text-gray-900">Bank Reconciliation</h1>
            </div>
            <div className="flex items-center space-x-4">
              <button 
                onClick={() => {
                  toast.info('Settings panel will open in a future version');
                }}
                className="flex items-center space-x-2 text-gray-700 hover:text-blue-600 transition-colors"
              >
                <Settings className="w-5 h-5" />
                <span className="hidden md:inline">Settings</span>
              </button>
              <ExportButton
                matches={matches}
                bankTransactions={bankTransactions}
                ledgerTransactions={ledgerTransactions}
                sessionName="reconciliation_session"
              />
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-center space-x-8">
            <div className={`flex items-center space-x-2 ${currentStep === 'upload' ? 'text-blue-600' : 'text-gray-400'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${currentStep === 'upload' ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}>
                1
              </div>
              <span className="font-medium">Upload Files</span>
            </div>
            <div className="w-16 h-px bg-gray-300"></div>
            <div className={`flex items-center space-x-2 ${currentStep === 'reconcile' ? 'text-blue-600' : 'text-gray-400'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${currentStep === 'reconcile' ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}>
                2
              </div>
              <span className="font-medium">Reconcile</span>
            </div>
            <div className="w-16 h-px bg-gray-300"></div>
            <div className={`flex items-center space-x-2 ${currentStep === 'results' ? 'text-blue-600' : 'text-gray-400'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${currentStep === 'results' ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}>
                3
              </div>
              <span className="font-medium">Results</span>
            </div>
          </div>
        </div>

        {currentStep === 'upload' && (
          <div className="space-y-8">
            {/* File Upload Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <FileUpload
                onFileUploaded={handleBankFileUpload}
                acceptedTypes={['.csv', '.txt']}
                maxSize={10 * 1024 * 1024} // 10MB
                label="Bank Statement"
              />
              
              <FileUpload
                onFileUploaded={handleLedgerFileUpload}
                acceptedTypes={['.csv', '.txt']}
                maxSize={10 * 1024 * 1024} // 10MB
                label="Company Ledger"
              />
            </div>

            {/* Sample Data Option */}
            <GlassmorphismCard className="text-center">
              <h3 className="text-lg font-semibold mb-4">Or Try with Sample Data</h3>
              <p className="text-gray-600 mb-6">
                Load pre-configured demo data with 100 bank transactions and 100 ledger entries 
                (80% matching rate) to explore the reconciliation features.
              </p>
              <button
                onClick={loadSampleData}
                className="glass-button px-8 py-3 rounded-lg inline-flex items-center space-x-2 hover:scale-105 transition-transform"
              >
                <BarChart3 className="w-5 h-5" />
                <span>Load Sample Data</span>
              </button>
            </GlassmorphismCard>

            {/* File Status */}
            {(bankTransactions.length > 0 || ledgerTransactions.length > 0) && (
              <GlassmorphismCard>
                <h3 className="text-lg font-semibold mb-4">File Status</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center justify-between p-4 bg-white/20 rounded-lg">
                    <span>Bank Statement:</span>
                    <span className={`font-semibold ${bankTransactions.length > 0 ? 'text-green-600' : 'text-gray-400'}`}>
                      {bankTransactions.length > 0 ? `${bankTransactions.length} transactions` : 'Not uploaded'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-4 bg-white/20 rounded-lg">
                    <span>Company Ledger:</span>
                    <span className={`font-semibold ${ledgerTransactions.length > 0 ? 'text-green-600' : 'text-gray-400'}`}>
                      {ledgerTransactions.length > 0 ? `${ledgerTransactions.length} transactions` : 'Not uploaded'}
                    </span>
                  </div>
                </div>
              </GlassmorphismCard>
            )}

            {/* Proceed Button */}
            {canProceed && (
              <div className="text-center">
                <button
                  onClick={() => setCurrentStep('reconcile')}
                  className="glass-button px-12 py-4 rounded-xl text-lg font-semibold text-gray-900 hover:text-blue-600 transition-all duration-200 hover:scale-105 inline-flex items-center space-x-3"
                >
                  <Play className="w-6 h-6" />
                  <span>Start Reconciliation</span>
                </button>
              </div>
            )}
          </div>
        )}

        {currentStep === 'reconcile' && canProceed && (
          <ReconciliationInterface
            bankTransactions={bankTransactions}
            ledgerTransactions={ledgerTransactions}
            onComplete={(matches) => {
              setMatches(matches);
              setCurrentStep('results');
            }}
          />
        )}

        {currentStep === 'results' && (
          <div className="space-y-8">
            <GlassmorphismCard className="text-center" padding="lg">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                Reconciliation Complete!
              </h2>
              <p className="text-gray-600 mb-8">
                Your reconciliation has been processed. Review the results and export your reports.
              </p>
              <div className="flex justify-center space-x-4">
                <button
                  onClick={() => setCurrentStep('reconcile')}
                  className="glass-button px-6 py-3 rounded-lg"
                >
                  Back to Matching
                </button>
                <ExportButton
                  matches={matches}
                  bankTransactions={bankTransactions}
                  ledgerTransactions={ledgerTransactions}
                  sessionName="reconciliation_session"
                />
              </div>
            </GlassmorphismCard>
            <ReconciliationResults
              matches={matches}
              bankTransactions={bankTransactions}
              ledgerTransactions={ledgerTransactions}
            />
          </div>
        )}
      </div>
    </div>
  );
}
