// Application State
const AppState = {
    transactions: [],
    role: 'viewer', // 'viewer' or 'admin'
    theme: 'light',
    filters: {
        search: '',
        type: 'all',
        category: 'all',
        sort: 'date-desc'
    },
    charts: {
        balance: null,
        category: null
    }
};

// Initial Mock Data
const mockData = [
    { id: '1', date: '2023-10-01', amount: 4500.00, category: 'Salary', type: 'income', description: 'Monthly Salary' },
    { id: '2', date: '2023-10-02', amount: 800.00, category: 'Housing', type: 'expense', description: 'Rent' },
    { id: '3', date: '2023-10-05', amount: 150.50, category: 'Food', type: 'expense', description: 'Groceries' },
    { id: '4', date: '2023-10-10', amount: 50.00, category: 'Utilities', type: 'expense', description: 'Internet Bill' },
    { id: '5', date: '2023-10-15', amount: 200.00, category: 'Freelance', type: 'income', description: 'Web Design Project' },
    { id: '6', date: '2023-10-20', amount: 65.00, category: 'Entertainment', type: 'expense', description: 'Movie Night' }
];

// UI Enhancements
document.addEventListener('DOMContentLoaded', () => {
    // Other setup like initializing data
    
    // Sidebar toggle functionality
    const sidebar = document.getElementById('sidebar');
    const sidebarToggle = document.getElementById('sidebar-toggle');
    if (sidebarToggle && sidebar) {
        sidebarToggle.addEventListener('click', () => {
            sidebar.classList.toggle('collapsed');
        });
    }
});
// Formatting Utilities
const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
};
const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
};
const generateId = () => Math.random().toString(36).substr(2, 9);

// Data Initialization
function initData() {
    const saved = localStorage.getItem('finance_data');
    if (saved) {
        AppState.transactions = JSON.parse(saved);
    } else {
        AppState.transactions = [...mockData];
        saveData();
    }
    
    const savedTheme = localStorage.getItem('finance_theme') || 'light';
    setTheme(savedTheme);
    
    updateUI();
}

function saveData() {
    localStorage.setItem('finance_data', JSON.stringify(AppState.transactions));
}

// UI Updates
function updateUI() {
    updateSummaryCards();
    updateCharts();
    updateInsights();
    renderTransactionsTable();
    populateCategoryFilter();
}

function updateSummaryCards() {
    let income = 0;
    let expense = 0;

    AppState.transactions.forEach(t => {
        const amt = parseFloat(t.amount);
        if (t.type === 'income') income += amt;
        else expense += amt;
    });

    const balance = income - expense;

    document.getElementById('total-balance').textContent = formatCurrency(balance);
    document.getElementById('total-income').textContent = formatCurrency(income);
    document.getElementById('total-expense').textContent = formatCurrency(expense);
}

// Charts (Using Chart.js)
function updateCharts() {
    const isDark = AppState.theme === 'dark';
    const textColor = isDark ? '#9ca3af' : '#4b5563';
    const gridColor = isDark ? '#374151' : '#e5e7eb';
    
    Chart.defaults.color = textColor;
    Chart.defaults.font.family = "'Inter', sans-serif";

    // Prepare data
    const sortedTx = [...AppState.transactions].sort((a,b) => new Date(a.date) - new Date(b.date));
    const dates = [];
    const balances = [];
    let runningBalance = 0;

    sortedTx.forEach(t => {
        dates.push(formatDate(t.date));
        runningBalance += t.type === 'income' ? parseFloat(t.amount) : -parseFloat(t.amount);
        balances.push(runningBalance);
    });

    // Destroy existing charts
    if(AppState.charts.balance) AppState.charts.balance.destroy();
    if(AppState.charts.category) AppState.charts.category.destroy();

    // Balance Chart
    const ctxBalance = document.getElementById('balanceChart').getContext('2d');
    AppState.charts.balance = new Chart(ctxBalance, {
        type: 'line',
        data: {
            labels: dates,
            datasets: [{
                label: 'Balance',
                data: balances,
                borderColor: '#6366f1',
                backgroundColor: 'rgba(99, 102, 241, 0.1)',
                borderWidth: 2,
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                x: { grid: { display: false } },
                y: { grid: { color: gridColor } }
            }
        }
    });

    // Category Chart Prepare Data
    const expensesByCategory = {};
    AppState.transactions.filter(t => t.type === 'expense').forEach(t => {
        expensesByCategory[t.category] = (expensesByCategory[t.category] || 0) + parseFloat(t.amount);
    });

    const categories = Object.keys(expensesByCategory);
    const amounts = Object.values(expensesByCategory);
    const colors = ['#ef4444', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#ec4899'];

    const ctxCat = document.getElementById('categoryChart').getContext('2d');
    AppState.charts.category = new Chart(ctxCat, {
        type: 'doughnut',
        data: {
            labels: categories.length ? categories : ['No Data'],
            datasets: [{
                data: amounts.length ? amounts : [1],
                backgroundColor: amounts.length ? colors : [gridColor],
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '70%',
            plugins: {
                legend: { position: 'right' }
            }
        }
    });
}

// Insights Generation
function updateInsights() {
    const list = document.getElementById('insights-list');
    list.innerHTML = '';

    const expenses = AppState.transactions.filter(t => t.type === 'expense');
    
    // Insight 1: Highest spending category
    if(expenses.length > 0) {
        const catTotals = {};
        expenses.forEach(t => catTotals[t.category] = (catTotals[t.category] || 0) + parseFloat(t.amount));
        const topCat = Object.keys(catTotals).reduce((a, b) => catTotals[a] > catTotals[b] ? a : b);
        
        list.innerHTML += `
            <li class="insight-item">
                <div class="insight-label">Highest Spending Category</div>
                <div class="insight-value text-expense">${topCat} (${formatCurrency(catTotals[topCat])})</div>
            </li>
        `;
    }

    // Insight 2: Largest Transaction
    if(AppState.transactions.length > 0) {
        const maxTx = [...AppState.transactions].sort((a,b) => b.amount - a.amount)[0];
        list.innerHTML += `
            <li class="insight-item">
                <div class="insight-label">Largest Single Transaction</div>
                <div class="insight-value">${maxTx.description} (${formatCurrency(maxTx.amount)})</div>
            </li>
        `;
    }
    
    // Default insight if empty
    if(list.innerHTML === '') {
        list.innerHTML = `<li class="insight-item"><div class="insight-label">No insights yet. Add data!</div></li>`;
    }
}

// Table Rendering
function renderTransactionsTable() {
    const tbody = document.getElementById('transactions-body');
    const emptyState = document.getElementById('empty-state');
    tbody.innerHTML = '';

    // Apply Filters
    let filtered = AppState.transactions.filter(t => {
        const matchSearch = t.description.toLowerCase().includes(AppState.filters.search.toLowerCase()) || 
                            t.category.toLowerCase().includes(AppState.filters.search.toLowerCase());
        const matchType = AppState.filters.type === 'all' || t.type === 'AppState.filters.type' || t.type === AppState.filters.type;
        const matchCat = AppState.filters.category === 'all' || t.category === AppState.filters.category;
        
        return matchSearch && matchType && matchCat;
    });

    // Apply Sort
    filtered.sort((a, b) => {
        switch(AppState.filters.sort) {
            case 'date-desc': return new Date(b.date) - new Date(a.date);
            case 'date-asc': return new Date(a.date) - new Date(b.date);
            case 'amount-desc': return b.amount - a.amount;
            case 'amount-asc': return a.amount - b.amount;
            default: return 0;
        }
    });

    if (filtered.length === 0) {
        emptyState.classList.remove('hidden');
    } else {
        emptyState.classList.add('hidden');
        filtered.forEach(t => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${formatDate(t.date)}</td>
                <td><strong>${t.description}</strong></td>
                <td>${t.category}</td>
                <td><span class="badge ${t.type}">${t.type}</span></td>
                <td class="text-right font-semibold ${t.type === 'income' ? 'text-income' : ''}">
                    ${t.type === 'income' ? '+' : '-'}${formatCurrency(t.amount)}
                </td>
                <td class="text-center admin-only">
                    <button class="btn btn-danger-ghost" onclick="deleteTransaction('${t.id}')">
                        <i class="ph ph-trash"></i>
                    </button>
                </td>
            `;
            tbody.appendChild(tr);
        });
    }
}

function populateCategoryFilter() {
    const select = document.getElementById('filter-category');
    // keep only 'all'
    select.innerHTML = '<option value="all">All Categories</option>';
    
    const categories = [...new Set(AppState.transactions.map(t => t.category))].sort();
    categories.forEach(c => {
        select.innerHTML += `<option value="${c}">${c}</option>`;
    });
    select.value = AppState.filters.category; // restore selection
}

// Interactivity Handlers
document.getElementById('search-input').addEventListener('input', (e) => {
    AppState.filters.search = e.target.value;
    renderTransactionsTable();
});

document.getElementById('filter-type').addEventListener('change', (e) => {
    AppState.filters.type = e.target.value;
    renderTransactionsTable();
});

document.getElementById('filter-category').addEventListener('change', (e) => {
    AppState.filters.category = e.target.value;
    renderTransactionsTable();
});

document.getElementById('sort-by').addEventListener('change', (e) => {
    AppState.filters.sort = e.target.value;
    renderTransactionsTable();
});

// Role State
document.getElementById('role-select').addEventListener('change', (e) => {
    AppState.role = e.target.value;
    document.body.className = AppState.role === 'viewer' ? 'role-viewer' : '';
    // Optional Theme class might be lost here, handle carefully
    if(AppState.theme === 'dark') document.body.setAttribute('data-theme', 'dark');
});

// Theme Toggle
function setTheme(theme) {
    AppState.theme = theme;
    if (theme === 'dark') {
        document.body.setAttribute('data-theme', 'dark');
        document.getElementById('theme-toggle').innerHTML = '<i class="ph ph-sun"></i>';
    } else {
        document.body.removeAttribute('data-theme');
        document.getElementById('theme-toggle').innerHTML = '<i class="ph ph-moon"></i>';
    }
    localStorage.setItem('finance_theme', theme);
    // Redraw charts for color update
    if(AppState.transactions.length) updateCharts();
}

document.getElementById('theme-toggle').addEventListener('click', () => {
    setTheme(AppState.theme === 'light' ? 'dark' : 'light');
});

// Modal & Form Handlers
const modal = document.getElementById('transaction-modal');

document.getElementById('btn-add-transaction').addEventListener('click', () => {
    document.getElementById('transaction-form').reset();
    document.getElementById('form-date').valueAsDate = new Date();
    modal.classList.remove('hidden');
});

const closeModal = () => modal.classList.add('hidden');
document.getElementById('btn-close-modal').addEventListener('click', closeModal);
document.getElementById('btn-cancel-modal').addEventListener('click', closeModal);

document.getElementById('transaction-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const newTx = {
        id: generateId(),
        type: document.getElementById('form-type').value,
        amount: parseFloat(document.getElementById('form-amount').value),
        date: document.getElementById('form-date').value,
        category: document.getElementById('form-category').value,
        description: document.getElementById('form-description').value
    };

    AppState.transactions.push(newTx);
    saveData();
    updateUI();
    closeModal();
});

// Admin global deletion fn
window.deleteTransaction = (id) => {
    if(confirm('Are you sure you want to delete this transaction?')) {
        AppState.transactions = AppState.transactions.filter(t => t.id !== id);
        saveData();
        updateUI();
    }
};

// Mobile sidebar toggle
document.getElementById('mobile-toggle').addEventListener('click', () => {
    document.getElementById('sidebar').classList.toggle('open');
});

// Init
document.body.className = AppState.role === 'viewer' ? 'role-viewer' : '';
initData();