import React, { useEffect, useRef, useState } from 'react';
import Papa from 'papaparse';
import { PhoneNumberInput } from './PhoneNumberInput';
import { addContacts } from './contact-import';

export function ContactAdd({ request, onClose }) {
  const dialog = useRef(null);
  const [mode, setMode] = useState('single');
  const [countryCode, setCountryCode] = useState('+91');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [numbers, setNumbers] = useState('');
  const [file, setFile] = useState('');
  const [rows, setRows] = useState([]);
  const [columns, setColumns] = useState([]);
  const [nameColumn, setNameColumn] = useState('');
  const [phoneColumn, setPhoneColumn] = useState('');
  const [message, setMessage] = useState('');
  const [failedRows, setFailedRows] = useState([]);
  const [busy, setBusy] = useState(false);
  useEffect(() => { dialog.current?.showModal(); }, []);

  function chooseFile(event) {
    const selected = event.target.files?.[0];
    setRows([]); setColumns([]); setFile(''); setNameColumn(''); setPhoneColumn(''); setMessage('');
    if (!selected) return;
    if (!selected.name.toLowerCase().endsWith('.csv') || selected.size > 5 * 1024 * 1024) { setMessage('Choose a CSV file smaller than 5 MB.'); return; }
    Papa.parse(selected, { header: true, skipEmptyLines: 'greedy', transformHeader: value => value.replace(/^\ufeff/, '').trim(), complete(result) {
      const fields = result.meta.fields || [];
      if (result.errors.length || result.meta.renamedHeaders || fields.some(field => !field) || !result.data.length) { setMessage('Check the file has a heading for each column and at least one row.'); return; }
      setFile(selected.name); setRows(result.data); setColumns(fields);
      setNameColumn(fields.find(field => field.toLowerCase() === 'name') || '');
      setPhoneColumn(fields.find(field => ['phone', 'mobile', 'phone number'].includes(field.toLowerCase())) || '');
    }, error() { setMessage('Could not read the file. Please try again.'); } });
  }

  async function save(event) {
    event.preventDefault();
    if (busy) return;
    const entries = mode === 'single' ? [{ name: name.trim(), phone: phone.trim() }]
      : mode === 'paste' ? numbers.split(/[\n,]+/).map(value => ({ phone: value.trim() })).filter(row => row.phone)
      : rows.map(row => ({ name: nameColumn ? String(row[nameColumn] || '').trim() : '', phone: String(row[phoneColumn] || '').trim() }));
    if (!entries.length || (mode === 'csv' && !phoneColumn)) { setMessage('Add at least one phone number to continue.'); return; }
    setBusy(true); setMessage(''); setFailedRows([]);
    const { added, failures } = await addContacts(request, entries, countryCode);
    setBusy(false);
    if (!failures.length) { onClose(); return; }
    setFailedRows(failures);
    setMessage(`${added} added. ${failures.length} could not be added. Check the list and try again.`);
    if (mode === 'csv') { setRows(failures.map(row => ({ phone: row.phone, name: row.name, issue: row.reason }))); setColumns(['name', 'phone', 'issue']); setNameColumn('name'); setPhoneColumn('phone'); setFile('Rows needing attention'); }
    else if (mode === 'paste') setNumbers(failures.map(row => row.phone).join('\n'));
    else setMessage(failures[0].reason);
  }

  return <dialog ref={dialog} className="edit-dialog contact-add-dialog" onCancel={event => { event.preventDefault(); if (!busy) onClose(); }}>
    <div className="dialog-heading"><div><p className="dialog-eyebrow">CONTACTS</p><h2>Add contacts</h2><p className="dialog-subtitle">Choose how you’d like to add people.</p></div><button className="icon-button" type="button" onClick={onClose} disabled={busy} aria-label="Close">×</button></div>
    <div className="contact-add-tabs" role="group" aria-label="How to add contacts">{[['single', 'One contact'], ['paste', 'Paste numbers'], ['csv', 'Upload CSV']].map(([value, label]) => <button type="button" key={value} aria-pressed={mode === value} disabled={busy} onClick={() => { setMode(value); setMessage(''); setFailedRows([]); }}>{label}</button>)}</div>
    <form onSubmit={save}>
      {mode === 'single' ? <><label>Name<input required value={name} onChange={event => setName(event.target.value)} maxLength={120} placeholder="Contact name"/></label><PhoneNumberInput countryCode={countryCode} onCountryCodeChange={setCountryCode} number={phone} onNumberChange={setPhone}/></> : <>
        <label className="contact-country">Country code<input type="tel" inputMode="tel" value={countryCode} onChange={event => setCountryCode(event.target.value)} pattern="\+[1-9][0-9]{0,2}" maxLength={4} required/></label>
        {mode === 'paste' ? <><label>Phone numbers<textarea value={numbers} onChange={event => setNumbers(event.target.value)} rows={5} placeholder={'One number per line\n98765 43210\n98765 43211'} required/></label><p className="form-help">Numbers are saved as contact names until you edit them. Numbers starting with + keep their own country code.</p></> : <><label className="upload-area"><strong>{file || 'Choose a CSV file'}</strong><span>Include a phone column; names are optional · up to 5 MB</span><input type="file" accept=".csv,text/csv" onChange={chooseFile}/></label><a href={'data:text/csv;charset=utf-8,' + encodeURIComponent('name,phone\nAsha Rao,+919876543210\n')} download="contacts-example.csv">Download an example CSV</a>{columns.length > 0 && <div className="mapping-grid"><label>Phone column<select value={phoneColumn} required onChange={event => setPhoneColumn(event.target.value)}><option value="">Select a column</option>{columns.map(column => <option key={column}>{column}</option>)}</select></label><label>Name column (optional)<select value={nameColumn} onChange={event => setNameColumn(event.target.value)}><option value="">Use phone number</option>{columns.map(column => <option key={column}>{column}</option>)}</select></label></div>}{rows.length > 0 && <><p className="form-help">{rows.length} {rows.length === 1 ? 'row' : 'rows'} ready to review. Numbers starting with + keep their own country code.</p><div className="csv-table-wrap"><table><thead><tr><th>Name</th><th>Phone</th>{columns.includes('issue') && <th>Issue</th>}</tr></thead><tbody>{rows.slice(0, 5).map((row, index) => <tr key={index}><td>{row[nameColumn] || '—'}</td><td>{row[phoneColumn] || '—'}</td>{columns.includes('issue') && <td>{row.issue}</td>}</tr>)}</tbody></table></div></>}</>}
      </>}
      {message && <p className="form-error" role="alert">{message}</p>}
      {mode === 'paste' && failedRows.length > 0 && <ul className="contact-import-errors">{failedRows.map((row, index) => <li key={index}>{row.phone}: {row.reason}</li>)}</ul>}
      <div className="dialog-actions"><button type="button" className="secondary-button" onClick={onClose} disabled={busy}>Close</button><button className="primary-button" disabled={busy || (mode === 'csv' && (!rows.length || !phoneColumn))}>{busy ? 'Adding…' : mode === 'single' ? 'Add contact' : 'Add contacts'}</button></div>
    </form>
  </dialog>;
}
