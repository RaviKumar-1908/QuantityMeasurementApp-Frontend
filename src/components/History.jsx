import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../services/api';

const History = () => {
    const navigate = useNavigate();
    const [stats, setStats] = useState({
        total: 0, comparisons: 0, conversions: 0, additions: 0, subtractions: 0
    });
    const [historyList, setHistoryList] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchHistoryData = async () => {
            try {
                const [statsRes, historyRes] = await Promise.all([
                    api.get('/quantities/history/stats'),
                    api.get('/quantities/history')
                ]);
                setStats(statsRes.data);
                setHistoryList(historyRes.data);
            } catch (error) {
                console.error("Failed to fetch history:", error);
                toast.error("Failed to load your history data");
            } finally {
                setLoading(false);
            }
        };

        fetchHistoryData();
    }, []);

    const handleClearHistory = async () => {
        if (!window.confirm("Are you securely sure you want to permanently delete all your measurement history?")) return;
        try {
            await api.delete('/quantities/history');
            setHistoryList([]);
            setStats({ total: 0, comparisons: 0, conversions: 0, additions: 0, subtractions: 0 });
            toast.success("History successfully cleared!");
        } catch (error) {
            console.error("Failed to clear history:", error);
            toast.error("Failed to cleanly clear history");
        }
    };

    const triggerLogout = () => {
        localStorage.removeItem('jwt_token');
        toast.info('Logged out securely!');
        navigate('/dashboard');
    };

    if (loading) {
        return <div style={{ display: 'flex', justifyContent: 'center', padding: '50px' }}>Loading history...</div>;
    }

    return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%', padding: '20px' }}>
            <div id="dashboard">
                <div className="dash-header">
                    <div className="header-titles">
                        <h2>Your Activity History</h2>
                    </div>
                    <div className="header-actions">
                        <button className="logout-btn" onClick={handleClearHistory} style={{ background: 'var(--error)', borderColor: 'var(--error)' }}>Clear History</button>
                        <button className="logout-btn" onClick={() => navigate('/dashboard')} style={{ background: 'var(--primary-blue)', borderColor: 'var(--primary-blue)' }}>Dashboard</button>
                        <button className="logout-btn" onClick={triggerLogout}>Logout</button>
                    </div>
                </div>

                <div className="dash-content">
                    <p className="section-label">STATISTICS</p>
                    <div className="type-grid" style={{ marginBottom: '30px' }}>
                        <div className="type-card" style={{ padding: '10px' }}>
                            <span style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>{stats.total}</span>
                            <span className="type-card-text">Total Ops</span>
                        </div>
                        <div className="type-card" style={{ padding: '10px' }}>
                            <span style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>{stats.comparisons}</span>
                            <span className="type-card-text">Comparisons</span>
                        </div>
                        <div className="type-card" style={{ padding: '10px' }}>
                            <span style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>{stats.conversions}</span>
                            <span className="type-card-text">Conversions</span>
                        </div>
                        <div className="type-card" style={{ padding: '10px' }}>
                            <span style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>{stats.additions + stats.subtractions}</span>
                            <span className="type-card-text">Arithmetic</span>
                        </div>
                    </div>

                    <p className="section-label">PAST OPERATIONS</p>
                    {historyList.length === 0 ? (
                        <div style={{ padding: '20px', textAlign: 'center', color: '#666' }}>
                            No operations performed yet. Go to the Dashboard to calculate!
                        </div>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '500px', overflowY: 'auto', paddingRight: '10px' }}>
                            {historyList.map((item, index) => (
                                <div key={item.id || index} style={{ padding: '15px', background: 'white', border: '1px solid var(--border-color)', borderRadius: '8px', display: 'flex', flexWrap: 'wrap', gap: '10px', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
                                    <div style={{ display: 'flex', gap: '15px', alignItems: 'center', flexWrap: 'wrap' }}>
                                        <span style={{ fontWeight: '800', background: 'var(--light-bg)', padding: '5px 10px', borderRadius: '4px', color: 'var(--primary-blue)', display: 'inline-block', minWidth: '95px', textAlign: 'center', fontSize: '0.85rem', letterSpacing: '0.5px' }}>
                                            {item.operation}
                                        </span>
                                        <span style={{ color: '#444', fontWeight: '500', fontSize: '0.95rem' }}>
                                            {item.thisValue} {item.thisUnit} 
                                            {item.operation === 'COMPARE' || item.operation === 'ADD' || item.operation === 'SUBTRACT' ? ` and ${item.thatValue} ${item.thatUnit}` : ''}
                                        </span>
                                    </div>
                                    <div style={{ fontWeight: 'bold', background: '#f0f4ff', color: 'var(--primary-blue)', border: '1px solid #d5e2ff', padding: '6px 12px', borderRadius: '6px', fontSize: '0.95rem' }}>
                                        {item.resultValue ? `${item.resultValue} ${item.resultUnit}` : item.resultString}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default History;
