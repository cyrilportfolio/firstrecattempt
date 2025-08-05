
// Generate sample CSV data for bank reconciliation demo
const fs = require('fs');
const path = require('path');

function generateBankStatement() {
  const transactions = [];
  let balance = 25000; // Starting balance in EUR
  
  const descriptions = [
    'Salary Payment - John Doe',
    'Office Rent - Q1 2024',
    'Electricity Bill - January',
    'Software License - Adobe',
    'Client Payment - ABC Corp',
    'Bank Transfer - Supplier',
    'ATM Withdrawal',
    'Insurance Premium',
    'Telecommunication Services',
    'Office Supplies - Staples',
    'Marketing Campaign - Google',
    'Consulting Fee - Expert Co',
    'Equipment Purchase',
    'Travel Expenses',
    'Legal Services - Law Firm',
    'Accounting Software',
    'Website Hosting',
    'Professional Development',
    'Utilities - Water & Gas',
    'Cleaning Services'
  ];

  const amounts = [
    3500, -1200, -150, -299, 5200, -850, -200, -180, -89, -156,
    -450, 2800, -1500, -350, -750, -99, -25, -200, -120, -80,
    4200, -300, -45, -167, 6800, -920, -100, -220, -78, -134,
    -380, 3200, -1800, -420, -680, -110, -35, -180, -95, -65,
    5500, -400, -67, -189, 7200, -1100, -150, -240, -88, -145,
    -500, 2900, -2200, -480, -720, -125, -40, -160, -105, -75,
    4800, -350, -78, -198, 6500, -980, -130, -260, -92, -156,
    -420, 3100, -1900, -520, -760, -140, -45, -190, -115, -85,
    5800, -380, -89, -210, 7800, -1050, -170, -280, -98, -167,
    -480, 3300, -2100, -560, -800, -155, -50, -170, -125, -95
  ];

  for (let i = 0; i < 40; i++) {
    const randomDays = Math.floor(Math.random() * 30);
    const transactionDate = new Date('2024-01-01');
    transactionDate.setDate(transactionDate.getDate() + randomDays);
    
    const amount = amounts[i];
    balance += amount;
    
    transactions.push({
      id: `BANK_${String(i + 1).padStart(3, '0')}`,
      date: transactionDate.toISOString().split('T')[0],
      description: descriptions[i % descriptions.length],
      amount,
      reference: `REF${String(1000 + i)}`,
      balance: Math.round(balance * 100) / 100
    });
  }

  return transactions.sort((a, b) => new Date(a.date) - new Date(b.date));
}

function generateLedger(bankTransactions) {
  const ledgerTransactions = [];
  
  const accounts = [
    'Bank Account - Main',
    'Accounts Receivable',
    'Accounts Payable',
    'Office Expenses',
    'Salary Expenses',
    'Utilities Expenses',
    'Professional Services',
    'Marketing Expenses',
    'Equipment Assets',
    'Revenue - Services'
  ];

  // Create matching transactions (80% match rate)
  const matchingIndices = new Set();
  while (matchingIndices.size < 32) {
    matchingIndices.add(Math.floor(Math.random() * 40));
  }

  // Add matching transactions with slight variations
  bankTransactions.forEach((bankTx, index) => {
    if (matchingIndices.has(index)) {
      // Small date variation (0-2 days difference)
      const dateVariation = Math.floor(Math.random() * 3);
      const ledgerDate = new Date(bankTx.date);
      ledgerDate.setDate(ledgerDate.getDate() + dateVariation);
      
      // Small amount variation (0-5 EUR difference)
      const amountVariation = (Math.random() - 0.5) * 10;
      const ledgerAmount = Math.round((bankTx.amount + amountVariation) * 100) / 100;
      
      ledgerTransactions.push({
        id: `LED_${String(index + 1).padStart(3, '0')}`,
        date: ledgerDate.toISOString().split('T')[0],
        description: bankTx.description,
        amount: Math.abs(ledgerAmount),
        reference: bankTx.reference,
        account: accounts[Math.floor(Math.random() * accounts.length)],
        type: ledgerAmount > 0 ? 'CREDIT' : 'DEBIT'
      });
    }
  });

  // Add 8 unmatched ledger transactions
  const unmatchedDescriptions = [
    'Petty Cash Expense',
    'Bank Fees',
    'Interest Income',
    'Currency Exchange',
    'Returned Check Fee',
    'Wire Transfer Fee',
    'Payroll Processing',
    'Tax Payment',
    'Loan Interest',
    'Investment Income',
    'Office Cleaning',
    'Professional Training',
    'IT Support Services',
    'Legal Consultation',
    'Marketing Materials',
    'Equipment Maintenance',
    'Subscription Services',
    'Document Processing',
    'Security Services',
    'Business Insurance'
  ].slice(0, 8);
  
  for (let i = 0; i < 8; i++) {
    const randomDate = new Date('2024-01-01');
    randomDate.setDate(randomDate.getDate() + Math.floor(Math.random() * 30));
    
    ledgerTransactions.push({
      id: `LED_${String(40 + i + 1).padStart(3, '0')}`,
      date: randomDate.toISOString().split('T')[0],
      description: unmatchedDescriptions[i],
      amount: Math.round((Math.random() * 1000 + 50) * 100) / 100,
      reference: `UNREF${String(2000 + i)}`,
      account: accounts[Math.floor(Math.random() * accounts.length)],
      type: Math.random() > 0.5 ? 'CREDIT' : 'DEBIT'
    });
  }

  return ledgerTransactions.sort((a, b) => new Date(a.date) - new Date(b.date));
}

// Generate CSV content
const bankTransactions = generateBankStatement();
const ledgerTransactions = generateLedger(bankTransactions);

const bankCSV = [
  'ID,Date,Description,Amount,Reference,Balance',
  ...bankTransactions.map(tx => 
    `${tx.id},${tx.date},"${tx.description}",${tx.amount},${tx.reference},${tx.balance}`
  )
].join('\n');

const ledgerCSV = [
  'ID,Date,Description,Amount,Reference,Account,Type',
  ...ledgerTransactions.map(tx => 
    `${tx.id},${tx.date},"${tx.description}",${tx.amount},${tx.reference},"${tx.account}",${tx.type}`
  )
].join('\n');

// Create directories and write files
const publicDir = path.join(__dirname, '..', 'public');
const sampleDataDir = path.join(publicDir, 'sample-data');

if (!fs.existsSync(sampleDataDir)) {
  fs.mkdirSync(sampleDataDir, { recursive: true });
}

fs.writeFileSync(path.join(sampleDataDir, 'bank-statement-sample.csv'), bankCSV);
fs.writeFileSync(path.join(sampleDataDir, 'ledger-sample.csv'), ledgerCSV);

console.log('Sample CSV files created successfully!');
console.log(`Bank transactions: ${bankTransactions.length}`);
console.log(`Ledger transactions: ${ledgerTransactions.length}`);
console.log('Files created:');
console.log('- public/sample-data/bank-statement-sample.csv');
console.log('- public/sample-data/ledger-sample.csv');
