# Transaction Reconciliation Service

This service reads transactions from two CSV files, reconciles them, and provides a report of discrepancies.

## Technical Design Rationale

### Framework and Language

- **Node.js & NestJS**: I chose Node.js for its non-blocking I/O, which is well-suited for data-intensive applications. NestJS provides a robust, scalable, and maintainable architecture out of the box, with features like dependency injection, modules, and TypeScript support.

### CSV Processing

- **Streaming**: The service uses `fs.createReadStream` combined with the `csv-parser` library to process CSV files as streams. This approach is memory-efficient, as it doesn't require loading the entire file into memory, making it suitable for large datasets.

### Reconciliation Logic

- **Data Structures**: The core of the reconciliation logic uses `Map` objects for efficient lookups. Transactions from both the source and internal files are loaded into Maps, with the transaction ID as the key.
- **Performance**: Using `Map` for lookups provides an average time complexity of O(1) for finding transactions. This is significantly more performant than using nested loops (O(n*m)), especially for large datasets.
- **Algorithm**:
  1. Read both `source_transactions.csv` and `system_transactions.csv` into separate `Map` objects.
  2. Iterate through the source transactions `Map`. For each transaction, check if it exists in the internal transactions `Map`.
     - If it doesn't exist, add it to the `missing_in_internal` list.
     - If it does exist, compare the `amount` and `status`. If there are discrepancies, add them to the `mismatched_transactions` list.
     - Remove the transaction from the internal transactions `Map` to mark it as "seen".
  3. Any remaining transactions in the internal transactions `Map` are ones that were not in the source file. Add these to the `missing_in_source` list.

## Code Review Notes

- **Modularity**: The code is organized into modules (`ReconciliationModule`), controllers, and services, following NestJS best practices. This separation of concerns makes the code easier to understand, test, and maintain.
- **Type Safety**: TypeScript is used throughout the project to ensure type safety, which helps catch errors during development and improves code quality. The `Transaction` type is defined and used consistently.
- **Error Handling**: The `readCSV` function returns a `Promise`, allowing for proper handling of file system errors or CSV parsing errors.
- **Clarity**: The reconciliation logic in `ReconciliationService` is clearly structured and commented, making it easy to follow the steps of the reconciliation process.

### Potential Improvements

- **Configuration**: File paths are currently hardcoded. They could be moved to a configuration file or environment variables for greater flexibility.
- **Validation**: Implement more robust validation for the incoming CSV data to handle malformed rows or incorrect data types gracefully.
- **Scalability**: For extremely large files (millions of transactions), a database-backed solution might be more appropriate. Transactions could be imported into a database, and SQL queries could be used for reconciliation.

## Setup and Usage

### Prerequisites

- Node.js (v16 or later)
- npm

### Installation

1.  **Clone the repository:**
    ```bash
    git clone <repository-url>
    cd reconciliation-service
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

### Running the Application

1.  **Start the development server:**
    ```bash
    npm run start:dev
    ```
    The server will start on `http://localhost:3000`.

2.  **Run the reconciliation:**
    Send a GET request to the reconciliation endpoint:
    ```
    http://localhost:3000/reconciliation
    ```

    You can use a tool like `curl` or a web browser:
    ```bash
    curl http://localhost:3000/reconciliation
    ```

### Running Tests

To run the end-to-end tests, use the following command:
```bash
npm run test:e2e
```

