import * as fs from 'fs';
import * as csv from 'csv-parser';
import { Transaction } from '../reconciliation/dto/types/transaction.type';

export async function readCSV(filePath: string): Promise<Transaction[]> {
  return new Promise((resolve, reject) => {
    const results: Transaction[] = [];

    fs.createReadStream(filePath)
      .pipe(csv())
      .on('data', (data) => {
        results.push({
          transactionId: data.transactionId || data.providerTransactionId,
          amount: parseFloat(data.amount),
          currency: data.currency,
          status: data.status,
        });
      })
      .on('end', () => resolve(results))
      .on('error', reject);
  });
}
