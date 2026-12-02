import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pickEntity } from '../lambdas/shared/entity-picker';
import { safeDefaultContent, siteContentSchema } from '../lambdas/shared/content';

test('picks fixed entity and status options using keywords', () => {
  assert.deepEqual(pickEntity('Maths tuition for students'), {
    entityName: 'Student', statusOptions: ['enquiry', 'enrolled', 'completed', 'dropped'],
  });
  assert.equal(pickEntity('a new bakery').entityName, 'User');
});

test('safe fallback content validates to the fixed schema', () => {
  const content = safeDefaultContent('build a clinic <script>');
  assert.equal(siteContentSchema.safeParse(content).success, true);
  assert.equal(content.about.includes('<script>'), false);
});
