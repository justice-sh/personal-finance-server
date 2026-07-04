import { DBOrTrx, Transaction } from '../types';

export function isTransaction(dbOrTrx: DBOrTrx): dbOrTrx is Transaction {
  return typeof (dbOrTrx as Transaction).rollback === 'function';
}
