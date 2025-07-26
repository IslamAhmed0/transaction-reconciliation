import { Injectable } from '@nestjs/common';
import { readCSV } from '../utils/csv-reader';

@Injectable()
export class ReconciliationService {
  async reconcile(): Promise<any> {
    const source = await readCSV('data/source_transactions.csv');
    const internal = await readCSV('data/system_transactions.csv');

    const missingInInternal = source
      .filter(
        (srcTx) =>
          !internal.find(
            (intTx) => intTx.transactionId === srcTx.transactionId,
          ),
      )
      .map((tx) => ({
        providerTransactionId: tx.transactionId,
        amount: tx.amount,
        currency: tx.currency,
        status: tx.status,
      }));

    const missingInSource = internal.filter(
      (intTx) =>
        !source.find((srcTx) => srcTx.transactionId === intTx.transactionId),
    );

    const mismatchedTransactions = source
      .map((srcTx) => {
        const intTx = internal.find(
          (int) => int.transactionId === srcTx.transactionId,
        );
        if (!intTx) return null;

        const discrepancies: any = {};

        if (srcTx.amount !== intTx.amount) {
          discrepancies.amount = { source: srcTx.amount, system: intTx.amount };
        }
        if (srcTx.status !== intTx.status) {
          discrepancies.status = { source: srcTx.status, system: intTx.status };
        }

        if (Object.keys(discrepancies).length > 0) {
          return {
            transactionId: srcTx.transactionId,
            discrepancies,
          };
        }
        return null;
      })
      .filter((tx): tx is NonNullable<typeof tx> => tx !== null);

    return {
      missing_in_internal: missingInInternal,
      missing_in_source: missingInSource,
      mismatched_transactions: mismatchedTransactions,
    };
  }
}
