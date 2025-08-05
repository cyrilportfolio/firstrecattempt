# Bank Reconciliation App

This is a demo application for bank reconciliation, built with Next.js, TypeScript, and Tailwind CSS. It allows users to upload bank statements and company ledgers, automatically match transactions, and export the results.

## Features

-   **File Upload:** Upload bank statements and company ledgers in CSV format.
-   **Automatic Matching:** The application uses a matching algorithm to automatically reconcile transactions based on amount, date, and reference.
-   **Manual Matching:** Manually match transactions that were not automatically reconciled.
-   **Results Display:** View the reconciliation results, including matched and unmatched transactions.
-   **Export:** Export the reconciliation results to CSV files.
-   **Sample Data:** Load sample data to quickly test the application's features.

## Screenshots

### Landing Page
![Landing Page](public/landing%20page.png)

### Reconciliation Interface
![Reconciliation Interface](public/reconciliation%20interface.png)

### Results
![Results](public/results.png)

## Getting Started

To get a local copy up and running, follow these simple steps.

### Prerequisites

-   Node.js (v18 or later)
-   Yarn

### Installation

1.  Clone the repo
    ```sh
    git clone https://github.com/your_username/the_banc_rec_app.git
    ```
2.  Install NPM packages
    ```sh
    yarn install
    ```
3.  Run the development server
    ```sh
    yarn dev
    ```
4.  Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Usage

1.  **Upload Files:** On the reconciliation page, upload your bank statement and company ledger files in CSV format.
2.  **Load Sample Data:** Alternatively, you can load the sample data to see how the application works.
3.  **Reconcile:** Click the "Start Reconciliation" button to begin the matching process.
4.  **Review Results:** The application will display the matched and unmatched transactions.
5.  **Export:** Export the results to CSV files for your records.
