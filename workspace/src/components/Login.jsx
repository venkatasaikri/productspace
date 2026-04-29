import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const Login = () => {
  const [formData, setFormData] = useState({ empId: '', password: '' });
  const navigate = useNavigate();

  const handleLogin = (e) => {
    e.preventDefault();
    
    const mockUser = { name: 'Reddy', empId: formData.empId, role: 'employee', _id: '101' };
    localStorage.setItem('user', JSON.stringify(mockUser));
    
    
    if (formData.empId === 'admin') navigate('/admin');
    else navigate('/submit');
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 px-4">
      <div className="w-full max-w-md p-8 bg-white/90 backdrop-blur-lg rounded-[2rem] shadow-2xl border border-white/20">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-black text-gray-800">TimeTrack Pro</h2>
          <p className="text-gray-500 mt-2 font-medium">Precision Timesheet Management</p>
        </div>
        
        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2 ml-1">Employee ID</label>
            <input 
              required
              type="text" 
              className="w-full px-5 py-4 rounded-2xl bg-gray-50 border-none ring-1 ring-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
              placeholder="e.g. EMP-2025" 
              onChange={(e) => setFormData({...formData, empId: e.target.value})}
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2 ml-1">Password</label>
            <input 
              required
              type="password" 
              className="w-full px-5 py-4 rounded-2xl bg-gray-50 border-none ring-1 ring-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
              placeholder="••••••••" 
              onChange={(e) => setFormData({...formData, password: e.target.value})}
            />
          </div>
          <button className="w-full py-4 bg-gray-900 hover:bg-black text-white font-bold rounded-2xl shadow-lg transition-all transform hover:-translate-y-1 active:scale-95">
            Sign In to Dashboard
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;