export type OrderSortOption =
  | 'DATE_DESC'
  | 'DATE_ASC'
  | 'ORDER_ASC'
  | 'ORDER_DESC'
  | 'NAME_ASC'
  | 'NAME_DESC'
  | 'AMOUNT_DESC'
  | 'AMOUNT_ASC';

export function sortOrdersList<
  T extends {
    orderCode?: string | null;
    createdAt?: string | Date | null;
    customerName?: string | null;
    totalAmount?: number | null;
  },
>(orders: T[], sortBy: OrderSortOption): T[] {
  const list = [...orders];
  list.sort((a, b) => {
    if (sortBy === 'ORDER_ASC' || sortBy === 'ORDER_DESC') {
      const codeA = String(a.orderCode || '').trim();
      const codeB = String(b.orderCode || '').trim();
      const cmp = codeA.localeCompare(codeB, undefined, {
        numeric: true,
        sensitivity: 'base',
      });
      return sortBy === 'ORDER_ASC' ? cmp : -cmp;
    }
    if (sortBy === 'NAME_ASC' || sortBy === 'NAME_DESC') {
      const nameA = String(a.customerName || '').trim();
      const nameB = String(b.customerName || '').trim();
      const cmp = nameA.localeCompare(nameB, undefined, { sensitivity: 'base' });
      return sortBy === 'NAME_ASC' ? cmp : -cmp;
    }
    if (sortBy === 'AMOUNT_ASC' || sortBy === 'AMOUNT_DESC') {
      const amtA = Number(a.totalAmount) || 0;
      const amtB = Number(b.totalAmount) || 0;
      return sortBy === 'AMOUNT_ASC' ? amtA - amtB : amtB - amtA;
    }
    const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
    const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
    return sortBy === 'DATE_ASC' ? timeA - timeB : timeB - timeA;
  });
  return list;
}
