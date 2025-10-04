// Graceful Ledger - Church Financial Management System
// JavaScript functionality for income/expense tracking and calculations

class ChurchFinanceManager {
    constructor() {
        this.records = this.loadRecords();
        this.currentFilter = 'all';
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.setDefaultDates();
        this.updateDisplay();
        this.showNotification('Welcome to Encounter Rhema Ministries!', 'info');
    }

    setupEventListeners() {
        // Tab switching
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.switchTab(e.target.dataset.tab));
        });

        // Form submissions
        document.getElementById('incomeEntryForm').addEventListener('submit', (e) => this.handleIncomeSubmit(e));
        document.getElementById('expenseEntryForm').addEventListener('submit', (e) => this.handleExpenseSubmit(e));

        // Filter controls
        document.getElementById('filterType').addEventListener('change', (e) => this.filterRecords(e.target.value));
        document.getElementById('filterDate').addEventListener('change', (e) => this.filterByDate(e.target.value));
        document.getElementById('clearFilters').addEventListener('click', () => this.clearFilters());

        // Export buttons
        document.getElementById('exportCSV').addEventListener('click', () => this.exportToCSV());
        document.getElementById('printReport').addEventListener('click', () => this.printReport());
        document.getElementById('clearAllData').addEventListener('click', () => this.confirmClearAllData());

        // Modal controls
        document.getElementById('cancelBtn').addEventListener('click', () => this.closeModal());
        document.getElementById('confirmBtn').addEventListener('click', () => this.handleModalConfirm());

        // Notification close
        document.getElementById('closeNotification').addEventListener('click', () => this.closeNotification());
    }

    setDefaultDates() {
        const today = new Date().toISOString().split('T')[0];
        document.getElementById('incomeDate').value = today;
        document.getElementById('expenseDate').value = today;
    }

    switchTab(tab) {
        // Update tab buttons
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-tab="${tab}"]`).classList.add('active');

        // Update form containers
        document.querySelectorAll('.form-container').forEach(container => {
            container.classList.remove('active');
        });
        document.getElementById(`${tab}Form`).classList.add('active');
    }

    handleIncomeSubmit(e) {
        e.preventDefault();
        const formData = new FormData(e.target);
        const incomeRecord = {
            id: Date.now(),
            type: 'income',
            date: formData.get('date'),
            amount: parseFloat(formData.get('amount')),
            source: formData.get('source'),
            description: formData.get('description') || '',
            timestamp: new Date().toISOString()
        };

        this.addRecord(incomeRecord);
        e.target.reset();
        this.setDefaultDates();
        this.showNotification('Income record added successfully!', 'success');
    }

    handleExpenseSubmit(e) {
        e.preventDefault();
        const formData = new FormData(e.target);
        const expenseRecord = {
            id: Date.now(),
            type: 'expense',
            date: formData.get('date'),
            amount: parseFloat(formData.get('amount')),
            category: formData.get('category'),
            description: formData.get('description'),
            timestamp: new Date().toISOString()
        };

        this.addRecord(expenseRecord);
        e.target.reset();
        this.setDefaultDates();
        this.showNotification('Expense record added successfully!', 'success');
    }

    addRecord(record) {
        this.records.push(record);
        this.saveRecords();
        this.updateDisplay();
    }

    deleteRecord(id) {
        this.records = this.records.filter(record => record.id !== id);
        this.saveRecords();
        this.updateDisplay();
        this.showNotification('Record deleted successfully!', 'success');
    }

    filterRecords(type) {
        this.currentFilter = type;
        this.updateDisplay();
    }

    filterByDate(date) {
        if (!date) {
            this.updateDisplay();
            return;
        }

        const filteredRecords = this.records.filter(record => record.date === date);
        this.displayRecords(filteredRecords);
    }

    clearFilters() {
        document.getElementById('filterType').value = 'all';
        document.getElementById('filterDate').value = '';
        this.currentFilter = 'all';
        this.updateDisplay();
    }

    updateDisplay() {
        this.updateSummary();
        this.displayRecords();
    }

    updateSummary() {
        const totalIncome = this.records
            .filter(record => record.type === 'income')
            .reduce((sum, record) => sum + record.amount, 0);

        const totalExpenses = this.records
            .filter(record => record.type === 'expense')
            .reduce((sum, record) => sum + record.amount, 0);

        const netBalance = totalIncome - totalExpenses;

        // Update header stats
        document.getElementById('totalIncome').textContent = this.formatCurrency(totalIncome);
        document.getElementById('totalExpenses').textContent = this.formatCurrency(totalExpenses);
        document.getElementById('netBalance').textContent = this.formatCurrency(netBalance);

        // Update summary cards
        document.getElementById('summaryIncome').textContent = this.formatCurrency(totalIncome);
        document.getElementById('summaryExpenses').textContent = this.formatCurrency(totalExpenses);
        document.getElementById('summaryBalance').textContent = this.formatCurrency(netBalance);

        // Update balance color based on positive/negative
        const balanceElement = document.getElementById('netBalance');
        const summaryBalanceElement = document.getElementById('summaryBalance');
        
        if (netBalance >= 0) {
            balanceElement.className = 'stat-value balance';
            summaryBalanceElement.style.color = '#10b981';
        } else {
            balanceElement.className = 'stat-value expense';
            summaryBalanceElement.style.color = '#ef4444';
        }
    }

    displayRecords(recordsToShow = null) {
        const tbody = document.getElementById('recordsTableBody');
        let records = recordsToShow || this.records;

        // Apply type filter
        if (this.currentFilter !== 'all') {
            records = records.filter(record => record.type === this.currentFilter);
        }

        // Sort by date (newest first)
        records.sort((a, b) => new Date(b.date) - new Date(a.date));

        if (records.length === 0) {
            tbody.innerHTML = '<tr class="no-records"><td colspan="6">No records found. Start by adding income or expenses above.</td></tr>';
            return;
        }

        tbody.innerHTML = records.map(record => `
            <tr class="fade-in">
                <td>${this.formatDate(record.date)}</td>
                <td>
                    <span class="type-badge ${record.type}">
                        <i class="fas fa-${record.type === 'income' ? 'plus' : 'minus'}-circle"></i>
                        ${record.type.charAt(0).toUpperCase() + record.type.slice(1)}
                    </span>
                </td>
                <td>${record.source || record.category}</td>
                <td>${record.description}</td>
                <td class="amount-${record.type}">${this.formatCurrency(record.amount)}</td>
                <td>
                    <div class="action-buttons">
                        <button class="btn btn-small btn-outline" onclick="churchFinance.deleteRecord(${record.id})">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');
    }

    formatCurrency(amount) {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(amount);
    }

    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    }

    exportToCSV() {
        const headers = ['Date', 'Type', 'Category/Source', 'Description', 'Amount'];
        const csvContent = [
            headers.join(','),
            ...this.records.map(record => [
                record.date,
                record.type,
                record.source || record.category,
                `"${record.description}"`,
                record.amount
            ].join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `church-finance-${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);

        this.showNotification('CSV file exported successfully!', 'success');
    }

    printReport() {
        window.print();
        this.showNotification('Print dialog opened!', 'info');
    }

    confirmClearAllData() {
        this.showModal(
            'Clear All Data',
            'Are you sure you want to delete all financial records? This action cannot be undone.',
            () => this.clearAllData()
        );
    }

    clearAllData() {
        this.records = [];
        this.saveRecords();
        this.updateDisplay();
        this.closeModal();
        this.showNotification('All data has been cleared!', 'warning');
    }

    showModal(title, message, onConfirm) {
        const modal = document.getElementById('confirmModal');
        const modalTitle = modal.querySelector('h3');
        const modalMessage = modal.querySelector('#modalMessage');
        
        modalTitle.textContent = title;
        modalMessage.textContent = message;
        
        // Store the confirm callback
        this.modalConfirmCallback = onConfirm;
        
        modal.style.display = 'block';
    }

    closeModal() {
        document.getElementById('confirmModal').style.display = 'none';
        this.modalConfirmCallback = null;
    }

    handleModalConfirm() {
        if (this.modalConfirmCallback) {
            this.modalConfirmCallback();
        }
        this.closeModal();
    }

    showNotification(message, type = 'success') {
        const notification = document.getElementById('notification');
        const messageElement = document.getElementById('notificationMessage');
        
        messageElement.textContent = message;
        notification.className = `notification ${type}`;
        notification.style.display = 'flex';
        
        // Auto-hide after 5 seconds
        setTimeout(() => {
            this.closeNotification();
        }, 5000);
    }

    closeNotification() {
        document.getElementById('notification').style.display = 'none';
    }

    saveRecords() {
        localStorage.setItem('churchFinanceRecords', JSON.stringify(this.records));
    }

    loadRecords() {
        const saved = localStorage.getItem('churchFinanceRecords');
        return saved ? JSON.parse(saved) : [];
    }
}

// Additional utility functions
function addTypeBadgeStyles() {
    const style = document.createElement('style');
    style.textContent = `
        .type-badge {
            display: inline-flex;
            align-items: center;
            gap: 0.25rem;
            padding: 0.25rem 0.5rem;
            border-radius: 15px;
            font-size: 0.8rem;
            font-weight: 500;
        }
        
        .type-badge.income {
            background: #dcfce7;
            color: #166534;
        }
        
        .type-badge.expense {
            background: #fef2f2;
            color: #991b1b;
        }
    `;
    document.head.appendChild(style);
}

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    addTypeBadgeStyles();
    window.churchFinance = new ChurchFinanceManager();
});

// Close modal when clicking outside
window.addEventListener('click', (e) => {
    const modal = document.getElementById('confirmModal');
    if (e.target === modal) {
        window.churchFinance.closeModal();
    }
});

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
    // Escape key closes modal
    if (e.key === 'Escape') {
        window.churchFinance.closeModal();
    }
    
    // Ctrl+S saves/refreshes data
    if (e.ctrlKey && e.key === 's') {
        e.preventDefault();
        window.churchFinance.saveRecords();
        window.churchFinance.showNotification('Data saved!', 'info');
    }
});

// Auto-save every 30 seconds
setInterval(() => {
    if (window.churchFinance) {
        window.churchFinance.saveRecords();
    }
}, 30000);
