// ==========================================
// GLOBAL STATE & DATA CONFIGURATION
// ==========================================

// Tracks the currently selected measurement type (length, weight, temp, volume)
let currentType = 'length';
// Tracks the currently selected mathematical action (compare, convert, arithmetic)
let currentAction = 'compare';
// Tracks whether the user is viewing the 'login' or 'signup' form
let authMode = 'login';

/**
 * unitData is a dictionary containing conversion factors for different units.
 * All units for a given type are defined relative to a "base" unit.
 * For example, in 'length', meters (m) is the base (1). 
 * 1 km = 1000 m, 1 cm = 0.01 m, etc.
 */
const unitData = {
    length: { km: 1000, m: 1, cm: 0.01, mm: 0.001, mile: 1609.34, yard: 0.9144, inch: 0.0254 },
    weight: { kg: 1, g: 0.001, mg: 0.000001, tonne: 1000, pound: 0.453592, ounce: 0.0283495 },
    temp: { celsius: 'c', fahrenheit: 'f', kelvin: 'k' }, // Temp uses special formula calculations
    volume: { litre: 1, ml: 0.001, gallon: 3.78541, cubic_m: 1000, cup: 0.24 }
};


// ==========================================
// POPUP MODAL LOGIC
// ==========================================

/**
 * Opens a customizable popup modal in the UI.
 * @param {string} title - The heading of the popup
 * @param {string} msg - The detailed message
 * @param {string} type - 'success', 'error', or 'logout' to dictate styling and icons
 */
function openPopup(title, msg, type = 'success') {
    const overlay = document.getElementById('popup-overlay');
    const btn = document.getElementById('popup-btn');

    document.getElementById('popup-title').textContent = title;
    document.getElementById('popup-message').textContent = msg;

    // Adjust popup icon and button color based on the type of notification
    if (type === 'error') {
        document.getElementById('popup-icon').textContent = '⚠️';
        btn.style.backgroundColor = 'var(--error)';
    } else if (type === 'logout') {
        document.getElementById('popup-icon').textContent = '👋';
        btn.style.backgroundColor = 'var(--primary-blue)';
    } else {
        document.getElementById('popup-icon').textContent = '✅';
        btn.style.backgroundColor = 'var(--success)';
    }

    // Display the overlay
    overlay.style.display = 'flex';
}

/**
 * Closes the popup modal. If it was a logout event, refreshes the page.
 */
function closePopup() {
    document.getElementById('popup-overlay').style.display = 'none';

    // If the user just logged out, reload the page to return to the auth screen
    if (document.getElementById('popup-title').textContent === 'Logged Out') {
        location.reload();
    }
}


// ==========================================
// AUTHENTICATION SYSTEM
// ==========================================

/**
 * Switches the authentication form between Login and Signup modes.
 * @param {string} mode - 'login' or 'signup'
 */
function switchTab(mode) {
    authMode = mode;

    const nameGrp = document.getElementById('name-group');
    const mobGrp = document.getElementById('mobile-group');
    const btn = document.getElementById('submit-btn');

    // Update active tab styling
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    document.getElementById(`${mode}-tab`).classList.add('active');

    // Toggle visibility of fields based on mode
    if (mode === 'login') {
        nameGrp.classList.add('hidden');
        mobGrp.classList.add('hidden');
        btn.textContent = 'Login';
    } else {
        nameGrp.classList.remove('hidden');
        mobGrp.classList.remove('hidden');
        btn.textContent = 'Signup';
    }
}

// Wait until the HTML document is fully loaded before attaching event listeners
document.addEventListener('DOMContentLoaded', () => {

    const form = document.getElementById('auth-form');

    // Handle Auth form submission
    form.onsubmit = (e) => {
        e.preventDefault(); // Prevent page reload

        const email = document.getElementById('email').value;
        const pass = document.getElementById('password').value;

        if (authMode === 'signup') {
            // Mock Signup: Store credentials in local storage
            localStorage.setItem('userEmail', email);
            localStorage.setItem('userPass', pass);

            openPopup("Success!", "Account created! You can now log in.");
            switchTab('login'); // Automatically switch to login tab
            form.reset();

        } else {
            // Mock Login: Verify against local storage
            const savedEmail = localStorage.getItem('userEmail');
            const savedPass = localStorage.getItem('userPass');

            if (email === savedEmail && pass === savedPass) {
                openPopup("Welcome Back!", "Correct credentials. Accessing dashboard...");

                // Simulate brief loading delay, then show dashboard
                setTimeout(() => {
                    document.getElementById('auth-page').style.display = 'none';
                    document.getElementById('dashboard').style.display = 'flex';

                    // Initialize dashboard state
                    populateUnits();
                    updateLabelsForAction();
                    calc();
                }, 1200);

            } else {
                openPopup("Access Denied", "Invalid email or password.", "error");
            }
        }
    };
});

/**
 * Triggers the logout flow.
 */
function triggerLogout() {
    openPopup("Logged Out", "You have been securely logged out.", "logout");
}


// ==========================================
// DASHBOARD LOGIC (TYPE & ACTION)
// ==========================================

/**
 * Called when the user clicks a measurement type (e.g., Length, Weight).
 * @param {string} type - The key matching the unitData object.
 * @param {HTMLElement} el - The clicked HTML element to apply active styles.
 */
function setType(type, el) {
    currentType = type;

    // Update active styling
    document.querySelectorAll('.type-card').forEach(c => c.classList.remove('active'));
    if (el) el.classList.add('active');

    // Repopulate unit dropdowns for the new type and recalculate
    populateUnits();
    calc();
}

/**
 * Called when the user clicks an action tab (e.g., Compare, Convert).
 * @param {string} action - 'compare', 'convert', or 'arithmetic'
 * @param {HTMLElement} el - The clicked HTML element.
 */
function setAction(action, el) {
    currentAction = action;

    // Update active styling for action buttons
    document.querySelectorAll('.action-btn').forEach(b => b.classList.remove('active'));
    if (el) el.classList.add('active');

    updateLabelsForAction();
    calc();
}

/**
 * Updates UI labels (From/To vs Value1/Value2) depending on the selected action.
 */
function updateLabelsForAction() {
    const op = document.getElementById('op-icon');
    const resPanel = document.getElementById('result-panel');
    const inRight = document.getElementById('val-right');
    const lblLeft = document.getElementById('lbl-left');
    const lblRight = document.getElementById('lbl-right');

    if (currentAction === 'compare') {
        op.innerHTML = '<span>=</span>'; // Comparison icon
        resPanel.style.display = 'none'; // No dedicated result panel needed
        inRight.readOnly = false;
        lblLeft.textContent = 'VALUE 1';
        lblRight.textContent = 'VALUE 2';
    }

    if (currentAction === 'convert') {
        op.innerHTML = '<span>=</span>'; // Conversion logic arrow/equals
        resPanel.style.display = 'none';
        inRight.readOnly = true; // Right box is output only
        lblLeft.textContent = 'FROM';
        lblRight.textContent = 'TO';
    }

    if (currentAction === 'arithmetic') {
        op.innerHTML = '<span>+</span>'; // Addition icon
        resPanel.style.display = 'flex'; // Show result panel at bottom
        inRight.readOnly = false;
        lblLeft.textContent = 'VALUE 1';
        lblRight.textContent = 'VALUE 2';
    }
}


// ==========================================
// DYNAMIC UNIT DROPDOWN population
// ==========================================

/**
 * Reads available units from unitData based on currentType, 
 * and populates the <select> element options.
 */
function populateUnits() {
    const list = Object.keys(unitData[currentType]);

    // Create HTML option tags mapped from the unit array
    const html = list.map(u => {
        // Format the unit string (e.g. 'cubic_m' -> 'Cubic M')
        const formattedName = u.replace('_', ' ').replace(/\b\w/g, c => c.toUpperCase());
        return `<option value="${u}">${formattedName}</option>`
    }).join('');

    // Inject into all three dropdowns
    document.getElementById('unit-left').innerHTML = html;
    document.getElementById('unit-right').innerHTML = html;
    document.getElementById('unit-res').innerHTML = html;
}


// ==========================================
// CORE CALCULATION ENGINE
// ==========================================

/**
 * Main calculation function. Determines output based on currentType and currentAction.
 * Triggered automatically when inputs or dropdowns change.
 */
function calc() {
    const inLeft = document.getElementById('val-left');
    const inRight = document.getElementById('val-right');
    const out = document.getElementById('res-display');

    // Parse float values from input fields. Default to 0 if NaN.
    const v1 = parseFloat(inLeft.value) || 0;
    const v2 = parseFloat(inRight.value) || 0;

    const u1 = document.getElementById('unit-left').value;
    const u2 = document.getElementById('unit-right').value;

    // --- TEMPERATURE EDGE CASE ---
    // Temperature doesn't use simple multipliers. It requires specific formulas.
    if (currentType === 'temp') {
        if (currentAction === 'convert') {
            let result = v1;

            // Execute specific temperature conversion formulas
            if (u1 === 'celsius' && u2 === 'fahrenheit') result = (v1 * 9 / 5) + 32;
            else if (u1 === 'celsius' && u2 === 'kelvin') result = v1 + 273.15;
            else if (u1 === 'fahrenheit' && u2 === 'celsius') result = (v1 - 32) * 5 / 9;
            else if (u1 === 'fahrenheit' && u2 === 'kelvin') result = (v1 - 32) * 5 / 9 + 273.15;
            else if (u1 === 'kelvin' && u2 === 'celsius') result = v1 - 273.15;
            else if (u1 === 'kelvin' && u2 === 'fahrenheit') result = (v1 - 273.15) * 9 / 5 + 32;

            inRight.value = result.toFixed(2);
        } else {
            // Cannot logically do comparison/addition with varying temperature scales easily
            inRight.value = "N/A";
            out.textContent = "N/A";
        }
        return;
    }

    // --- STANDARD UNIT CONVERSIONS ---

    // Fetch conversion factors for selected units
    const f1 = unitData[currentType][u1];
    const f2 = unitData[currentType][u2];

    if (currentAction === 'convert') {
        // Formula: (Value1 * FactorOfUnit1) / FactorOfUnit2
        const res = (v1 * f1) / f2;
        inRight.value = res.toFixed(4).replace(/\.0000$/, ''); // Format neatly

    } else if (currentAction === 'compare') {
        // Convert both values to base unit, then compare
        const base1 = v1 * f1;
        const base2 = v2 * f2;

        if (Math.abs(base1 - base2) < 0.00001) {
            document.getElementById('op-icon').innerHTML = '<span style="color:var(--success)">=</span>';
        } else if (base1 > base2) {
            document.getElementById('op-icon').innerHTML = '<span>&gt;</span>'; // Greater than
        } else {
            document.getElementById('op-icon').innerHTML = '<span>&lt;</span>'; // Less than
        }

    } else if (currentAction === 'arithmetic') {
        // Get the unit factor for the chosen Output Result unit
        const ur = document.getElementById('unit-res').value;
        const fr = unitData[currentType][ur];

        // Convert both to base unit, add together, then convert back to result unit
        const totalBase = (v1 * f1) + (v2 * f2);
        const finalRes = (totalBase / fr);

        out.textContent = finalRes.toFixed(4).replace(/\.0000$/, ''); // Output simple formatted number
    }
}