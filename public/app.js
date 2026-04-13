const apiUrl = 'http://localhost:3000/api';

const tablesConfig = {
    officer: {
        pk: 'officer_id',
        title: 'Officers',
        icon: 'fa-user-tie',
        fields: [
            { name: 'name', type: 'text', label: 'Name' },
            { name: 'designation', type: 'text', label: 'Designation' },
            { name: 'username', type: 'text', label: 'Username' },
            { name: 'password', type: 'password', label: 'Password' },
            { name: 'contact', type: 'text', label: 'Contact Number' }
        ]
    },
    owner: {
        pk: 'owner_id',
        title: 'Vehicle Owners',
        icon: 'fa-users',
        fields: [
            { name: 'name', type: 'text', label: 'Owner Name' },
            { name: 'address', type: 'text', label: 'Address' },
            { name: 'date_of_birth', type: 'date', label: 'Date of Birth' },
            { name: 'contact_number', type: 'text', label: 'Contact Number' }
        ]
    },
    vehicle: {
        pk: 'vehicle_id',
        title: 'Vehicles',
        icon: 'fa-car',
        fields: [
            { name: 'vehicle_number', type: 'text', label: 'Vehicle Number' },
            { name: 'type', type: 'text', label: 'Vehicle Type' },
            { name: 'model', type: 'text', label: 'Model' },
            { name: 'owner_id', type: 'number', label: 'Owner ID' }
        ]
    },
    vehicle_registration: {
        pk: 'registration_id',
        title: 'Registrations',
        icon: 'fa-id-card',
        fields: [
            { name: 'vehicle_id', type: 'number', label: 'Vehicle ID' },
            { name: 'registration_date', type: 'date', label: 'Registration Date' },
            { name: 'expiry_date', type: 'date', label: 'Expiry Date' }
        ]
    },
    driving_license: {
        pk: 'license_number', // Note: this is a string PK and requires input during creation
        title: 'Driving Licenses',
        icon: 'fa-id-badge',
        fields: [
            { name: 'license_number', type: 'text', label: 'License Number (Required PK)' },
            { name: 'owner_id', type: 'number', label: 'Owner ID' },
            { name: 'issue_date', type: 'date', label: 'Issue Date' },
            { name: 'expiry_date', type: 'date', label: 'Expiry Date' },
            { name: 'license_type', type: 'text', label: 'License Type' },
            { name: 'issued_by', type: 'number', label: 'Issued By (Officer ID)' },
            { name: 'issued_by_officer_name', type: 'text', label: 'Officer Name' }
        ]
    },
    driving_test: {
        pk: 'test_id',
        title: 'Driving Tests',
        icon: 'fa-clipboard-check',
        fields: [
            { name: 'owner_id', type: 'number', label: 'Owner ID' },
            { name: 'test_date', type: 'date', label: 'Test Date' },
            { name: 'result', type: 'text', label: 'Result (Pass/Fail)' },
            { name: 'officer_id', type: 'number', label: 'Officer ID' }
        ]
    },
    challan: {
        pk: 'challan_id',
        title: 'Challans',
        icon: 'fa-file-invoice-dollar',
        fields: [
            { name: 'vehicle_id', type: 'number', label: 'Vehicle ID' },
            { name: 'officer_id', type: 'number', label: 'Officer ID' },
            { name: 'amount', type: 'number', label: 'Amount' },
            { name: 'reason', type: 'text', label: 'Reason' },
            { name: 'date', type: 'date', label: 'Date' }
        ]
    },
    payment: {
        pk: 'payment_id',
        title: 'Payments',
        icon: 'fa-credit-card',
        fields: [
            { name: 'challan_id', type: 'number', label: 'Challan ID' },
            { name: 'payment_date', type: 'date', label: 'Payment Date' },
            { name: 'payment_mode', type: 'text', label: 'Payment Mode' },
            { name: 'status', type: 'text', label: 'Status' }
        ]
    }
};

let currentTable = 'officer';
let tableData = [];
let editingId = null;

// DOM Elements
const navLinks = document.getElementById('navLinks');
const pageTitle = document.getElementById('pageTitle');
const tableHead = document.getElementById('tableHead');
const tableBody = document.getElementById('tableBody');
const addBtn = document.getElementById('addBtn');
const formModal = document.getElementById('formModal');
const closeModal = document.getElementById('closeModal');
const cancelBtn = document.getElementById('cancelBtn');
const saveBtn = document.getElementById('saveBtn');
const recordForm = document.getElementById('recordForm');
const formFields = document.getElementById('formFields');
const modalTitle = document.getElementById('modalTitle');

// Login DOM Elements
const loginScreen = document.getElementById('loginScreen');
const mainDashboard = document.getElementById('mainDashboard');
const loginForm = document.getElementById('loginForm');
const loginError = document.getElementById('loginError');

// Initialize App
function init() {
    loginForm.addEventListener('submit', handleLogin);
}

// Handle Login Process
async function handleLogin(e) {
    e.preventDefault();
    const username = document.getElementById('loginUser').value;
    const password = document.getElementById('loginPass').value;
    loginError.style.display = 'none';

    try {
        const response = await fetch(`${apiUrl}/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });
        
        if (response.ok) {
            const data = await response.json();
            // Hide login screen, show dashboard
            loginScreen.style.display = 'none';
            mainDashboard.style.display = 'flex';
            // Update admin name badge and dropdown
            currentOfficerInfo = data.officer;
            document.querySelector('.user-profile span').textContent = currentOfficerInfo.name;
            document.getElementById('dropdownName').textContent = currentOfficerInfo.name;
            document.getElementById('dropdownRole').textContent = currentOfficerInfo.designation;
            
            // Boot the main app
            startDashboard();
        } else {
            loginError.textContent = 'Invalid username or password';
            loginError.style.display = 'block';
        }
    } catch(err) {
        loginError.textContent = 'Unable to connect to Server API';
        loginError.style.display = 'block';
    }
}

// Start Main App
function startDashboard() {
    renderNav();
    loadTable(currentTable);
    
    // Event listeners
    addBtn.addEventListener('click', openAddModal);
    closeModal.addEventListener('click', () => formModal.classList.remove('active'));
    cancelBtn.addEventListener('click', (e) => {
        e.preventDefault();
        formModal.classList.remove('active');
    });
    recordForm.addEventListener('submit', handleFormSubmit);

    // Feature Listeners
    const userProfileBtn = document.getElementById('userProfileBtn');
    const profileDropdown = document.getElementById('profileDropdown');
    const logoutBtn = document.getElementById('logoutBtn');
    const searchInput = document.getElementById('searchInput');

    userProfileBtn.onclick = (e) => {
        e.stopPropagation();
        profileDropdown.style.display = profileDropdown.style.display === 'none' ? 'block' : 'none';
    };

    document.addEventListener('click', () => {
        profileDropdown.style.display = 'none';
    });

    logoutBtn.onclick = () => {
        document.getElementById('loginScreen').style.display = 'flex';
        document.getElementById('mainDashboard').style.display = 'none';
        document.getElementById('loginPass').value = '';
    };

    searchInput.addEventListener('input', (e) => {
        renderTableData(e.target.value.toLowerCase());
    });
}

// Render Navigation Sidebar
function renderNav() {
    navLinks.innerHTML = Object.keys(tablesConfig).map(key => `
        <li class="${key === currentTable ? 'active' : ''}" onclick="changeTable('${key}')">
            <i class="fa-solid ${tablesConfig[key].icon}"></i> ${tablesConfig[key].title}
        </li>
    `).join('');
}

// Change Active Table
function changeTable(tableName) {
    currentTable = tableName;
    renderNav();
    loadTable(tableName);
}

// Format date utility
function formatDate(dateString) {
    if(!dateString) return '';
    const date = new Date(dateString);
    if(isNaN(date)) return dateString;
    return date.toISOString().split('T')[0];
}

// Load Table Data
async function loadTable(tableName) {
    const config = tablesConfig[tableName];
    pageTitle.textContent = config.title;
    tableHead.innerHTML = '';
    tableBody.innerHTML = '<tr><td colspan="10" style="text-align:center">Loading data...</td></tr>';
    
    // Add headers
    const headers = [config.pk, ...config.fields.map(f => f.name), 'Actions'];
    tableHead.innerHTML = headers.map(h => `<th>${h.replace(/_/g, ' ').toUpperCase()}</th>`).join('');

    try {
        const response = await fetch(`${apiUrl}/${tableName}`);
        if(response.ok) {
            tableData = await response.json();
            renderTableData();
        } else {
            tableBody.innerHTML = `<tr><td colspan="${headers.length}" style="text-align:center;color:red">Failed to fetch data or DB not configured</td></tr>`;
        }
    } catch (error) {
        console.error(error);
        tableBody.innerHTML = `<tr><td colspan="${headers.length}" style="text-align:center;color:red">Cannot connect to server. Check if backend is running.</td></tr>`;
    }
}

// Render Data Rows
function renderTableData(searchQuery = '') {
    const config = tablesConfig[currentTable];
    
    // Search Filtering
    let filteredData = tableData;
    if (searchQuery) {
        filteredData = tableData.filter(row => {
            return Object.values(row).some(val => 
                val !== null && String(val).toLowerCase().includes(searchQuery)
            );
        });
    }

    if (filteredData.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="${config.fields.length + 2}" style="text-align:center">No records found.</td></tr>`;
        return;
    }

    tableBody.innerHTML = filteredData.map(row => {
        const pkValue = row[config.pk];
        let tds = `<td><strong>${pkValue}</strong></td>`;
        
        config.fields.forEach(field => {
            let val = row[field.name];
            if(field.type === 'date' && val) val = formatDate(val);
            if(field.type === 'password') val = '••••••••'; // mask password
            tds += `<td>${val || '-'}</td>`;
        });
        
        tds += `
            <td class="actions">
                <button class="btn edit-btn" onclick="openEditModal('${pkValue}')"><i class="fa-solid fa-pen"></i> Edit</button>
                <button class="btn danger-btn" onclick="deleteRecord('${pkValue}')"><i class="fa-solid fa-trash"></i> Delete</button>
            </td>
        `;
        return `<tr>${tds}</tr>`;
    }).join('');
}

// Open Form Modal for Create
function openAddModal() {
    editingId = null;
    modalTitle.textContent = 'Add ' + tablesConfig[currentTable].title.slice(0, -1);
    buildForm();
    formModal.classList.add('active');
}

// Open Form Modal for Edit
function openEditModal(id) {
    editingId = id;
    modalTitle.textContent = 'Edit ' + tablesConfig[currentTable].title.slice(0, -1);
    const rowData = tableData.find(row => String(row[tablesConfig[currentTable].pk]) === String(id));
    buildForm(rowData);
    formModal.classList.add('active');
}

// Build dynamic form fields inside modal
function buildForm(data = null) {
    const config = tablesConfig[currentTable];
    let html = '';
    
    // For driving_license since pk is string and not auto_increment, user must input it
    if(currentTable === 'driving_license' && !data) {
        html += `
            <div class="form-group">
                <label>${config.pk.toUpperCase()}</label>
                <input type="text" name="${config.pk}" required>
            </div>
        `;
    }

    html += config.fields.map(field => {
        let val = data ? data[field.name] : '';
        if(field.type === 'date' && val) val = formatDate(val);
        
        return `
            <div class="form-group">
                <label>${field.label}</label>
                <input type="${field.type}" name="${field.name}" value="${val || ''}" ${field.name !== 'password' ? 'required' : (data ? '' : 'required')}>
            </div>
        `;
    }).join('');
    
    formFields.innerHTML = html;
}

// Handle Form Submission
async function handleFormSubmit(e) {
    e.preventDefault();
    const config = tablesConfig[currentTable];
    const formData = new FormData(recordForm);
    const data = Object.fromEntries(formData.entries());

    // Remove empty password on update so it doesn't overwrite with empty
    if(editingId && data.password === "") {
        delete data.password;
    }

    try {
        const method = editingId ? 'PUT' : 'POST';
        const url = editingId ? `${apiUrl}/${currentTable}/${editingId}` : `${apiUrl}/${currentTable}`;
        
        const response = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });

        if (response.ok) {
            formModal.classList.remove('active');
            loadTable(currentTable);
        } else {
            const err = await response.json();
            alert('Error: ' + err.error);
        }
    } catch (error) {
        console.error(error);
        alert('Failed to save record.');
    }
}

// Delete Record
async function deleteRecord(id) {
    if(!confirm('Are you sure you want to delete this record?')) return;
    try {
        const response = await fetch(`${apiUrl}/${currentTable}/${id}`, { method: 'DELETE' });
        if(response.ok) {
            loadTable(currentTable);
        } else {
            alert('Failed to delete');
        }
    } catch (error) {
        console.error(error);
    }
}

// Run app
init();
