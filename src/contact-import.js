export function internationalNumber(countryCode, number) {
  const value = number.trim();
  if (!value || value.startsWith('+')) return value;
  return `${countryCode.trim()} ${value}`;
}

export async function addContacts(request, entries, countryCode) {
  let added = 0;
  const failures = [];
  for (const entry of entries) {
    if (!entry.phone) { failures.push({ ...entry, reason: 'Phone number is missing' }); continue; }
    const phone = internationalNumber(countryCode, entry.phone);
    try {
      await request('POST', '/contacts', { name: entry.name || phone, phone, country: 'IN' });
      added++;
    } catch (error) { failures.push({ ...entry, reason: error.message }); }
  }
  return { added, failures };
}
