
'use client';

import { useState } from 'react';
import { GlassmorphismCard } from '@/components/ui/glassmorphism-card';
import { TransactionTable } from './transaction-table';
import { BankTransaction, LedgerTransaction, ReconciliationMatch } from '@/lib/types';
import { 
  ArrowLeftRight, 
  Settings, 
  Trash2, 
  Eye, 
  Target,
  Zap,
  Search,
  Filter
} from 'lucide-react';
import { toast } from 'sonner';

interface MatchingEngineProps {
  bankTransactions: BankTransaction[];
  ledgerTransactions: LedgerTransaction[];
  matches: ReconciliationMatch[];
  onMatch: () => void;
  onUnmatch: (matchId: string) => void;
  selectedBankIds: string[];
  selectedLedgerIds: string[];
  onBankSelect: (ids: string[]) => void;
  onLedgerSelect: (ids: string[]) => void;
}

interface MatchingCriteria {
  amountTolerance: number;
  dateTolerance: number;
  requireExactReference: boolean;
  minimumConfidenceScore: number;
}

export function MatchingEngine({
  bankTransactions,
  ledgerTransactions,
  matches,
  onMatch,
  onUnmatch,
  selectedBankIds,
  selectedLedgerIds,
  onBankSelect,
  onLedgerSelect
}: MatchingEngineProps) {
  const [showSettings, setShowSettings] = useState(false);
  const [matchingCriteria, setMatchingCriteria] = useState<MatchingCriteria>({
    amountTolerance: 5.0,
    dateTolerance: 3,
    requireExactReference: false,
    minimumConfidenceScore: 0.7
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);

  const findPotentialMatches = (transaction: BankTransaction | LedgerTransaction, type: 'bank' | 'ledger') => {
    const targetTransactions = type === 'bank' ? ledgerTransactions : bankTransactions;
    const suggestions: Array<{
      transaction: BankTransaction | LedgerTransaction;
      score: number;
      reasons: string[];
    }> = [];

    targetTransactions.forEach(target => {
      const reasons: string[] = [];
      let score = 0;

      // Amount matching
      const amountDiff = Math.abs(Math.abs(transaction.amount) - Math.abs(target.amount));
      if (amountDiff <= matchingCriteria.amountTolerance) {
        score += 0.4 * (1 - amountDiff / matchingCriteria.amountTolerance);
        reasons.push(`Amount match (±€${amountDiff.toFixed(2)})`);
      }

      // Date matching
      const dateDiff = Math.abs(
        new Date(transaction.date).getTime() - new Date(target.date).getTime()
      ) / (1000 * 60 * 60 * 24);
      
      if (dateDiff <= matchingCriteria.dateTolerance) {
        score += 0.3 * (1 - dateDiff / matchingCriteria.dateTolerance);
        reasons.push(`Date match (${Math.round(dateDiff)} days apart)`);
      }

      // Reference matching
      if (transaction.reference === target.reference) {
        score += 0.3;
        reasons.push('Exact reference match');
      } else if (transaction.reference && target.reference) {
        const similarity = calculateStringSimilarity(transaction.reference, target.reference);
        if (similarity > 0.8) {
          score += 0.15 * similarity;
          reasons.push(`Similar reference (${Math.round(similarity * 100)}%)`);
        }
      }

      // Description similarity
      const descSimilarity = calculateStringSimilarity(
        transaction.description.toLowerCase(), 
        target.description.toLowerCase()
      );
      if (descSimilarity > 0.6) {
        score += 0.1 * descSimilarity;
        reasons.push(`Similar description (${Math.round(descSimilarity * 100)}%)`);
      }

      if (score >= matchingCriteria.minimumConfidenceScore && reasons.length > 0) {
        suggestions.push({
          transaction: target,
          score,
          reasons
        });
      }
    });

    return suggestions.sort((a, b) => b.score - a.score).slice(0, 5);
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

  const handleBulkMatch = () => {
    if (selectedBankIds.length !== selectedLedgerIds.length) {
      toast.error('Please select equal numbers of bank and ledger transactions');
      return;
    }

    if (selectedBankIds.length === 0) {
      toast.error('Please select transactions to match');
      return;
    }

    // For simplicity, match them in order
    // In a real application, you might want more sophisticated pairing logic
    selectedBankIds.forEach((bankId, index) => {
      const ledgerId = selectedLedgerIds[index];
      if (ledgerId) {
        // Here you would typically call your matching API
        // For now, we'll just call onMatch for each pair
        onMatch();
      }
    });

    // Clear selections
    onBankSelect([]);
    onLedgerSelect([]);
    
    toast.success(`Bulk matched ${selectedBankIds.length} transaction pairs`);
  };

  const filteredBankTransactions = bankTransactions.filter(tx =>
    searchTerm === '' || 
    tx.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
    tx.reference.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredLedgerTransactions = ledgerTransactions.filter(tx =>
    searchTerm === '' || 
    tx.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
    tx.reference.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Matching Controls */}
      <GlassmorphismCard>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">Matching Controls</h3>
          <div className="flex space-x-2">
            <button
              onClick={() => setShowSettings(!showSettings)}
              className="glass-button p-2 rounded-lg"
            >
              <Settings className="w-5 h-5" />
            </button>
            <button
              onClick={() => setShowSuggestions(!showSuggestions)}
              className="glass-button p-2 rounded-lg"
            >
              <Target className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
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

            {/* Selection Info */}
            <div className="text-sm text-gray-600">
              Bank: {selectedBankIds.length} selected • Ledger: {selectedLedgerIds.length} selected
            </div>
          </div>

          <div className="flex space-x-2">
            <button
              onClick={handleBulkMatch}
              disabled={selectedBankIds.length === 0 || selectedLedgerIds.length === 0}
              className="glass-button px-4 py-2 rounded-lg inline-flex items-center space-x-2 disabled:opacity-50"
            >
              <ArrowLeftRight className="w-4 h-4" />
              <span>Bulk Match</span>
            </button>

            <button
              onClick={() => {
                onBankSelect([]);
                onLedgerSelect([]);
              }}
              className="glass-button px-4 py-2 rounded-lg inline-flex items-center space-x-2"
            >
              <Trash2 className="w-4 h-4" />
              <span>Clear Selection</span>
            </button>
          </div>
        </div>

        {/* Matching Settings */}
        {showSettings && (
          <div className="mt-6 p-4 bg-white/20 rounded-lg">
            <h4 className="font-semibold mb-4">Matching Criteria</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Amount Tolerance (€)</label>
                <input
                  type="number"
                  value={matchingCriteria.amountTolerance}
                  onChange={(e) => setMatchingCriteria({
                    ...matchingCriteria,
                    amountTolerance: parseFloat(e.target.value) || 0
                  })}
                  className="glass-input w-full px-3 py-2 rounded"
                  step="0.1"
                  min="0"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-1">Date Tolerance (days)</label>
                <input
                  type="number"
                  value={matchingCriteria.dateTolerance}
                  onChange={(e) => setMatchingCriteria({
                    ...matchingCriteria,
                    dateTolerance: parseInt(e.target.value) || 0
                  })}
                  className="glass-input w-full px-3 py-2 rounded"
                  min="0"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-1">Min Confidence (%)</label>
                <input
                  type="number"
                  value={matchingCriteria.minimumConfidenceScore * 100}
                  onChange={(e) => setMatchingCriteria({
                    ...matchingCriteria,
                    minimumConfidenceScore: (parseFloat(e.target.value) || 0) / 100
                  })}
                  className="glass-input w-full px-3 py-2 rounded"
                  min="0"
                  max="100"
                />
              </div>
              
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="exactReference"
                  checked={matchingCriteria.requireExactReference}
                  onChange={(e) => setMatchingCriteria({
                    ...matchingCriteria,
                    requireExactReference: e.target.checked
                  })}
                  className="mr-2"
                />
                <label htmlFor="exactReference" className="text-sm">Exact Reference Required</label>
              </div>
            </div>
          </div>
        )}
      </GlassmorphismCard>

      {/* Transaction Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Bank Transactions */}
        <GlassmorphismCard>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">
              Unmatched Bank Transactions ({filteredBankTransactions.length})
            </h3>
            <button
              onClick={() => onBankSelect(filteredBankTransactions.map(t => t.id))}
              className="text-sm text-blue-600 hover:text-blue-800"
            >
              Select All
            </button>
          </div>
          <TransactionTable
            transactions={filteredBankTransactions}
            type="bank"
            selectedIds={selectedBankIds}
            onSelect={(tx) => {
              onBankSelect(
                selectedBankIds.includes(tx.id)
                  ? selectedBankIds.filter(id => id !== tx.id)
                  : [...selectedBankIds, tx.id]
              );
            }}
            showMatches={false}
          />
        </GlassmorphismCard>

        {/* Ledger Transactions */}
        <GlassmorphismCard>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">
              Unmatched Ledger Transactions ({filteredLedgerTransactions.length})
            </h3>
            <button
              onClick={() => onLedgerSelect(filteredLedgerTransactions.map(t => t.id))}
              className="text-sm text-blue-600 hover:text-blue-800"
            >
              Select All
            </button>
          </div>
          <TransactionTable
            transactions={filteredLedgerTransactions}
            type="ledger"
            selectedIds={selectedLedgerIds}
            onSelect={(tx) => {
              onLedgerSelect(
                selectedLedgerIds.includes(tx.id)
                  ? selectedLedgerIds.filter(id => id !== tx.id)
                  : [...selectedLedgerIds, tx.id]
              );
            }}
            showMatches={false}
          />
        </GlassmorphismCard>
      </div>

      {/* Match Suggestions */}
      {showSuggestions && selectedBankIds.length === 1 && (
        <GlassmorphismCard>
          <h3 className="text-lg font-semibold mb-4 flex items-center">
            <Target className="w-5 h-5 mr-2" />
            Match Suggestions for Selected Transaction
          </h3>
          
          {(() => {
            const selectedBank = bankTransactions.find(t => t.id === selectedBankIds[0]);
            if (!selectedBank) return null;
            
            const suggestions = findPotentialMatches(selectedBank, 'bank');
            
            if (suggestions.length === 0) {
              return (
                <p className="text-gray-600 text-center py-4">
                  No potential matches found for the selected transaction.
                </p>
              );
            }
            
            return (
              <div className="space-y-3">
                {suggestions.map((suggestion, index) => (
                  <div 
                    key={suggestion.transaction.id}
                    className="flex items-center justify-between p-4 bg-white/20 rounded-lg hover:bg-white/30 transition-colors"
                  >
                    <div className="flex-1">
                      <div className="flex items-center space-x-4">
                        <div className="text-sm">
                          <div className="font-medium">{suggestion.transaction.description}</div>
                          <div className="text-gray-600">
                            {suggestion.transaction.reference} • 
                            €{suggestion.transaction.amount.toFixed(2)} • 
                            {new Date(suggestion.transaction.date).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-1 mt-2">
                        {suggestion.reasons.map((reason, idx) => (
                          <span key={idx} className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                            {reason}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <div className="text-right">
                        <div className="text-sm font-semibold text-green-600">
                          {Math.round(suggestion.score * 100)}% match
                        </div>
                      </div>
                      <button
                        onClick={() => {
                          onLedgerSelect([suggestion.transaction.id]);
                          onMatch();
                        }}
                        className="glass-button px-3 py-2 rounded text-sm"
                      >
                        Match
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            );
          })()}
        </GlassmorphismCard>
      )}

      {/* Current Matches */}
      {matches.length > 0 && (
        <GlassmorphismCard>
          <h3 className="text-lg font-semibold mb-4">Current Matches ({matches.length})</h3>
          <div className="space-y-3">
            {matches.map((match) => (
              <div key={match.id} className="flex items-center justify-between p-4 bg-green-50/20 rounded-lg">
                <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <div className="text-sm font-medium">Bank Transaction</div>
                    <div className="text-sm text-gray-600">
                      {match.bankTransaction?.description} • 
                      €{match.bankTransaction?.amount.toFixed(2)}
                    </div>
                  </div>
                  <div>
                    <div className="text-sm font-medium">Ledger Transaction</div>
                    <div className="text-sm text-gray-600">
                      {match.ledgerTransaction?.description} • 
                      €{match.ledgerTransaction?.amount.toFixed(2)}
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="text-right">
                    <div className="text-sm font-semibold text-green-600">
                      {Math.round(match.confidenceScore * 100)}%
                    </div>
                    <div className="text-xs text-gray-500">{match.matchType}</div>
                  </div>
                  <button
                    onClick={() => onUnmatch(match.id)}
                    className="text-red-600 hover:text-red-800"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </GlassmorphismCard>
      )}
    </div>
  );
}
