
'use client';

import { useState, useEffect } from 'react';
import { GlassmorphismCard } from '@/components/ui/glassmorphism-card';
import { AnimatedCounter } from '@/components/ui/animated-counter';
import { TransactionTable } from './transaction-table';
import { MatchingEngine } from './matching-engine';
import { ReconciliationSummary } from './reconciliation-summary';
import { BankTransaction, LedgerTransaction, ReconciliationMatch } from '@/lib/types';
import { 
  Search, 
  Filter, 
  Zap, 
  MousePointer, 
  AlertTriangle, 
  CheckCircle,
  Settings,
  BarChart3
} from 'lucide-react';
import { toast } from 'sonner';

interface ReconciliationInterfaceProps {
  bankTransactions: BankTransaction[];
  ledgerTransactions: LedgerTransaction[];
  onComplete: (matches: ReconciliationMatch[]) => void;
}

export function ReconciliationInterface({
  bankTransactions,
  ledgerTransactions,
  onComplete
}: ReconciliationInterfaceProps) {
  const [matches, setMatches] = useState<ReconciliationMatch[]>([]);
  const [selectedBankIds, setSelectedBankIds] = useState<string[]>([]);
  const [selectedLedgerIds, setSelectedLedgerIds] = useState<string[]>([]);
  const [currentView, setCurrentView] = useState<'overview' | 'matching' | 'exceptions'>('overview');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'matched' | 'unmatched'>('all');
  const [isAutoMatching, setIsAutoMatching] = useState(false);

  // Auto-matching algorithm
  const performAutoMatching = () => {
    setIsAutoMatching(true);
    const newMatches: ReconciliationMatch[] = [];
    const matchedBankIds = new Set<string>();
    const matchedLedgerIds = new Set<string>();

    // Tolerance settings
    const amountTolerance = 5.0; // EUR
    const dateTolerance = 3; // days

    bankTransactions.forEach(bankTx => {
      if (matchedBankIds.has(bankTx.id)) return;

      ledgerTransactions.forEach(ledgerTx => {
        if (matchedLedgerIds.has(ledgerTx.id)) return;

        // Calculate match confidence
        let confidenceScore = 0;
        let amountDiff = Math.abs(Math.abs(bankTx.amount) - ledgerTx.amount);
        let dateDiff = Math.abs(
          new Date(bankTx.date).getTime() - new Date(ledgerTx.date).getTime()
        ) / (1000 * 60 * 60 * 24); // days

        // Amount matching (40% weight)
        if (amountDiff <= amountTolerance) {
          confidenceScore += 0.4 * (1 - amountDiff / amountTolerance);
        }

        // Date matching (30% weight)
        if (dateDiff <= dateTolerance) {
          confidenceScore += 0.3 * (1 - dateDiff / dateTolerance);
        }

        // Reference matching (30% weight)
        if (bankTx.reference === ledgerTx.reference) {
          confidenceScore += 0.3;
        } else if (bankTx.reference && ledgerTx.reference) {
          // Partial reference match
          const similarity = calculateStringSimilarity(bankTx.reference, ledgerTx.reference);
          confidenceScore += 0.15 * similarity;
        }

        // Create match if confidence is above threshold
        if (confidenceScore >= 0.7) {
          newMatches.push({
            id: `match_${bankTx.id}_${ledgerTx.id}`,
            bankTransactionId: bankTx.id,
            ledgerTransactionId: ledgerTx.id,
            matchType: 'AUTO',
            confidenceScore,
            amountDifference: amountDiff,
            dateDifference: Math.round(dateDiff),
            status: 'MATCHED',
            sessionId: bankTx.sessionId || '',
            bankTransaction: bankTx,
            ledgerTransaction: ledgerTx
          });

          matchedBankIds.add(bankTx.id);
          matchedLedgerIds.add(ledgerTx.id);
        }
      });
    });

    setMatches(newMatches);
    setIsAutoMatching(false);
    
    toast.success(`Auto-matching complete: ${newMatches.length} matches found`);
  };

  const calculateStringSimilarity = (str1: string, str2: string): number => {
    const longer = str1.length > str2.length ? str1 : str2;
    const shorter = str1.length > str2.length ? str2 : str1;
    
    if (longer.length === 0) return 1.0;
    
    const editDistance = levenshteinDistance(longer, shorter);
    return (longer.length - editDistance) / longer.length;
  };

  const levenshteinDistance = (str1: string, str2: string): number => {
    const matrix: number[][] = [];
    
    for (let i = 0; i <= str2.length; i++) {
      matrix[i] = [i];
    }
    
    for (let j = 0; j <= str1.length; j++) {
      matrix[0][j] = j;
    }
    
    for (let i = 1; i <= str2.length; i++) {
      for (let j = 1; j <= str1.length; j++) {
        if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
          matrix[i][j] = matrix[i - 1][j - 1];
        } else {
          matrix[i][j] = Math.min(
            matrix[i - 1][j - 1] + 1,
            matrix[i][j - 1] + 1,
            matrix[i - 1][j] + 1
          );
        }
      }
    }
    
    return matrix[str2.length][str1.length];
  };

  const handleManualMatch = () => {
    if (selectedBankIds.length !== 1 || selectedLedgerIds.length !== 1) {
      toast.error('Please select exactly one bank and one ledger transaction');
      return;
    }

    const bankId = selectedBankIds[0];
    const ledgerId = selectedLedgerIds[0];
    
    // Check if already matched
    const existingMatch = matches.find(
      m => m.bankTransactionId === bankId || m.ledgerTransactionId === ledgerId
    );
    
    if (existingMatch) {
      toast.error('One or both transactions are already matched');
      return;
    }

    const bankTx = bankTransactions.find(t => t.id === bankId);
    const ledgerTx = ledgerTransactions.find(t => t.id === ledgerId);

    if (!bankTx || !ledgerTx) {
      toast.error('Selected transactions not found');
      return;
    }

    const newMatch: ReconciliationMatch = {
      id: `manual_${bankId}_${ledgerId}`,
      bankTransactionId: bankId,
      ledgerTransactionId: ledgerId,
      matchType: 'MANUAL',
      confidenceScore: 1.0,
      amountDifference: Math.abs(Math.abs(bankTx.amount) - ledgerTx.amount),
      dateDifference: Math.abs(
        new Date(bankTx.date).getTime() - new Date(ledgerTx.date).getTime()
      ) / (1000 * 60 * 60 * 24),
      status: 'MATCHED',
      sessionId: bankTx.sessionId || '',
      bankTransaction: bankTx,
      ledgerTransaction: ledgerTx
    };

    setMatches([...matches, newMatch]);
    setSelectedBankIds([]);
    setSelectedLedgerIds([]);
    
    toast.success('Manual match created successfully');
  };

  const handleUnmatch = (matchId: string) => {
    setMatches(matches.filter(m => m.id !== matchId));
    toast.success('Match removed successfully');
  };

  const getUnmatchedBankTransactions = () => {
    const matchedIds = new Set(matches.map(m => m.bankTransactionId));
    return bankTransactions.filter(t => !matchedIds.has(t.id));
  };

  const getUnmatchedLedgerTransactions = () => {
    const matchedIds = new Set(matches.map(m => m.ledgerTransactionId));
    return ledgerTransactions.filter(t => !matchedIds.has(t.id));
  };

  const filteredBankTransactions = bankTransactions.filter(tx => {
    const matchesSearch = searchTerm === '' || 
      tx.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tx.reference.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (filterStatus === 'all') return matchesSearch;
    
    const isMatched = matches.some(m => m.bankTransactionId === tx.id);
    return matchesSearch && (filterStatus === 'matched' ? isMatched : !isMatched);
  });

  const filteredLedgerTransactions = ledgerTransactions.filter(tx => {
    const matchesSearch = searchTerm === '' || 
      tx.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tx.reference.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (filterStatus === 'all') return matchesSearch;
    
    const isMatched = matches.some(m => m.ledgerTransactionId === tx.id);
    return matchesSearch && (filterStatus === 'matched' ? isMatched : !isMatched);
  });

  return (
    <div className="space-y-8">
      {/* Summary Dashboard */}
      <ReconciliationSummary
        totalBankTransactions={bankTransactions.length}
        totalLedgerTransactions={ledgerTransactions.length}
        matches={matches}
      />

      {/* Navigation Tabs */}
      <GlassmorphismCard padding="sm">
        <div className="flex items-center justify-between">
          <div className="flex space-x-1">
            <button
              onClick={() => setCurrentView('overview')}
              className={`px-4 py-2 rounded-lg transition-colors ${
                currentView === 'overview' 
                  ? 'bg-blue-100 text-blue-600' 
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Overview
            </button>
            <button
              onClick={() => setCurrentView('matching')}
              className={`px-4 py-2 rounded-lg transition-colors ${
                currentView === 'matching' 
                  ? 'bg-blue-100 text-blue-600' 
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Matching Interface
            </button>
            <button
              onClick={() => setCurrentView('exceptions')}
              className={`px-4 py-2 rounded-lg transition-colors ${
                currentView === 'exceptions' 
                  ? 'bg-blue-100 text-blue-600' 
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Exceptions
            </button>
          </div>

          <div className="flex items-center space-x-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search transactions..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="glass-input pl-10 pr-4 py-2 rounded-lg w-64"
              />
            </div>

            {/* Filter */}
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as any)}
              className="glass-input px-4 py-2 rounded-lg"
            >
              <option value="all">All Transactions</option>
              <option value="matched">Matched Only</option>
              <option value="unmatched">Unmatched Only</option>
            </select>
          </div>
        </div>
      </GlassmorphismCard>

      {currentView === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <GlassmorphismCard>
            <h3 className="text-lg font-semibold mb-4">Bank Transactions</h3>
            <TransactionTable
              transactions={filteredBankTransactions}
              type="bank"
              selectedIds={selectedBankIds}
              onSelect={(tx) => {
                setSelectedBankIds(prev => 
                  prev.includes(tx.id) 
                    ? prev.filter(id => id !== tx.id)
                    : [...prev, tx.id]
                );
              }}
              matches={matches}
            />
          </GlassmorphismCard>

          <GlassmorphismCard>
            <h3 className="text-lg font-semibold mb-4">Ledger Transactions</h3>
            <TransactionTable
              transactions={filteredLedgerTransactions}
              type="ledger"
              selectedIds={selectedLedgerIds}
              onSelect={(tx) => {
                setSelectedLedgerIds(prev => 
                  prev.includes(tx.id) 
                    ? prev.filter(id => id !== tx.id)
                    : [...prev, tx.id]
                );
              }}
              matches={matches}
            />
          </GlassmorphismCard>
        </div>
      )}

      {currentView === 'matching' && (
        <MatchingEngine
          bankTransactions={getUnmatchedBankTransactions()}
          ledgerTransactions={getUnmatchedLedgerTransactions()}
          matches={matches}
          onMatch={handleManualMatch}
          onUnmatch={handleUnmatch}
          selectedBankIds={selectedBankIds}
          selectedLedgerIds={selectedLedgerIds}
          onBankSelect={setSelectedBankIds}
          onLedgerSelect={setSelectedLedgerIds}
        />
      )}

      {currentView === 'exceptions' && (
        <div className="space-y-6">
          <GlassmorphismCard>
            <h3 className="text-lg font-semibold mb-4 flex items-center">
              <AlertTriangle className="w-5 h-5 text-yellow-500 mr-2" />
              Unmatched Bank Transactions
            </h3>
            <TransactionTable
              transactions={getUnmatchedBankTransactions()}
              type="bank"
              showMatches={false}
            />
          </GlassmorphismCard>

          <GlassmorphismCard>
            <h3 className="text-lg font-semibold mb-4 flex items-center">
              <AlertTriangle className="w-5 h-5 text-yellow-500 mr-2" />
              Unmatched Ledger Transactions
            </h3>
            <TransactionTable
              transactions={getUnmatchedLedgerTransactions()}
              type="ledger"
              showMatches={false}
            />
          </GlassmorphismCard>
        </div>
      )}

      {/* Action Buttons */}
      <GlassmorphismCard>
        <div className="flex items-center justify-between">
          <div className="flex space-x-4">
            <button
              onClick={performAutoMatching}
              disabled={isAutoMatching}
              className="glass-button px-6 py-3 rounded-lg inline-flex items-center space-x-2 hover:scale-105 transition-transform disabled:opacity-50"
            >
              <Zap className="w-5 h-5" />
              <span>{isAutoMatching ? 'Auto-Matching...' : 'Auto-Match'}</span>
            </button>

            <button
              onClick={handleManualMatch}
              disabled={selectedBankIds.length !== 1 || selectedLedgerIds.length !== 1}
              className="glass-button px-6 py-3 rounded-lg inline-flex items-center space-x-2 hover:scale-105 transition-transform disabled:opacity-50"
            >
              <MousePointer className="w-5 h-5" />
              <span>Manual Match</span>
            </button>

            <button className="glass-button px-6 py-3 rounded-lg inline-flex items-center space-x-2 hover:scale-105 transition-transform">
              <Settings className="w-5 h-5" />
              <span>Bulk Operations</span>
            </button>
          </div>

          <button
            onClick={() => onComplete(matches)}
            disabled={matches.length === 0}
            className="glass-button px-8 py-3 rounded-lg inline-flex items-center space-x-2 hover:scale-105 transition-transform disabled:opacity-50 bg-green-100 text-green-700"
          >
            <CheckCircle className="w-5 h-5" />
            <span>Complete Reconciliation</span>
          </button>
        </div>
      </GlassmorphismCard>
    </div>
  );
}
