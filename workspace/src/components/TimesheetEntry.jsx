import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function TimesheetEntry() {
  const navigate = useNavigate();
  
  const [dailyHours, setDailyHours] = useState([9, 9, 9, 9, 9, 0, 0]);
  
  const [assignments, setAssignments] = useState([]);
  const [selectedAssignment, setSelectedAssignment] = useState('');
  
  const [projectInfo, setProjectInfo] = useState({ client: '', project: '', costCenter: '' });
  
  const [weekDate, setWeekDate] = useState(''); 
  const [weekEndDate, setWeekEndDate] = useState('');
  const [calendarGrid, setCalendarGrid] = useState([]);
  const [user, setUser] = useState({ name: 'Guest', empId: '---' });
  const [history, setHistory] = useState([]);
  const total = dailyHours.reduce((a, b) => a + Number(b), 0);

  useEffect(() => {
    const savedUser = JSON.parse(localStorage.getItem('user'));
    if (!savedUser) { navigate('/'); return; }
    setUser(savedUser);
    const today = new Date().toISOString().split('T')[0];
    setWeekDate(today);
    fetchHistory(savedUser.empId);
    fetchAssignments();
  }, [navigate]);

  const fetchAssignments = async () => {
    try {
        const res = await fetch("http://localhost:5000/api/assignments/all");
        if (res.ok) setAssignments(await res.json());
    } catch (err) { console.error(err); }
  };

  const fetchHistory = async (empId) => {
    try {
      const res = await fetch(`http://localhost:5000/api/sheet/employee/${empId}`);
      if (res.ok) setHistory(await res.json());
    } catch (err) { console.error(err); }
  };

  useEffect(() => {
    if (!weekDate) return;
    const start = new Date(weekDate);
    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    setWeekEndDate(end.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }));

    const generatedDays = [];
    for (let i = 0; i < 7; i++) {
      const current = new Date(start);
      current.setDate(start.getDate() + i);
      const dayName = current.toLocaleDateString('en-US', { weekday: 'short' });
      const fullDate = current.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
      generatedDays.push({ dayName, fullDate, isWeekend: dayName === 'Sat' || dayName === 'Sun' });
    }
    setCalendarGrid(generatedDays);
  }, [weekDate]);

  
  const handleAssignmentChange = (e) => {
    const id = e.target.value;
    setSelectedAssignment(id);

    if (id === "") {
        setProjectInfo({ client: '', project: '', costCenter: '' });
    } else {
        const selected = assignments.find(a => a._id === id);
        if (selected) {
            setProjectInfo({ 
                client: selected.client, 
                project: selected.project,
                costCenter: selected.costCenter
            });
        }
    }
  };

  const handleHourChange = (index, value) => {
    let val = Number(value);
    if (val > 9) val = 9; if (val < 0) val = 0;
    const newHours = [...dailyHours];
    newHours[index] = val;
    setDailyHours(newHours);
  };

  const handleSubmit = async () => {
    if(!selectedAssignment) { alert("Please Select a Project first!"); return; }

    const payload = {
        empId: user.empId,
        name: user.name,
        client: projectInfo.client,
        project: projectInfo.project,
        costCenter: projectInfo.costCenter,
        weekDate: weekDate,
        weekEndDate: weekEndDate,
        dailyHours: dailyHours,
        totalHours: total,
        status: "Pending"
    };

    try {
        const res = await fetch("http://localhost:5000/api/sheet/submit", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });
        if (res.ok) { alert(" Submitted!"); fetchHistory(user.empId); }
        else { alert(" Error"); }
    } catch (err) { alert("Server Error"); }
  };
  const handleLogout = () => { if (window.confirm("Log out?")) { localStorage.removeItem('user'); navigate('/'); } };

  return (
    <div className="container">
      <div className="glass-card" style={{ borderLeft: '10px solid var(--primary-blue)', marginBottom: '30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div><h2 style={{ margin: 0 }}>WEEKLY LOG</h2><p style={{ color: '#94a3b8', fontWeight: 900, fontSize: '12px', margin: '5px 0 0 0', textTransform: 'uppercase' }}>ID: #{user.empId} | NAME: {user.name}</p></div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}><div style={{ background: '#f0fdf4', color: 'var(--success-green)', padding: '10px 20px', borderRadius: '50px', fontWeight: 900, fontSize: '20px' }}>{total}h</div><button onClick={handleLogout} style={{ background: '#fef2f2', color: 'var(--danger-red)', border: '1px solid #fee2e2', padding: '10px 20px', borderRadius: '12px', fontWeight: 'bold', cursor: 'pointer' }}>LOGOUT</button></div>
      </div>

      <div className="glass-card" style={{ marginBottom: '30px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '20px', marginBottom: '20px' }}>
            <div>
                <label className="input-label-text">Select Start Date</label>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <input type="date" className="input-field" value={weekDate} onChange={(e) => setWeekDate(e.target.value)} />
                    <span style={{ fontSize: '12px', fontWeight: 'bold', color: '#64748b' }}>to</span>
                    <div style={{ padding: '14px', background: '#f1f5f9', borderRadius: '12px', fontSize: '14px', fontWeight: 'bold', color: '#334155', minWidth: '100px', textAlign: 'center' }}>{weekEndDate}</div>
                </div>
            </div>

            {/*DROPDOWN SELECTOR Shows Cost Center too*/}
            <div>
                <label className="input-label-text">Select Assignment</label>
                <select 
                    className="input-field" 
                    value={selectedAssignment} 
                    onChange={handleAssignmentChange}
                    style={{ cursor: 'pointer' }}
                >
                    <option value="">-- Click to Select --</option>
                    {assignments.map(a => (
                        <option key={a._id} value={a._id}>
                            {a.client} | {a.project} | (CC: {a.costCenter})
                        </option>
                    ))}
                </select>
            </div>
        </div>

        <div className="grid-7" style={{ opacity: selectedAssignment ? 1 : 0.5, pointerEvents: selectedAssignment ? 'auto' : 'none' }}>
          {calendarGrid.map((item, index) => (
            <div key={index} className={`day-box ${!item.isWeekend && dailyHours[index] < 9 ? 'violation' : ''}`}>
              <div style={{ fontSize: '14px', fontWeight: 900, textTransform: 'uppercase' }}>{item.dayName}</div>
              <div style={{ fontSize: '10px', color: '#64748b', marginBottom: '10px' }}>{item.fullDate}</div>
              <input type="number" min="0" max="9" value={dailyHours[index]} onChange={(e) => handleHourChange(index, e.target.value)} style={{ width: '100%', textAlign: 'center', background: 'none', border: 'none', fontWeight: 900, fontSize: '20px', outline: 'none' }} />
              {!item.isWeekend && dailyHours[index] < 9 && <div style={{ fontSize: '8px', color: 'var(--danger-red)', fontWeight: 'bold', marginTop: '5px' }}>BELOW 9H</div>}
            </div>
          ))}
        </div>
        
        {!selectedAssignment && <div style={{ textAlign: 'center', color: 'var(--danger-red)', fontWeight: 'bold', margin: '20px' }}>⚠️ Select a project to proceed.</div>}
        <button onClick={handleSubmit} className="btn btn-blue" disabled={!selectedAssignment} style={{ opacity: selectedAssignment ? 1 : 0.5 }}>Submit Weekly Report</button>
      </div>

      <div className="glass-card" style={{ padding: '0', overflow: 'hidden' }}>
        <table>
            <thead style={{ background: '#f8fafc' }}><tr><th style={{ padding: '20px' }}>Week Range</th><th>Assignment Details</th><th>Hours</th><th style={{ textAlign: 'center' }}>Status</th></tr></thead>
            <tbody>
                {history.map((row) => (
                    <tr key={row._id} style={{ borderTop: '1px solid #f1f5f9' }}>
                        <td style={{ padding: '20px', fontSize: '12px', fontWeight: 'bold', color: '#475569' }}>{row.weekDate} ➜ {row.weekEndDate}</td>
                        {/* now shows Cost Center */}
                        <td style={{ padding: '20px' }}>
                            <div style={{ fontWeight: 'bold' }}>{row.client} / {row.project}</div>
                            <div style={{ fontSize: '12px', color: '#059669', fontWeight:'bold' }}>CC: {row.costCenter}</div>
                        </td>
                        <td style={{ padding: '20px', fontWeight: '900' }}>{row.totalHours}h</td>
                        <td style={{ textAlign: 'center' }}><span style={{ padding: '6px 15px', borderRadius: '50px', fontSize: '11px', fontWeight: '900', background: row.status === 'Approved' ? '#f0fdf4' : (row.status === 'Rejected' ? '#fef2f2' : '#fff7ed'), color: row.status === 'Approved' ? 'var(--success-green)' : (row.status === 'Rejected' ? 'var(--danger-red)' : '#c2410c') }}>{row.status}</span></td>
                    </tr>
                ))}
            </tbody>
        </table>
      </div>
      <style>{`.input-label-text { display: block; fontSize: 11px; fontWeight: 800; color: #64748b; marginBottom: 8px; textTransform: uppercase; }`}</style>
    </div>
  );
}