
'use client';

import { useState } from 'react';
import { Download, FileText, Table, File } from 'lucide-react';
import { GlassmorphismCard } from './glassmorphism-card';
import { exportToCSV } from '@/lib/utils';
import { ReconciliationMatch } from '@/lib/types';
import { toast } from 'sonner';

interface ExportButtonProps {
  matches: ReconciliationMatch[];
  bankTransactions: any[];
  ledgerTransactions: any[];
  sessionName?: string;
}

export function ExportButton({ 
  matches, 
  bankTransactions, 
  ledgerTransactions,
  sessionName = 'reconciliation'
}: ExportButtonProps) {
  const [showOptions, setShowOptions] = useState(false);

  const exportMatches = () => {
    try {
      const exportData = matches.map(match => ({
        'Match ID': match.id,
        'Bank Transaction ID': match.bankTransactionId,
        'Ledger Transaction ID': match.ledgerTransactionId,
        'Bank Description': match.bankTransaction?.description || '',
        'Ledger Description': match.ledgerTransaction?.description || '',
        'Bank Amount': match.bankTransaction?.amount || 0,
        'Ledger Amount': match.ledgerTransaction?.amount || 0,
        'Amount Difference': match.amountDifference || 0,
        'Date Difference (days)': match.dateDifference || 0,
        'Confidence Score': Math.round((match.confidenceScore || 0) * 100),
        'Match Type': match.matchType,
        'Status': match.status,
        'Bank Date': match.bankTransaction?.date || '',
        'Ledger Date': match.ledgerTransaction?.date || '',
        'Bank Reference': match.bankTransaction?.reference || '',
        'Ledger Reference': match.ledgerTransaction?.reference || ''
      }));

      exportToCSV(exportData, `${sessionName}_matches_${new Date().toISOString().split('T')[0]}.csv`);
      toast.success('Matches exported successfully');
    } catch (error) {
      toast.error('Failed to export matches');
      console.error('Export error:', error);
    }
  };

  const exportUnmatchedBank = () => {
    try {
      const matchedBankIds = new Set(matches.map(m => m.bankTransactionId));
      const unmatchedBank = bankTransactions.filter(tx => !matchedBankIds.has(tx.id));
      
      const exportData = unmatchedBank.map(tx => ({
        'Transaction ID': tx.id,
        'Date': tx.date,
        'Description': tx.description,
        'Amount': tx.amount,
        'Reference': tx.reference,
        'Balance': tx.balance || 0
      }));

      exportToCSV(exportData, `${sessionName}_unmatched_bank_${new Date().toISOString().split('T')[0]}.csv`);
      toast.success('Unmatched bank transactions exported successfully');
    } catch (error) {
      toast.error('Failed to export unmatched bank transactions');
      console.error('Export error:', error);
    }
  };

  const exportUnmatchedLedger = () => {
    try {
      const matchedLedgerIds = new Set(matches.map(m => m.ledgerTransactionId));
      const unmatchedLedger = ledgerTransactions.filter(tx => !matchedLedgerIds.has(tx.id));
      
      const exportData = unmatchedLedger.map(tx => ({
        'Transaction ID': tx.id,
        'Date': tx.date,
        'Description': tx.description,
        'Amount': tx.amount,
        'Reference': tx.reference,
        'Account': tx.account,
        'Type': tx.type
      }));

      exportToCSV(exportData, `${sessionName}_unmatched_ledger_${new Date().toISOString().split('T')[0]}.csv`);
      toast.success('Unmatched ledger transactions exported successfully');
    } catch (error) {
      toast.error('Failed to export unmatched ledger transactions');
      console.error('Export error:', error);
    }
  };

  const exportSummaryReport = () => {
    try {
      const totalMatches = matches.length;
      const totalBankTransactions = bankTransactions.length;
      const totalLedgerTransactions = ledgerTransactions.length;
      const matchingRate = (totalMatches / Math.max(totalBankTransactions, totalLedgerTransactions)) * 100;
      
      const highConfidenceMatches = matches.filter(m => m.confidenceScore >= 0.9).length;
      const mediumConfidenceMatches = matches.filter(m => m.confidenceScore >= 0.7 && m.confidenceScore < 0.9).length;
      const lowConfidenceMatches = matches.filter(m => m.confidenceScore < 0.7).length;
      
      const totalAmountDifference = matches.reduce((sum, m) => sum + (m.amountDifference || 0), 0);
      const averageConfidence = matches.length > 0 ? 
        matches.reduce((sum, m) => sum + m.confidenceScore, 0) / matches.length : 0;

      const summaryData = [{
        'Session Name': sessionName,
        'Export Date': new Date().toISOString().split('T')[0],
        'Total Bank Transactions': totalBankTransactions,
        'Total Ledger Transactions': totalLedgerTransactions,
        'Total Matches': totalMatches,
        'Matching Rate (%)': Math.round(matchingRate * 100) / 100,
        'High Confidence Matches (90%+)': highConfidenceMatches,
        'Medium Confidence Matches (70-90%)': mediumConfidenceMatches,
        'Low Confidence Matches (<70%)': lowConfidenceMatches,
        'Average Confidence (%)': Math.round(averageConfidence * 10000) / 100,
        'Total Amount Difference (EUR)': Math.round(totalAmountDifference * 100) / 100,
        'Unmatched Bank Transactions': totalBankTransactions - totalMatches,
        'Unmatched Ledger Transactions': totalLedgerTransactions - totalMatches
      }];

      exportToCSV(summaryData, `${sessionName}_summary_${new Date().toISOString().split('T')[0]}.csv`);
      toast.success('Summary report exported successfully');
    } catch (error) {
      toast.error('Failed to export summary report');
      console.error('Export error:', error);
    }
  };

  return (
    <div className="relative">
      <button
        onClick={() => setShowOptions(!showOptions)}
        className="glass-button px-6 py-3 rounded-lg inline-flex items-center space-x-2 hover:scale-105 transition-transform"
      >
        <Download className="w-5 h-5" />
        <span>Export Results</span>
      </button>

      {showOptions && (
        <div className="absolute top-full right-0 mt-2 w-64 z-50">
          <GlassmorphismCard padding="sm">
            <div className="space-y-2">
              <button
                onClick={() => {
                  exportMatches();
                  setShowOptions(false);
                }}
                className="w-full text-left px-3 py-2 rounded hover:bg-white/20 transition-colors flex items-center space-x-2"
              >
                <FileText className="w-4 h-4" />
                <span>Export Matches</span>
              </button>
              
              <button
                onClick={() => {
                  exportUnmatchedBank();
                  setShowOptions(false);
                }}
                className="w-full text-left px-3 py-2 rounded hover:bg-white/20 transition-colors flex items-center space-x-2"
              >
                <Table className="w-4 h-4" />
                <span>Export Unmatched Bank</span>
              </button>
              
              <button
                onClick={() => {
                  exportUnmatchedLedger();
                  setShowOptions(false);
                }}
                className="w-full text-left px-3 py-2 rounded hover:bg-white/20 transition-colors flex items-center space-x-2"
              >
                <Table className="w-4 h-4" />
                <span>Export Unmatched Ledger</span>
              </button>
              
              <button
                onClick={() => {
                  exportSummaryReport();
                  setShowOptions(false);
                }}
                className="w-full text-left px-3 py-2 rounded hover:bg-white/20 transition-colors flex items-center space-x-2"
              >
                <File className="w-4 h-4" />
                <span>Export Summary Report</span>
              </button>
            </div>
          </GlassmorphismCard>
        </div>
      )}
    </div>
  );
}
