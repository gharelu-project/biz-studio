import test from 'node:test';
import assert from 'node:assert/strict';
import { attachmentInfo } from '../src/attachment.js';

test('attachment types and size limits follow the supported upload path', () => {
  assert.deepEqual(attachmentInfo({ name: 'photo.JPG', size: 100 }), { mime: 'image/jpeg', kind: 'image' });
  assert.deepEqual(attachmentInfo({ name: 'report.pdf', size: 100 }), { mime: 'application/pdf', kind: 'document' });
  assert.deepEqual(attachmentInfo({ name: 'clip.mp4', size: 100 }), { mime: 'video/mp4', kind: 'video' });
  assert.throws(() => attachmentInfo({ name: 'photo.png', size: 5_000_001 }), /5 MB/);
  assert.throws(() => attachmentInfo({ name: 'report.pdf', size: 16_000_001 }), /16 MB/);
  assert.throws(() => attachmentInfo({ name: 'unknown.exe', size: 10 }), /supported/);
});
