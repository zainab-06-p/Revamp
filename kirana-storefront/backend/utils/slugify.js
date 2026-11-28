import { v4 as uuidv4 } from 'uuid';

function generateSlug(shopName) {
  const input = String(shopName || 'my-shop').trim();
  const base = input
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40);

  const safeBase = base || 'my-shop';
  const suffix = uuidv4().slice(0, 6);
  return `${safeBase}-${suffix}`;
}

export { generateSlug };
