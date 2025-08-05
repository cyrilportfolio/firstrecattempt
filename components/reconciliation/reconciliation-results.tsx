'use client';

import { ReconciliationMatch, BankTransaction, LedgerTransaction } from '@/lib/types';
import { GlassmorphismCard } from '@/components/ui/glassmorphism-card';
import { TransactionTable } from './transaction-table';
import { ReconciliationSummary } from './reconciliation-summary';

interface ReconciliationResultsProps {
  matches: ReconciliationMatch[];
  bankTransactions: BankTransaction[];
  ledgerTransactions: LedgerTransaction[];
}

export function ReconciliationResults({
  matches,
  bankTransactions,
  ledgerTransactions,
}: ReconciliationResultsProps) {
  const getUnmatchedBankTransactions = () => {
    const matchedIds = new Set(matches.map(m => m.bankTransactionId));
    return bankTransactions.filter(t => !matchedIds.has(t.id));
  };

  const getUnmatchedLedgerTransactions = () => {
    const matchedIds = new Set(matches.map(m => m.ledgerTransactionId));
    return ledgerTransactions.filter(t => !matchedIds.has(t.id));
  };

  return (
    <div className="space-y-8">
      <ReconciliationSummary
        totalBankTransactions={bankTransactions.length}
        totalLedgerTransactions={ledgerTransactions.length}
        matches={matches}
      />
      <GlassmorphismCard>
        <h3 className="text-lg font-semibold mb-4">Matched Transactions</h3>
        <TransactionTable
          transactions={matches.map(m => m.bankTransaction).filter(Boolean) as BankTransaction[]}
          type="bank"
          matches={matches}
          showMatches={true}
        />
      </GlassmorphismCard>
      <GlassmorphismCard>
        <h3 className="text-lg font-semibold mb-4">Unmatched Bank Transactions</h3>
        <TransactionTable
          transactions={getUnmatchedBankTransactions()}
          type="bank"
          showMatches={false}
        />
      </GlassmorphismCard>
      <GlassmorphismCard>
        <h3 className="text-lg font-semibold mb-4">Unmatched Ledger Transactions</h3>
        <TransactionTable
          transactions={getUnmatchedLedgerTransactions()}
          type="ledger"
          showMatches={false}
        />
      </GlassmorphismCard>
    </div>
  );
}
