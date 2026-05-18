import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { LogOut, Search, Plus, Sparkles, Trash2, Users } from 'lucide-react';

const Dashboard = () => {
  const [employees, setEmployees] = useState([]);
  const [search, setSearch] = useState('');
  const [aiRecommendation, setAiRecommendation] = useState('');
  const [loadingAI, setLoadingAI] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '', email: '', department: '', skills: '', performanceScore: '', experience: ''
  });

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    try {
      const res = await api.get('/employees');
      setEmployees(res.data);
    } catch (err) {
      if(err.response?.status === 401 || err.response?.status === 400) navigate('/login');
    }
  };

  const handleSearch = async () => {
    try {
      if(!search) return fetchEmployees();
      const res = await api.get(`/employees/search?department=${search}`);
      setEmployees(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddEmployee = async (e) => {
    e.preventDefault();
    try {
      const skillsArray = formData.skills.split(',').map(s => s.trim());
      await api.post('/employees', { ...formData, skills: skillsArray });
      setShowAddForm(false);
      fetchEmployees();
    } catch (err) {
      alert(err.response?.data?.error || "Error adding employee");
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/employees/${id}`);
      fetchEmployees();
    } catch(err) {
      console.error(err);
    }
  }

  const getAiRecommendation = async (employeeId = null) => {
    setLoadingAI(true);
    setAiRecommendation('');
    try {
      const res = await api.post('/ai/recommend', { employeeId });
      setAiRecommendation(res.data.recommendation);
    } catch (err) {
      alert("AI recommendation failed");
    } finally {
      setLoadingAI(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  return (
    <div>
      <nav className="nav-bar">
        <div className="nav-logo">AI.HR Analytics</div>
        <button onClick={logout} className="btn btn-secondary"><LogOut size={18} /> Logout</button>
      </nav>

      <div className="container">
        {/* Header Actions */}
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '30px', flexWrap: 'wrap', gap: '16px' }}>
          <div style={{ display: 'flex', gap: '10px', flex: 1 }}>
            <input 
              type="text" 
              placeholder="Search by Department..." 
              className="input-field" 
              style={{ marginBottom: 0, maxWidth: '300px' }}
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            <button onClick={handleSearch} className="btn btn-primary"><Search size={18} /></button>
          </div>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button onClick={() => getAiRecommendation()} className="btn" style={{ background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', color: 'white' }}>
              <Sparkles size={18} /> Get Global AI Analysis
            </button>
            <button onClick={() => setShowAddForm(!showAddForm)} className="btn btn-primary">
              <Plus size={18} /> Add Employee
            </button>
          </div>
        </div>

        {/* AI Recommendation Box */}
        {(aiRecommendation || loadingAI) && (
          <div className="glass-panel ai-recommendation-box" style={{ marginBottom: '30px' }}>
            <h3 style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Sparkles size={20} color="#a855f7" /> 
              <span className="text-gradient">AI Insights & Recommendations</span>
            </h3>
            {loadingAI ? <p>Analyzing performance data with AI...</p> : <div style={{ whiteSpace: 'pre-wrap', lineHeight: '1.6' }}>{aiRecommendation}</div>}
          </div>
        )}

        {/* Add Employee Form */}
        {showAddForm && (
          <div className="glass-panel" style={{ marginBottom: '30px' }}>
            <h3 style={{ marginBottom: '20px' }}>Register New Employee</h3>
            <form onSubmit={handleAddEmployee} className="grid-2">
              <input required type="text" placeholder="Name" className="input-field" onChange={e => setFormData({...formData, name: e.target.value})} />
              <input required type="email" placeholder="Email" className="input-field" onChange={e => setFormData({...formData, email: e.target.value})} />
              <input required type="text" placeholder="Department" className="input-field" onChange={e => setFormData({...formData, department: e.target.value})} />
              <input required type="text" placeholder="Skills (comma separated)" className="input-field" onChange={e => setFormData({...formData, skills: e.target.value})} />
              <input required type="number" placeholder="Performance Score (0-100)" className="input-field" onChange={e => setFormData({...formData, performanceScore: e.target.value})} />
              <input required type="number" placeholder="Experience (Years)" className="input-field" onChange={e => setFormData({...formData, experience: e.target.value})} />
              <button type="submit" className="btn btn-primary" style={{ gridColumn: '1 / -1' }}>Save Employee</button>
            </form>
          </div>
        )}

        {/* Employee List */}
        <div className="grid-3">
          {employees.map(emp => (
            <div key={emp._id} className="glass-panel glass-panel-hover">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <h3>{emp.name}</h3>
                <button onClick={() => handleDelete(emp._id)} className="btn btn-danger" style={{ padding: '6px' }}><Trash2 size={16} /></button>
              </div>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '12px' }}>{emp.department} • {emp.experience} Yrs</p>
              
              <div style={{ marginBottom: '16px' }}>
                {emp.skills.map(skill => <span key={skill} className="badge">{skill}</span>)}
              </div>
              
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <span style={{ fontSize: '0.9rem' }}>Performance Score</span>
                <span style={{ fontWeight: 'bold', color: emp.performanceScore > 80 ? 'var(--success)' : emp.performanceScore > 50 ? '#fbbf24' : 'var(--danger)' }}>
                  {emp.performanceScore}/100
                </span>
              </div>

              <button onClick={() => getAiRecommendation(emp._id)} className="btn" style={{ width: '100%', background: 'rgba(99, 102, 241, 0.15)', color: '#a5b4fc', border: '1px solid rgba(99, 102, 241, 0.3)' }}>
                <Sparkles size={16} /> Get AI Review
              </button>
            </div>
          ))}
          {employees.length === 0 && (
            <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>
              <Users size={48} style={{ opacity: 0.5, marginBottom: '16px' }} />
              <p>No employees found. Add some to get started!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
