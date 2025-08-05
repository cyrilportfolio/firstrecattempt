
// TypeScript definitions for Bank Reconciliation App

export interface BankTransaction {
  id: string;
  externalId?: string;
  date: string;
  description: string;
  amount: number;
  reference: string;
  balance?: number;
  sessionId?: string;
}

export interface LedgerTransaction {
  id: string;
  externalId?: string;
  date: string;
  description: string;
  amount: number;
  reference: string;
  account: string;
  type: 'DEBIT' | 'CREDIT';
  sessionId?: string;
}

export interface ReconciliationMatch {
  id: string;
  bankTransactionId: string;
  ledgerTransactionId: string;
  matchType: 'AUTO' | 'MANUAL' | 'SUGGESTED';
  confidenceScore: number;
  amountDifference?: number;
  dateDifference?: number;
  status: 'MATCHED' | 'DISPUTED' | 'CONFIRMED';
  sessionId: string;
  bankTransaction?: BankTransaction;
  ledgerTransaction?: LedgerTransaction;
}

export interface ReconciliationSession {
  id: string;
  name: string;
  description?: string;
  bankFileName?: string;
  ledgerFileName?: string;
  totalBankRecords: number;
  totalLedgerRecords: number;
  matchedRecords: number;
  status: 'IN_PROGRESS' | 'COMPLETED' | 'EXPORTED';
  createdAt: string;
  updatedAt: string;
}

export interface FileUploadResult {
  success: boolean;
  message: string;
  data?: BankTransaction[] | LedgerTransaction[];
  sessionId?: string;
}

export interface MatchingCriteria {
  amountTolerance: number;
  dateTolerance: number;
  requireExactReference: boolean;
  minimumConfidenceScore: number;
}

export interface ReconciliationSummary {
  totalBankTransactions: number;
  totalLedgerTransactions: number;
  matchedTransactions: number;
  unmatchedBankTransactions: number;
  unmatchedLedgerTransactions: number;
  matchingRate: number;
  totalAmountDifference: number;
}

export interface ExportOptions {
  format: 'CSV' | 'EXCEL' | 'PDF';
  includeMatched: boolean;
  includeUnmatched: boolean;
  includeDetails: boolean;
}

// UI Component Props
export interface GlassmorphismCardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
}

export interface FileUploadProps {
  onFileUploaded: (result: FileUploadResult) => void;
  acceptedTypes: string[];
  maxSize: number;
  label: string;
}

export interface TransactionTableProps {
  transactions: (BankTransaction | LedgerTransaction)[];
  type: 'bank' | 'ledger';
  onSelect?: (transaction: BankTransaction | LedgerTransaction) => void;
  selectedIds?: string[];
  showMatches?: boolean;
}

export interface MatchingInterfaceProps {
  bankTransactions: BankTransaction[];
  ledgerTransactions: LedgerTransaction[];
  matches: ReconciliationMatch[];
  onMatch: (bankId: string, ledgerId: string) => void;
  onUnmatch: (matchId: string) => void;
}
