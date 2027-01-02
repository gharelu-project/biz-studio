import { test } from 'node:test';
import { deepStrictEqual, throws } from 'node:assert';
import { parseCampaignCsv } from '../src/campaign-csv.js';

test('reads CSV column names and supports a BOM', () => {
  deepStrictEqual(parseCampaignCsv('\ufeffname,phone,order\nAsha,+919876500071,ORD-51\n'), ['name', 'phone', 'order']);
});
test('rejects duplicate headers, empty files and malformed rows', () => {
  throws(() => parseCampaignCsv('name,name\nA,B\n'));
  throws(() => parseCampaignCsv('name,phone\n'));
  throws(() => parseCampaignCsv('name,phone\nAsha\n'));
});
