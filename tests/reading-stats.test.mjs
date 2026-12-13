import test from 'node:test';
import assert from 'node:assert/strict';

import { getArticleReadingStats } from '../js/reading-stats.js';

test('getArticleReadingStats estimates read-aloud time at 250 spoken characters per minute', () => {
  assert.deepEqual(
    getArticleReadingStats({ paragraphs: ['主 耶穌復活。', '平安！'] }),
    { characterCount: 9, minutes: 1 },
  );
  assert.deepEqual(
    getArticleReadingStats({ paragraphs: ['主'.repeat(251)] }),
    { characterCount: 251, minutes: 2 },
  );
});

test('getArticleReadingStats excludes parenthetical text from read-aloud time', () => {
  assert.deepEqual(
    getArticleReadingStats({ paragraphs: ['主（旁註）耶穌'] }),
    { characterCount: 7, minutes: 1 },
  );
});

test('getArticleReadingStats handles an article without paragraphs', () => {
  assert.deepEqual(getArticleReadingStats({}), { characterCount: 0, minutes: 1 });
});
