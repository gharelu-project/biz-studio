import React, { useEffect, useRef, useState } from 'react';
import Papa from 'papaparse';
import { Upload, FileSpreadsheet, CheckCircle2 } from 'lucide-react';

const example = 'name,phone\nAsha Rao,+919876543210\nMeera Das,+919876543211\n';

export function CsvPreview({ onClose }) {
  const dialog = useRef(null);
  const [fileName, setFileName] = useState('');
  const [headers, setHeaders] = useState([]);
  const [rows, setRows] = useState([]);
  const [nameColumn, setNameColumn] = useState('');
  const [phoneColumn, setPhoneColumn] = useState('');
  const [error, setError] = useState('');
  useEffect(() => { dialog.current?.showModal(); }, []);

  function chooseFile(event) {
    const file = event.target.files?.[0];
    setHeaders([]); setRows([]); setError(''); setFileName('');
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.csv')) { setError('Choose a CSV file.'); return; }
    if (file.size > 5 * 1024 * 1024) { setError('Choose a CSV file smaller than 5 MB.'); return; }
    Papa.parse(file, {
      header: true,
      skipEmptyLines: 'greedy',
      transformHeader: header => header.replace(/^\ufeff/, '').trim(),
      complete(result) {
        const columns = result.meta.fields || [];
        if (result.errors.length || result.meta.renamedHeaders || columns.some(column => !column)) {
          setError('Check the CSV format and make sure each column has a unique heading.'); return;
        }
        if (!columns.length || !result.data.length) { setError('Add at least one contact row to the CSV.'); return; }
        setFileName(file.name); setHeaders(columns); setRows(result.data);
        setNameColumn(columns.find(column => column.toLowerCase() === 'name') || '');
        setPhoneColumn(columns.find(column => column.toLowerCase() === 'phone') || '');
      },
      error() { setError('Could not read this file. Please try another CSV.'); },
    });
  }
  const missing = nameColumn && phoneColumn ? rows.filter(row => !String(row[nameColumn] || '').trim() || !String(row[phoneColumn] || '').trim()).length : 0;
  const mappingValid = nameColumn && phoneColumn && nameColumn !== phoneColumn;
  return <dialog className="edit-dialog csv-dialog" ref={dialog} onCancel={event => { event.preventDefault(); onClose(); }}>
    <div className="dialog-heading"><div><p className="dialog-eyebrow">CONTACTS</p><h2>Import contacts</h2><p className="dialog-subtitle">Bring your contacts together with a CSV file.</p></div><button className="icon-button" onClick={onClose} aria-label="Close">×</button></div>
    <div className="csv-guide"><div className="guide-icon"><FileSpreadsheet size={20}/></div><div><strong>Prepare your file</strong><p>Use a header row with <code>name</code> and <code>phone</code>. Include country codes where possible.</p><a href={'data:text/csv;charset=utf-8,' + encodeURIComponent(example)} download="contacts-example.csv">Download example CSV ↓</a></div></div>
    <label className="upload-area"><Upload size={22} aria-hidden="true"/><strong>{fileName || 'Choose a CSV file'}</strong><span>CSV up to 5 MB</span><input type="file" accept=".csv,text/csv" onChange={chooseFile}/></label>
    {error && <p className="form-error" role="alert">{error}</p>}
    {headers.length > 0 && <div className="csv-mapping"><div className="section-line"><div><h3>Match your columns</h3><p>Tell us which columns contain the contact details.</p></div><span className="file-pill"><CheckCircle2 size={14}/> {rows.length} rows</span></div>
      <div className="mapping-grid"><label>Name <span>Required</span><select value={nameColumn} onChange={event => setNameColumn(event.target.value)}><option value="">Select a column</option>{headers.map(column => <option key={column}>{column}</option>)}</select></label><label>Phone <span>Required</span><select value={phoneColumn} onChange={event => setPhoneColumn(event.target.value)}><option value="">Select a column</option>{headers.map(column => <option key={column}>{column}</option>)}</select></label></div>
      {nameColumn && phoneColumn && nameColumn === phoneColumn && <p className="form-error">Choose different columns for name and phone.</p>}
      {mappingValid && <><div className="section-line"><div><h3>Preview</h3><p>Showing up to five rows from your file.</p></div></div><div className="csv-table-wrap"><table><thead><tr><th>Name</th><th>Phone</th></tr></thead><tbody>{rows.slice(0,5).map((row,index) => <tr key={index}><td>{row[nameColumn] || '—'}</td><td>{row[phoneColumn] || '—'}</td></tr>)}</tbody></table></div>{missing > 0 && <p className="form-error">{missing} {missing === 1 ? 'row is' : 'rows are'} missing a name or phone number.</p>}</>}
    </div>}
    <div className="preview-note">Preview only. Contacts are not uploaded or saved yet.</div>
    <div className="dialog-actions"><button type="button" className="secondary-button" onClick={onClose}>Close</button><button type="button" className="primary-button" disabled title="Import will be available after the backend is connected">Import contacts</button></div>
  </dialog>;
}
