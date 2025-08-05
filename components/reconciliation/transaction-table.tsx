
'use client';

import { useState } from 'react';
import { BankTransaction, LedgerTransaction, ReconciliationMatch } from '@/lib/types';
import { CheckCircle, XCircle, Clock, ChevronUp, ChevronDown } from 'lucide-react';
import { GlassmorphismCard } from '@/components/ui/glassmorphism-card';

interface TransactionTableProps {
  transactions: (BankTransaction | LedgerTransaction)[];
  type: 'bank' | 'ledger';
  selectedIds?: string[];
  onSelect?: (transaction: BankTransaction | LedgerTransaction) => void;
  matches?: ReconciliationMatch[];
  showMatches?: boolean;
}

type SortField = 'date' | 'amount' | 'description' | 'reference';
type SortDirection = 'asc' | 'desc';

export function TransactionTable({
  transactions,
  type,
  selectedIds = [],
  onSelect,
  matches = [],
  showMatches = true
}: TransactionTableProps) {
  const [sortField, setSortField] = useState<SortField>('date');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const isMatched = (transactionId: string): boolean => {
    return matches.some(match => 
      match.bankTransactionId === transactionId || 
      match.ledgerTransactionId === transactionId
    );
  };

  const getMatchInfo = (transactionId: string): ReconciliationMatch | null => {
    return matches.find(match => 
      match.bankTransactionId === transactionId || 
      match.ledgerTransactionId === transactionId
    ) || null;
  };

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const sortedTransactions = [...transactions].sort((a, b) => {
    let aValue: any;
    let bValue: any;

    switch (sortField) {
      case 'date':
        aValue = new Date(a.date);
        bValue = new Date(b.date);
        break;
      case 'amount':
        aValue = a.amount;
        bValue = b.amount;
        break;
      case 'description':
        aValue = a.description.toLowerCase();
        bValue = b.description.toLowerCase();
        break;
      case 'reference':
        aValue = a.reference.toLowerCase();
        bValue = b.reference.toLowerCase();
        break;
      default:
        return 0;
    }

    if (aValue < bValue) return sortDirection === 'asc' ? -1 : 1;
    if (aValue > bValue) return sortDirection === 'asc' ? 1 : -1;
    return 0;
  });

  const totalPages = Math.ceil(sortedTransactions.length / itemsPerPage);
  const paginatedTransactions = sortedTransactions.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const formatAmount = (amount: number): string => {
    return `€${amount.toFixed(2)}`;
  };

  const formatDate = (date: string): string => {
    return new Date(date).toLocaleDateString('en-GB');
  };

  const SortButton = ({ field, children }: { field: SortField; children: React.ReactNode }) => (
    <button
      onClick={() => handleSort(field)}
      className="flex items-center space-x-1 hover:text-blue-600 transition-colors"
    >
      <span>{children}</span>
      {sortField === field && (
        sortDirection === 'asc' ? 
          <ChevronUp className="w-4 h-4" /> : 
          <ChevronDown className="w-4 h-4" />
      )}
    </button>
  );

  return (
    <div className="space-y-4">
      {/* Table Container */}
      <div className="financial-table">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                {onSelect && (
                  <th className="w-12">
                    <input
                      type="checkbox"
                      className="rounded"
                      onChange={(e) => {
                        if (e.target.checked) {
                          paginatedTransactions.forEach(tx => onSelect(tx));
                        } else {
                          // Clear all selections for this page
                          paginatedTransactions.forEach(tx => {
                            if (selectedIds.includes(tx.id)) {
                              onSelect(tx);
                            }
                          });
                        }
                      }}
                    />
                  </th>
                )}
                <th>
                  <SortButton field="date">Date</SortButton>
                </th>
                <th>
                  <SortButton field="description">Description</SortButton>
                </th>
                <th>
                  <SortButton field="amount">Amount</SortButton>
                </th>
                <th>
                  <SortButton field="reference">Reference</SortButton>
                </th>
                {type === 'ledger' && (
                  <>
                    <th>Account</th>
                    <th>Type</th>
                  </>
                )}
                {type === 'bank' && <th>Balance</th>}
                {showMatches && <th>Status</th>}
              </tr>
            </thead>
            <tbody>
              {paginatedTransactions.map((transaction) => {
                const isSelected = selectedIds.includes(transaction.id);
                const matched = isMatched(transaction.id);
                const matchInfo = getMatchInfo(transaction.id);

                return (
                  <tr
                    key={transaction.id}
                    className={`${isSelected ? 'bg-blue-50/20' : ''} ${matched ? 'bg-green-50/10' : ''}`}
                  >
                    {onSelect && (
                      <td>
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => onSelect(transaction)}
                          className="rounded"
                        />
                      </td>
                    )}
                    <td>{formatDate(transaction.date)}</td>
                    <td className="max-w-xs truncate" title={transaction.description}>
                      {transaction.description}
                    </td>
                    <td>
                      <span className={transaction.amount > 0 ? 'amount-positive' : 'amount-negative'}>
                        {formatAmount(transaction.amount)}
                      </span>
                    </td>
                    <td>{transaction.reference}</td>
                    
                    {type === 'ledger' && (
                      <>
                        <td className="text-sm text-gray-600">
                          {(transaction as LedgerTransaction).account}
                        </td>
                        <td>
                          <span className={`status-badge ${
                            (transaction as LedgerTransaction).type === 'CREDIT' 
                              ? 'bg-green-100 text-green-800' 
                              : 'bg-red-100 text-red-800'
                          }`}>
                            {(transaction as LedgerTransaction).type}
                          </span>
                        </td>
                      </>
                    )}
                    
                    {type === 'bank' && (
                      <td>
                        <span className="text-sm text-gray-600">
                          {formatAmount((transaction as BankTransaction).balance || 0)}
                        </span>
                      </td>
                    )}
                    
                    {showMatches && (
                      <td>
                        {matched ? (
                          <div className="flex items-center space-x-1">
                            <CheckCircle className="w-4 h-4 text-green-500" />
                            <span className="text-xs text-green-600">
                              {matchInfo?.matchType} ({Math.round((matchInfo?.confidenceScore || 0) * 100)}%)
                            </span>
                          </div>
                        ) : (
                          <div className="flex items-center space-x-1">
                            <Clock className="w-4 h-4 text-yellow-500" />
                            <span className="text-xs text-yellow-600">Unmatched</span>
                          </div>
                        )}
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <div className="text-sm text-gray-600">
            Showing {(currentPage - 1) * itemsPerPage + 1} to{' '}
            {Math.min(currentPage * itemsPerPage, transactions.length)} of{' '}
            {transactions.length} transactions
          </div>
          
          <div className="flex space-x-2">
            <button
              onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
              className="glass-button px-3 py-2 rounded disabled:opacity-50"
            >
              Previous
            </button>
            
            {/* Page numbers */}
            <div className="flex space-x-1">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`px-3 py-2 rounded transition-colors ${
                    currentPage === page
                      ? 'bg-blue-600 text-white'
                      : 'glass-button hover:bg-blue-100'
                  }`}
                >
                  {page}
                </button>
              ))}
            </div>
            
            <button
              onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage === totalPages}
              className="glass-button px-3 py-2 rounded disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Transaction Count */}
      <div className="text-center text-sm text-gray-600">
        Total: {transactions.length} transactions
        {showMatches && ` • Matched: ${matches.length} • Unmatched: ${transactions.length - matches.length}`}
      </div>
    </div>
  );
}
