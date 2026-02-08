import React, { useEffect, useState, useCallback } from 'react';
import axios from 'axios';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Calculator, LayoutDashboard, Database, Save } from 'lucide-react';

function App() {
  const [data, setData] = useState([]);
  const [rows, setRows] = useState(Array(5).fill({ month: 'Desember', ln: '', dn: '', pr: '', rk: '' }));

  const loadData = useCallback(async () => {
    try {
      const res = await axios.get('http://127.0.0.1:8000/data-summary');
      setData(res.data || []);
    } catch (err) { console.error("API Error:", err); }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  // Fungsi Hitung Otomatis untuk Rekap FAX (Unit, GRT, LOA)
  const getRecap = (col) => {
    const vals = rows.map(r => parseFloat(r[col]) || 0).filter(v => v > 0);
    return {
      unit: vals.length,
      loa: vals.reduce((a, b) => a + b, 0).toFixed(2),
      grt: (vals.reduce((a, b) => a + b, 0) * 35).toFixed(2) // Contoh rumus GRT otomatis
    };
  };

  const handleSave = async () => {
    const toSave = rows.filter(r => r.ln || r.dn || r.pr || r.rk);
    await axios.post('http://127.0.0.1:8000/save-batch', { entries: toSave });
    alert("Data Berhasil Disimpan & Direkap!");
    loadData();
  };

  return (
    <div style={{ padding: '20px', backgroundColor: '#f0f2f5' }}>
      <h2><LayoutDashboard /> Ship Entry & Auto-Recap</h2>

      {/* 1. SHEET ENTRY (LOA) */}
      <div style={cardStyle}>
        <h3>1. Manual Entry (Sheet LOA)</h3>
        <table style={tableStyle}>
          <thead>
            <tr style={{backgroundColor: '#e2e8f0'}}>
              <th>Bulan</th><th>LN</th><th>DN</th><th>PR</th><th>RK</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={i}>
                <td><input type="text" value={row.month} onChange={(e) => {
                  const newRows = [...rows]; newRows[i].month = e.target.value; setRows(newRows);
                }} style={inputStyle} /></td>
                {['ln','dn','pr','rk'].map(col => (
                  <td key={col}><input type="number" value={row[col]} onChange={(e) => {
                    const newRows = [...rows]; newRows[i][col] = e.target.value; setRows(newRows);
                  }} style={inputStyle} /></td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <button onClick={handleSave} style={saveBtn}><Save size={16}/> Simpan & Hitung Rekap</button>
      </div>

      {/* 2. HASIL OTOMATIS (REKAP FAX-AL) */}
      <div style={cardStyle}>
        <h3>2. Hasil Otomatis (Sheet Data & Rekap FAX)</h3>
        <table style={tableStyle}>
          <thead style={{backgroundColor: '#2563eb', color: 'white'}}>
            <tr>
              <th>Kategori</th><th>Unit (Kunjungan)</th><th>Total LOA</th><th>Total GRT (Estimasi)</th>
            </tr>
          </thead>
          <tbody>
            <tr><td>Luar Negeri</td><td>{getRecap('ln').unit}</td><td>{getRecap('ln').loa}</td><td>{getRecap('ln').grt}</td></tr>
            <tr><td>Dalam Negeri</td><td>{getRecap('dn').unit}</td><td>{getRecap('dn').loa}</td><td>{getRecap('dn').grt}</td></tr>
          </tbody>
        </table>
      </div>

      {/* 3. GRAFIK DASHBOARD */}
      <div style={cardStyle}>
        <h3>3. Dashboard Tren</h3>
        <div style={{width: '100%', height: 300}}>
          <ResponsiveContainer>
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="total" stroke="#2563eb" strokeWidth={3} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

const cardStyle = { background: 'white', padding: '20px', borderRadius: '12px', marginBottom: '20px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' };
const tableStyle = { width: '100%', borderCollapse: 'collapse', marginTop: '10px' };
const inputStyle = { width: '100%', padding: '8px', border: '1px solid #ddd', textAlign: 'center' };
const saveBtn = { marginTop: '15px', padding: '10px 20px', backgroundColor: '#2563eb', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', display: 'flex', gap: '8px' };

export default App;