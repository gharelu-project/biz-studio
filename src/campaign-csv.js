import Papa from 'papaparse';

export function parseCampaignCsv(text) {
  if (!text || text.length > 2000000) throw new Error('Choose a CSV file smaller than 2 MB.');
  const parsed = Papa.parse(text, {header: true, skipEmptyLines: 'greedy', transformHeader: value => value.replace(/^\ufeff/, '').trim()});
  const fields = parsed.meta.fields || [];
  if (parsed.errors.length || parsed.meta.renamedHeaders || fields.some(field => !field) || !parsed.data.length) {
    throw new Error('Check that the CSV has unique column headings and at least one row.');
  }
  return fields;
}
