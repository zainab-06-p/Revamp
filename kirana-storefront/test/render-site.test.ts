import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderSite } from '../lambdas/shared/render-site';
import type { SiteContent } from '../lambdas/shared/content';

const content: SiteContent = {
  title: '<script>alert(1)</script>',
  tagline: 'A & B',
  about: 'Trusted < local > care',
  highlights: ['One', 'Two', 'Three'],
  schedule: [{ label: 'Mon', detail: '9am & 5pm' }],
  ctaText: 'Join us',
};

test('renders site content as escaped HTML and keeps fixed registration route', () => {
  const html = renderSite(content, 'Student', [], 'https://api.example', 'site-123');
  assert.equal(html.includes('<script>alert(1)</script>'), false);
  assert.equal(html.includes('&lt;script&gt;alert(1)&lt;/script&gt;'), true);
  assert.equal(html.includes("API+'/public/sites/'"), true);
  assert.equal(html.includes("+'/register'"), true);
  assert.equal(html.includes('name="website"'), true);
});
