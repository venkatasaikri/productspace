import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function AdminDashboard() {
  const [sheets, setSheets] = useState([]);
  const [assignments, setAssignments] = useState([]); 
  
  const [newAssign, setNewAssign] = useState({ client: '', project: '', costCenter: '' }); 
  
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchSheets();
    fetchAssignments();
  }, []);

  const fetchSheets = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/sheet/all");
      if (res.ok) setSheets(await res.json());
    } catch (error) { console.error(error); } finally { setLoading(false); }
  };

  const fetchAssignments = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/assignments/all");
      if (res.ok) setAssignments(await res.json());
    } catch (error) { console.error(error); }
  };

  
  const handleAddAssignment = async () => {
    if (!newAssign.client || !newAssign.project || !newAssign.costCenter) return alert("Fill all fields");
    try {
        const res = await fetch("http://localhost:5000/api/assignments/add", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(newAssign)
        });
        if (res.ok) {
            alert(" Assignment Created!");
            setNewAssign({ client: '', project: '', costCenter: '' });
            fetchAssignments();
        }
    } catch (err) { alert("Error adding"); }
  };

  const handleDeleteAssignment = async (id) => {
    if(!window.confirm("Remove this assignment?")) return;
    await fetch(`http://localhost:5000/api/assignments/${id}`, { method: "DELETE" });
    fetchAssignments();
  };

  
  const handleStatusChange = async (id, newStatus) => {
    await fetch(`http://localhost:5000/api/sheet/${id}/status`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: newStatus }) });
    setSheets(sheets.map(s => s._id === id ? { ...s, status: newStatus } : s));
  };
  const handleDelete = async (id) => {
    if (window.confirm("Delete Report?")) { await fetch(`http://localhost:5000/api/sheet/${id}`, { method: "DELETE" }); setSheets(sheets.filter(s => s._id !== id)); }
  };
  const handleLogout = () => { if (window.confirm("Exit?")) { localStorage.removeItem('user'); navigate('/'); } };
  const filteredSheets = sheets.filter(sheet => sheet.empId.toLowerCase().includes(searchQuery.toLowerCase()));

  return (
    <div className="container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <h1 style={{ borderLeft: '8px solid var(--danger-red)', paddingLeft: '15px', margin: 0, color: '#1e293b' }}>ADMIN OVERSIGHT</h1>
        <button onClick={handleLogout} style={{ background: '#1e293b', color: 'white', border: 'none', padding: '12px 24px', borderRadius: '12px', fontWeight: 'bold', cursor: 'pointer' }}>EXIT ➜</button>
      </div>

      {/* ASSIGNMENT SECTION  */}
      <div className="glass-card" style={{ marginBottom: '30px', background: '#f8fafc', border: '1px solid #e2e8f0' }}>
        <h3 style={{ marginTop: 0, color: '#475569' }}>Create New Assignment</h3>
        {/* Added Cost Center Input */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr auto', gap: '15px' }}>
            <input className="input-field" placeholder="Client (e.g. Tesla)" value={newAssign.client} onChange={(e)=>setNewAssign({...newAssign, client: e.target.value})} />
            <input className="input-field" placeholder="Project (e.g. AI)" value={newAssign.project} onChange={(e)=>setNewAssign({...newAssign, project: e.target.value})} />
            <input className="input-field" placeholder="Cost Center (e.g. CC-901)" value={newAssign.costCenter} onChange={(e)=>setNewAssign({...newAssign, costCenter: e.target.value})} />
            <button onClick={handleAddAssignment} className="btn btn-blue" style={{ height: '100%' }}>+ Add</button>
        </div>
        
        <div style={{ marginTop: '15px', display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            {assignments.map(a => (
                <div key={a._id} style={{ background: 'white', padding: '5px 15px', borderRadius: '20px', border: '1px solid #cbd5e1', fontSize: '12px', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span style={{ color: '#64748b' }}>{a.client}</span> 
                    <span style={{ color: '#1e293b' }}>{a.project}</span>
                    <span style={{ color: '#059669', background:'#ecfdf5', padding:'2px 6px', borderRadius:'4px' }}>{a.costCenter}</span>
                    <span onClick={() => handleDeleteAssignment(a._id)} style={{ cursor: 'pointer', color: 'red', fontWeight: '900' }}>×</span>
                </div>
            ))}
        </div>
      </div>

      <input type="text" placeholder="🔍 Search by Employee ID..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} style={{ width: '100%', padding: '15px', borderRadius: '12px', border: '1px solid #e2e8f0', marginBottom: '20px' }} />
      
      <div style={{ borderRadius: '16px', overflow: 'hidden', boxShadow: '0 10px 30px rgba(0,0,0,0.05)', background: 'white', minHeight: '300px' }}>
        {loading ? <div style={{ padding: '40px', textAlign: 'center' }}>Loading...</div> : (
          <table>
            <thead><tr><th>Employee</th><th>Assignment Details</th><th>Range</th><th>Hours</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>
              {filteredSheets.map((row) => (
                <tr key={row._id}>
                   <td><b>{row.name}</b><br/><small>{row.empId}</small></td>
                   {/*  Showing Cost Center in Table */}
                   <td>
                     <b>{row.client}</b> / {row.project} <br/>
                     <small style={{color: '#059669', fontWeight:'bold'}}>Code: {row.costCenter}</small>
                   </td>
                   <td><small>{row.weekDate}<br/>to {row.weekEndDate}</small></td>
                   <td><b>{row.totalHours}h</b></td>
                   <td><select value={row.status} onChange={(e) => handleStatusChange(row._id, e.target.value)} style={{ padding: '5px', borderRadius: '10px', border: '1px solid #ddd' }}><option>Pending</option><option>Approved</option><option>Rejected</option></select></td>
                   <td><button onClick={() => handleDelete(row._id)}>🗑️</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}