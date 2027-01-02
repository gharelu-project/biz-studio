import { test } from 'node:test';
import assert from 'node:assert/strict';
import { addContacts, internationalNumber } from '../src/contact-import.js';

test('adds country codes without changing international numbers', () => {
  assert.equal(internationalNumber('+91', '9876543210'), '+91 9876543210');
  assert.equal(internationalNumber('+91', '+44 7700 900123'), '+44 7700 900123');
});

test('reports individual failures while saving the remaining contacts', async () => {
  const submitted = [];
  const result = await addContacts(async (_method, _path, body) => {
    submitted.push(body);
    if (body.phone.endsWith('222')) throw new Error('Already exists');
  }, [{ name: 'Asha', phone: '111' }, { phone: '222' }, { phone: '' }], '+91');
  assert.equal(result.added, 1);
  assert.deepEqual(result.failures.map(row => row.reason), ['Already exists', 'Phone number is missing']);
  assert.equal(submitted[0].phone, '+91 111');
});
