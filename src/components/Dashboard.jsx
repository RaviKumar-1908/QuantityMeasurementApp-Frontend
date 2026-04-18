import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../services/api';

/**
 * unitData dictionary inherently restricting available units to exact Java Enumerations natively supported by Backend.
 * Allows logical categorization for dynamic dropdown rendering.
 */
const unitDataConfig = {
    LengthUnit: ['FEET', 'INCHES', 'YARDS', 'CENTIMETERS'],
    WeightUnit: ['KILOGRAM', 'GRAM', 'POUND'],
    TemperatureUnit: ['CELSIUS', 'FAHRENHEIT', 'KELVIN'],
    VolumeUnit: ['LITRE', 'MILLILITRE', 'GALLON']
};

/**
 * Dashboard Component 
 * Encompasses complete structural mappings interacting natively across Spring Boot endpoint APIs internally.
 */
const Dashboard = () => {
    const navigate = useNavigate();

    // Application state binding
    const [currentType, setCurrentType] = useState('LengthUnit');
    const [currentAction, setCurrentAction] = useState('compare'); // 'compare', 'convert', 'arithmetic'
    
    // Values and Selection States logically tracked 
    const [valLeft, setValLeft] = useState(1);
    const [valRight, setValRight] = useState(1);
    
    // Defaults systematically mapping identically toward first defined enumeration string natively
    const [unitLeft, setUnitLeft] = useState('FEET');
    const [unitRight, setUnitRight] = useState('FEET');
    const [unitRes, setUnitRes] = useState('FEET');

    const [resultDisplay, setResultDisplay] = useState('-');

    /**
     * Updates underlying Type cleanly resetting related Enumerations natively.
     */
    const handleSetType = (type) => {
        setCurrentType(type);
        const defaultUnit = unitDataConfig[type][0];
        setUnitLeft(defaultUnit);
        setUnitRight(defaultUnit);
        setUnitRes(defaultUnit);
        setValLeft(1);
        setValRight(1);
        setResultDisplay('-');
    };

    /**
     * Executes asynchronous backend interactions depending inherently onto the currentAction natively mapping inputs.
     */
    const executeCalculation = async () => {
        if (valLeft === '' || valRight === '') {
            toast.warn('Please enter values to calculate!');
            return;
        }

        // Construct the immutable Data Transfer Object representing incoming payload architecture perfectly
        const payload = {
            thisQuantity: {
                value: parseFloat(valLeft) || 0,
                unit: unitLeft,
                measurementType: currentType
            },
            thatQuantity: {
                value: parseFloat(valRight) || 0,
                unit: unitRight,
                measurementType: currentType
            }
        };

        try {
            if (currentAction === 'compare') {
                const response = await api.post('/quantities/compare', payload);
                // Response inherently outputs pure Booleans from Java backend physically executing `service.compare()` natively.
                setResultDisplay(response.data ? "Exactly Equal" : "Not Equal");
                toast.success('Comparison successful!');
            } 
            else if (currentAction === 'convert') {
                const response = await api.post('/quantities/convert', payload);
                // Response mapped inherently outputs QuantityDTO directly 
                setValRight(response.data.value.toFixed(4).replace(/\.0000$/, '')); 
                setResultDisplay(`${response.data.value.toFixed(4).replace(/\.0000$/, '')} ${response.data.unit}`);
                toast.success('Conversion successful!');
            } 
            else if (currentAction === 'arithmetic') {
                // Dynamically embeds target expectation intrinsically onto payload requests natively
                payload.targetUnit = {
                    value: 0,
                    unit: unitRes,
                    measurementType: currentType
                };
                
                // Triggers native endpoint executing sum logic flawlessly 
                const response = await api.post('/quantities/add', payload);
                setResultDisplay(`${response.data.value.toFixed(4).replace(/\.0000$/, '')}`);
                toast.success('Arithmetic successful!');
            }
        } catch (error) {
            console.error("Calculation Error:", error);
            setResultDisplay("N/A (Error)");
            toast.error("An error occurred during calculation.");
        }
    };

    /**
     * Standard user logout mechanism flushing storage caches natively returning access control natively.
     */
    const triggerLogout = () => {
        localStorage.removeItem('jwt_token');
        toast.info('Logged out securely!');
        navigate('/dashboard');
    };

    const hasToken = !!localStorage.getItem('jwt_token');
    let username = "";
    if (hasToken) {
        try {
            const token = localStorage.getItem('jwt_token');
            const payload = token.split('.')[1];
            const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
            const jsonPayload = decodeURIComponent(atob(base64).split('').map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)).join(''));
            const data = JSON.parse(jsonPayload);
            username = data.name || data.sub;
        } catch (e) {
            console.error("JWT Decode Error", e);
        }
    }

    // Label formatting logic extracted smoothly mapped dynamically onto React functional paradigms purely
    const getLeftLabel = () => currentAction === 'convert' ? 'FROM' : 'VALUE 1';
    const getRightLabel = () => currentAction === 'convert' ? 'TO' : 'VALUE 2';
    const getOpIcon = () => currentAction === 'compare' ? '=' : (currentAction === 'convert' ? '=' : '+');

    return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%', padding: '20px' }}>
            <div id="dashboard">
                <div className="dash-header">
                    <div className="header-titles">
                        <h2>Welcome to Quantity Measurement</h2>
                        {username && (
                            <p style={{ marginTop: '6px', fontSize: '1rem', opacity: 0.9 }}>
                                Hi, <strong>{username}</strong>!
                            </p>
                        )}
                    </div>
                    <div className="header-actions">
                        {hasToken ? (
                            <>
                                <button className="logout-btn" onClick={() => navigate('/history')} style={{ background: 'var(--success)', borderColor: 'var(--success)' }}>History</button>
                                <button className="logout-btn" onClick={triggerLogout}>Logout</button>
                            </>
                        ) : (
                            <button className="logout-btn" onClick={() => navigate('/login')} style={{ background: 'rgba(255,255,255,0.2)', borderColor: 'transparent' }}>Login</button>
                        )}
                    </div>
                </div>

                <div className="dash-content">
                    <p className="section-label">CHOOSE TYPE</p>
                    <div className="type-grid">
                        <div className={`type-card ${currentType === 'LengthUnit' ? 'active' : ''}`} onClick={() => handleSetType('LengthUnit')}>
                            <span className="type-card-icon">📏</span>
                            <span className="type-card-text">Length</span>
                        </div>
                        <div className={`type-card ${currentType === 'WeightUnit' ? 'active' : ''}`} onClick={() => handleSetType('WeightUnit')}>
                            <span className="type-card-icon">⚖️</span>
                            <span className="type-card-text">Weight</span>
                        </div>
                        <div className={`type-card ${currentType === 'TemperatureUnit' ? 'active' : ''}`} onClick={() => handleSetType('TemperatureUnit')}>
                            <span className="type-card-icon">🌡️</span>
                            <span className="type-card-text">Temperature</span>
                        </div>
                        <div className={`type-card ${currentType === 'VolumeUnit' ? 'active' : ''}`} onClick={() => handleSetType('VolumeUnit')}>
                            <span className="type-card-icon">🥛</span>
                            <span className="type-card-text">Volume</span>
                        </div>
                    </div>

                    <p className="section-label">CHOOSE ACTION</p>
                    <div className="action-bar">
                        <button className={`action-btn ${currentAction === 'compare' ? 'active' : ''}`} onClick={() => setCurrentAction('compare')}>Comparison</button>
                        <button className={`action-btn ${currentAction === 'convert' ? 'active' : ''}`} onClick={() => setCurrentAction('convert')}>Conversion</button>
                        <button className={`action-btn ${currentAction === 'arithmetic' ? 'active' : ''}`} onClick={() => setCurrentAction('arithmetic')}>Arithmetic</button>
                    </div>

                    <div className="tool-container">
                        <div className="val-box">
                            <label>{getLeftLabel()}</label>
                            <input type="number" value={valLeft} onChange={(e) => setValLeft(e.target.value)} />
                            <select value={unitLeft} onChange={(e) => setUnitLeft(e.target.value)}>
                                {unitDataConfig[currentType].map(u => <option key={u} value={u}>{u}</option>)}
                            </select>
                        </div>

                        <div className="op-circle">
                            <span>{getOpIcon()}</span>
                        </div>

                        <div className="val-box">
                            <label>{getRightLabel()}</label>
                            <input 
                                type="number" 
                                value={valRight} 
                                onChange={(e) => setValRight(e.target.value)} 
                                readOnly={currentAction === 'convert'} 
                            />
                            <select value={unitRight} onChange={(e) => setUnitRight(e.target.value)}>
                                {unitDataConfig[currentType].map(u => <option key={u} value={u}>{u}</option>)}
                            </select>
                        </div>
                    </div>
                    
                    {/* Explicit Manual Action Button Triggering Execution */}
                    <button 
                        onClick={executeCalculation} 
                        style={{ width: '100%', marginTop: '20px', padding: '15px', background: '#5378ff', color: 'white', border: 'none', borderRadius: '8px', fontSize: '1.1rem', fontWeight: 'bold', cursor: 'pointer', boxShadow: '0 4px 6px rgba(83, 120, 255, 0.3)' }}
                    >
                        Calculate Logic
                    </button>

                    {/* Result panel strictly rendering during Arithmetic inherently tracking required output structures */}
                    {currentAction === 'arithmetic' && (
                        <div className="result-panel">
                            <div className="res-col">
                                <label>RESULT</label>
                                <div className="result-val">{resultDisplay}</div>
                            </div>
                            <select className="res-select" value={unitRes} onChange={(e) => setUnitRes(e.target.value)}>
                                {unitDataConfig[currentType].map(u => <option key={u} value={u}>{u}</option>)}
                            </select>
                        </div>
                    )}
                    
                    {/* Visual Comparison explicitly mapping identical output visual formatting natively via conditional components */}
                    {currentAction === 'compare' && (
                        <div style={{ textAlign: 'center', marginTop: '20px', padding: '15px', background: 'white', borderRadius: '8px', borderLeft: '6px solid var(--primary-blue)', boxShadow: '0 2px 8px rgba(0,0,0,0.03)' }}>
                            <span className="result-val" style={{ fontSize: '1.5rem' }}>{resultDisplay}</span>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Dashboard;