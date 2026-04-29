import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function AuthPage() {
  const [viewState, setViewState] = useState('login'); 
  const [isAdmin, setIsAdmin] = useState(false);
  
  
  const [formData, setFormData] = useState({ 
    name: '', empId: '', email: '', dob: '', password: '', newPassword: '' 
  });
  
  const navigate = useNavigate();

  const handleAuth = async (e) => {
    e.preventDefault();

    
    if (isAdmin) {
      if (formData.password === "ADMIN123") navigate('/admin');
      else alert("Incorrect Admin Key");
      return;
    }

    
    const BASE_URL = "http://localhost:5000/api/auth";
    let endpoint = "";
    let payload = {};

    if (viewState === 'signup') {
        endpoint = "/signup";
        payload = { 
            name: formData.name, empId: formData.empId, 
            email: formData.email, dob: formData.dob, 
            password: formData.password 
        };
    } else if (viewState === 'login') {
        endpoint = "/login";
        payload = { empId: formData.empId, password: formData.password };
    } else if (viewState === 'forgot') {
        endpoint = "/reset-password"; 
        payload = { 
            empId: formData.empId, 
            dob: formData.dob,         
            newPassword: formData.newPassword 
        };
    }

    
    try {
      const response = await fetch(`${BASE_URL}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (response.ok) {
        if (viewState === 'forgot') {
            alert(" Password Reset Successful! Please Login.");
            setViewState('login');
        } else {
            localStorage.setItem("user", JSON.stringify(data));
            alert(viewState === 'login' ? "Login Successful!" : "Account Created!");
            navigate('/submit');
        }
      } else {
        alert(data.error || data);
      }
    } catch (error) {
      console.error(error);
      alert("Server Connection Error");
    }
  };

  return (
    <div className="container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
      <div className="glass-card" style={{ width: '400px' }}>
        <h1 style={{ textAlign: 'center', color: isAdmin ? 'var(--danger-red)' : 'var(--primary-blue)' }}>WORKSPACE BOARD</h1>
        <p style={{ textAlign: 'center', fontSize: '11px', fontWeight: 'bold', color: '#94a3b8', marginBottom: '20px' }}>
            {isAdmin ? 'ADMIN ACCESS' : (viewState === 'forgot' ? 'PASSWORD RECOVERY' : (viewState === 'login' ? 'EMPLOYEE LOGIN' : 'NEW REGISTRATION'))}
        </p>

        <form onSubmit={handleAuth}>
          
          {/*ADMIN VIEW*/}
          {isAdmin && (
            <input className="input-field" type="password" placeholder="Admin Key" onChange={(e) => setFormData({...formData, password: e.target.value})} />
          )}

          {/*EMPLOYEE VIEW */}
          {!isAdmin && (
            <>
              {/*Fields for SIGNUP ONLY*/}
              {viewState === 'signup' && (
                <>
                  <input className="input-field" type="text" placeholder="Full Name" required onChange={(e) => setFormData({...formData, name: e.target.value})} />
                  <input className="input-field" type="email" placeholder="Email Address" required onChange={(e) => setFormData({...formData, email: e.target.value})} />
                </>
              )}

              {/*ID is needed for Login, Signup AND Forgot Password*/}
              <input className="input-field" type="text" placeholder="Employee ID" required onChange={(e) => setFormData({...formData, empId: e.target.value})} />

              {/*DOB Needed for SIGNUP and FORGOT PASSWORD*/}
              {(viewState === 'signup' || viewState === 'forgot') && (
                <div>
                    <label style={{fontSize: '10px', fontWeight: 'bold', color: '#64748b', display: 'block', marginBottom: '5px'}}>Date of Birth (Security Check)</label>
                    <input className="input-field" type="date" required onChange={(e) => setFormData({...formData, dob: e.target.value})} />
                </div>
              )}

              {/*Password Logic*/}
              {viewState === 'forgot' ? (
                 <input className="input-field" type="password" placeholder="Enter New Password" required onChange={(e) => setFormData({...formData, newPassword: e.target.value})} />
              ) : (
                 <input className="input-field" type="password" placeholder="Password" required onChange={(e) => setFormData({...formData, password: e.target.value})} />
              )}
            </>
          )}

          <button className={`btn ${isAdmin ? 'btn-red' : 'btn-blue'}`}>
            {isAdmin ? 'Verify Admin' : (viewState === 'signup' ? 'Create Account' : (viewState === 'forgot' ? 'Reset Password' : 'Sign In'))}
          </button>
        </form>

        {/*LINKS*/}
        <div style={{ marginTop: '20px', textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '10px' }}>
          
          {!isAdmin && viewState === 'login' && (
            <>
                <span onClick={() => setViewState('signup')} style={linkStyle}>New User? Create Account</span>
                <span onClick={() => setViewState('forgot')} style={{...linkStyle, color: 'var(--danger-red)'}}>Forgot Password?</span>
            </>
          )}

          {!isAdmin && (viewState === 'signup' || viewState === 'forgot') && (
             <span onClick={() => setViewState('login')} style={linkStyle}>Back to Login</span>
          )}
          
          <button onClick={() => {setIsAdmin(!isAdmin); setViewState('login');}} style={{ background: '#f8fafc', border: '1px solid #e2e8f0', padding: '10px', borderRadius: '8px', fontSize: '10px', fontWeight: '900', color: 'var(--danger-red)', cursor: 'pointer', marginTop: '10px' }}>
            {isAdmin ? "Switch to Employee Mode" : "Admin Security Access"}
          </button>
        </div>
      </div>
    </div>
  );
}

const linkStyle = { fontSize: '12px', fontWeight: 'bold', color: '#64748b', cursor: 'pointer' };