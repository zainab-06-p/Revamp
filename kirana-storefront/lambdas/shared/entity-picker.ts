export interface EntityChoice {
  entityName: string;
  statusOptions: string[];
}

const rules: Array<{ pattern: RegExp; choice: EntityChoice }> = [
  { pattern: /tuition|school|class|coaching|student/i, choice: { entityName: 'Student', statusOptions: ['enquiry', 'enrolled', 'completed', 'dropped'] } },
  { pattern: /shop|store|kirana|product|grocery/i, choice: { entityName: 'Product', statusOptions: ['in_stock', 'low_stock', 'out_of_stock'] } },
  { pattern: /clinic|doctor|patient|hospital/i, choice: { entityName: 'Patient', statusOptions: ['scheduled', 'visited', 'follow_up'] } },
  { pattern: /salon|parlour|spa|customer/i, choice: { entityName: 'Customer', statusOptions: ['booked', 'served', 'cancelled'] } },
];

export function pickEntity(prompt: string): EntityChoice {
  return rules.find(({ pattern }) => pattern.test(prompt))?.choice ?? {
    entityName: 'User',
    statusOptions: ['new', 'active', 'closed'],
  };
}
