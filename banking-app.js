// Banking App JavaScript

// State Management
const appState = {
    profile: {
        name: 'John Doe',
        dob: '1990-01-01',
        sex: 'Male',
        country: 'Nigeria',
        accountNumber: '1234567890',
        email: 'john@example.com',
        phone: '+234 801 234 5678',
        photo: 'https://via.placeholder.com/200'
    },
    balances: {
        main: 0,
        wallet: 0,
        debitWallet: 0,
        creditWallet: 0,
        usd: 0,
        eur: 0,
        gbp: 0,
        ngn: 0,
        btc: 0,
        trx: 0,
        ton: 0
    },
    walletAddresses: {
        debit: 'N/A',
        credit: 'N/A',
        btc: 'N/A',
        trx: 'N/A',
        ton: 'N/A'
    },
    transactions: [],
    alerts: {
        transactionSMS: true,
        balanceSMS: true,
        loginSMS: true,
        transactionEmail: true,
        balanceEmail: false,
        securityEmail: true
    },
    selectedBank: null
};

// Currency Exchange Rates (simplified)
const exchangeRates = {
    USD: { NGN: 1550, EUR: 0.92, GBP: 0.79 },
    EUR: { NGN: 1685, USD: 1.09, GBP: 0.86 },
    GBP: { NGN: 1960, USD: 1.27, EUR: 1.16 },
    NGN: { USD: 0.000645, EUR: 0.000593, GBP: 0.00051 }
};

// Initialize App
document.addEventListener('DOMContentLoaded', function() {
    loadFromLocalStorage();
    updateUI();
});

// Tab Navigation
function showTab(tabId) {
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    document.getElementById(tabId).classList.add('active');
}

function showTransferTab(tabId) {
    document.querySelectorAll('#transfers .tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    document.getElementById(tabId).classList.add('active');
    
    document.querySelectorAll('#transfers .tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');
}

// Modal Functions
function openModal(modalId) {
    document.getElementById(modalId).classList.add('active');
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
}

// Credit Operations
function openCreditModal() {
    openModal('creditModal');
}

function executeCredit() {
    const amount = parseFloat(document.getElementById('creditAmount').value);
    const description = document.getElementById('creditDescription').value || 'Credit transaction';
    
    if (isNaN(amount) || amount <= 0) {
        showStatus('Please enter a valid amount', 'error');
        return;
    }
    
    appState.balances.main += amount;
    addTransaction('credit', amount, description);
    updateUI();
    sendAlerts('credit', amount, description);
    closeModal('creditModal');
    showStatus(`Successfully credited ₦${amount.toLocaleString()}`, 'success');
    
    document.getElementById('creditAmount').value = '';
    document.getElementById('creditDescription').value = '';
    saveToLocalStorage();
}

// Debit Operations
function openDebitModal() {
    openModal('debitModal');
}

function executeDebit() {
    const amount = parseFloat(document.getElementById('debitAmount').value);
    const description = document.getElementById('debitDescription').value || 'Debit transaction';
    
    if (isNaN(amount) || amount <= 0) {
        showStatus('Please enter a valid amount', 'error');
        return;
    }
    
    if (amount > appState.balances.main) {
        showStatus('Insufficient balance', 'error');
        return;
    }
    
    appState.balances.main -= amount;
    addTransaction('debit', amount, description);
    updateUI();
    sendAlerts('debit', amount, description);
    closeModal('debitModal');
    showStatus(`Successfully debited ₦${amount.toLocaleString()}`, 'success');
    
    document.getElementById('debitAmount').value = '';
    document.getElementById('debitDescription').value = '';
    saveToLocalStorage();
}

// Edit Balance
function openEditBalanceModal() {
    openModal('editBalanceModal');
}

function executeEditBalance() {
    const newBalance = parseFloat(document.getElementById('newBalance').value);
    const reason = document.getElementById('balanceReason').value || 'Balance adjustment';
    
    if (isNaN(newBalance) || newBalance < 0) {
        showStatus('Please enter a valid balance', 'error');
        return;
    }
    
    const oldBalance = appState.balances.main;
    const difference = newBalance - oldBalance;
    
    appState.balances.main = newBalance;
    addTransaction('adjust', difference, reason);
    updateUI();
    sendAlerts('balance', newBalance, reason);
    closeModal('editBalanceModal');
    showStatus(`Balance updated from ₦${oldBalance.toLocaleString()} to ₦${newBalance.toLocaleString()}`, 'success');
    
    document.getElementById('newBalance').value = '';
    document.getElementById('balanceReason').value = '';
    saveToLocalStorage();
}

// Profile Management
function openEditProfileModal() {
    document.getElementById('editName').value = appState.profile.name;
    document.getElementById('editDOB').value = appState.profile.dob;
    document.getElementById('editSex').value = appState.profile.sex;
    document.getElementById('editCountry').value = appState.profile.country;
    document.getElementById('editEmail').value = appState.profile.email;
    document.getElementById('editPhone').value = appState.profile.phone;
    openModal('editProfileModal');
}

function saveProfile() {
    appState.profile.name = document.getElementById('editName').value;
    appState.profile.dob = document.getElementById('editDOB').value;
    appState.profile.sex = document.getElementById('editSex').value;
    appState.profile.country = document.getElementById('editCountry').value;
    appState.profile.email = document.getElementById('editEmail').value;
    appState.profile.phone = document.getElementById('editPhone').value;
    
    updateUI();
    closeModal('editProfileModal');
    showStatus('Profile updated successfully', 'success');
    saveToLocalStorage();
}

function uploadProfilePhoto(event) {
    const file = event.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            appState.profile.photo = e.target.result;
            document.getElementById('profilePhoto').src = e.target.result;
            saveToLocalStorage();
        };
        reader.readAsDataURL(file);
    }
}

// Wallet Functions
function generateWalletAddress() {
    const debitAddress = 'NW' + generateRandomString(32);
    const creditAddress = 'NC' + generateRandomString(32);
    
    appState.walletAddresses.debit = debitAddress;
    appState.walletAddresses.credit = creditAddress;
    
    updateUI();
    showStatus('New wallet addresses generated successfully', 'success');
    saveToLocalStorage();
}

function generateRandomString(length) {
    const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
        result += characters.charAt(Math.floor(Math.random() * characters.length));
    }
    return result;
}

function openFundWalletModal() {
    openModal('fundWalletModal');
}

function executeFundWallet() {
    const walletType = document.getElementById('fundWalletType').value;
    const amount = parseFloat(document.getElementById('fundWalletAmount').value);
    
    if (isNaN(amount) || amount <= 0) {
        showStatus('Please enter a valid amount', 'error');
        return;
    }
    
    if (walletType === 'debit') {
        appState.balances.debitWallet += amount;
    } else {
        appState.balances.creditWallet += amount;
    }
    
    addTransaction('wallet', amount, `Funded ${walletType} wallet`);
    updateUI();
    sendAlerts('wallet', amount, `Wallet funding - ${walletType}`);
    closeModal('fundWalletModal');
    showStatus(`Successfully funded ${walletType} wallet with ₦${amount.toLocaleString()}`, 'success');
    
    document.getElementById('fundWalletAmount').value = '';
    saveToLocalStorage();
}

function openWithdrawWalletModal() {
    openModal('withdrawWalletModal');
}

function executeWithdrawWallet() {
    const walletType = document.getElementById('withdrawWalletType').value;
    const amount = parseFloat(document.getElementById('withdrawWalletAmount').value);
    
    if (isNaN(amount) || amount <= 0) {
        showStatus('Please enter a valid amount', 'error');
        return;
    }
    
    if (walletType === 'debit' && amount > appState.balances.debitWallet) {
        showStatus('Insufficient debit wallet balance', 'error');
        return;
    }
    
    if (walletType === 'credit' && amount > appState.balances.creditWallet) {
        showStatus('Insufficient credit wallet balance', 'error');
        return;
    }
    
    if (walletType === 'debit') {
        appState.balances.debitWallet -= amount;
    } else {
        appState.balances.creditWallet -= amount;
    }
    
    addTransaction('wallet', -amount, `Withdrawn from ${walletType} wallet`);
    updateUI();
    sendAlerts('wallet', -amount, `Wallet withdrawal - ${walletType}`);
    closeModal('withdrawWalletModal');
    showStatus(`Successfully withdrew ₦${amount.toLocaleString()} from ${walletType} wallet`, 'success');
    
    document.getElementById('withdrawWalletAmount').value = '';
    saveToLocalStorage();
}

function openWalletTransferModal() {
    const amount = prompt('Enter amount to transfer from Debit to Credit Wallet:');
    const transferAmount = parseFloat(amount);
    
    if (isNaN(transferAmount) || transferAmount <= 0) {
        showStatus('Please enter a valid amount', 'error');
        return;
    }
    
    if (transferAmount > appState.balances.debitWallet) {
        showStatus('Insufficient debit wallet balance', 'error');
        return;
    }
    
    appState.balances.debitWallet -= transferAmount;
    appState.balances.creditWallet += transferAmount;
    
    addTransaction('wallet', transferAmount, 'Wallet transfer: Debit to Credit');
    updateUI();
    sendAlerts('wallet', transferAmount, 'Internal wallet transfer');
    showStatus(`Successfully transferred ₦${transferAmount.toLocaleString()} from Debit to Credit wallet`, 'success');
    saveToLocalStorage();
}

// Blockchain Functions
function generateCryptoAddress() {
    const btcAddress = 'bc1' + generateRandomString(39);
    const trxAddress = 'T' + generateRandomString(33);
    const tonAddress = 'UQC' + generateRandomString(48);
    
    appState.walletAddresses.btc = btcAddress;
    appState.walletAddresses.trx = trxAddress;
    appState.walletAddresses.ton = tonAddress;
    
    updateUI();
    showStatus('New cryptocurrency addresses generated successfully', 'success');
    saveToLocalStorage();
}

function openCryptoTransferModal(cryptoType) {
    document.getElementById('cryptoType').value = cryptoType;
    document.getElementById('cryptoRecipientAddress').value = '';
    document.getElementById('cryptoAmount').value = '';
    openModal('cryptoTransferModal');
}

function executeCryptoTransfer() {
    const cryptoType = document.getElementById('cryptoType').value;
    const recipientAddress = document.getElementById('cryptoRecipientAddress').value;
    const amount = parseFloat(document.getElementById('cryptoAmount').value);
    
    if (!recipientAddress || recipientAddress.length < 10) {
        showStatus('Please enter a valid wallet address', 'error');
        return;
    }
    
    if (isNaN(amount) || amount <= 0) {
        showStatus('Please enter a valid amount', 'error');
        return;
    }
    
    let balance = 0;
    if (cryptoType === 'BTC') balance = appState.balances.btc;
    else if (cryptoType === 'TRX') balance = appState.balances.trx;
    else if (cryptoType === 'TON') balance = appState.balances.ton;
    
    if (amount > balance) {
        showStatus(`Insufficient ${cryptoType} balance`, 'error');
        return;
    }
    
    if (cryptoType === 'BTC') appState.balances.btc -= amount;
    else if (cryptoType === 'TRX') appState.balances.trx -= amount;
    else if (cryptoType === 'TON') appState.balances.ton -= amount;
    
    addTransaction('crypto', amount, `Sent ${cryptoType} to ${recipientAddress.substring(0, 8)}...`);
    updateUI();
    sendAlerts('crypto', amount, `Crypto transfer - ${cryptoType}`);
    closeModal('cryptoTransferModal');
    showStatus(`Successfully sent ${amount} ${cryptoType} to wallet`, 'success');
    saveToLocalStorage();
}

// International Banking
function openCurrencyConverterModal() {
    openModal('currencyConverterModal');
    document.getElementById('conversionResult').textContent = '';
}

function executeCurrencyConversion() {
    const from = document.getElementById('convertFrom').value;
    const to = document.getElementById('convertTo').value;
    const amount = parseFloat(document.getElementById('convertAmount').value);
    
    if (isNaN(amount) || amount <= 0) {
        showStatus('Please enter a valid amount', 'error');
        return;
    }
    
    let convertedAmount;
    if (from === to) {
        convertedAmount = amount;
    } else if (exchangeRates[from] && exchangeRates[from][to]) {
        convertedAmount = amount * exchangeRates[from][to];
    } else {
        showStatus('Currency conversion not available', 'error');
        return;
    }
    
    const symbols = { USD: '$', EUR: '€', GBP: '£', NGN: '₦' };
    document.getElementById('conversionResult').textContent = 
        `${symbols[from]}${amount.toLocaleString()} = ${symbols[to]}${convertedAmount.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}`;
}

function openInternationalDepositModal(currency) {
    document.getElementById('depositCurrency').value = currency;
    document.getElementById('depositAmount').value = '';
    openModal('internationalDepositModal');
}

function executeInternationalDeposit() {
    const currency = document.getElementById('depositCurrency').value;
    const amount = parseFloat(document.getElementById('depositAmount').value);
    
    if (isNaN(amount) || amount <= 0) {
        showStatus('Please enter a valid amount', 'error');
        return;
    }
    
    if (currency === 'USD') appState.balances.usd += amount;
    else if (currency === 'EUR') appState.balances.eur += amount;
    else if (currency === 'GBP') appState.balances.gbp += amount;
    else if (currency === 'NGN') appState.balances.ngn += amount;
    
    addTransaction('international', amount, `Deposited ${currency}`);
    updateUI();
    sendAlerts('international', amount, `International deposit - ${currency}`);
    closeModal('internationalDepositModal');
    showStatus(`Successfully deposited ${currency}${amount.toLocaleString()}`, 'success');
    saveToLocalStorage();
}

// Bank Transfers
function selectBank(element, bankName) {
    document.querySelectorAll('.bank-item').forEach(item => {
        item.classList.remove('selected');
    });
    element.classList.add('selected');
    appState.selectedBank = bankName;
    document.getElementById('selectedBankName').textContent = bankName;
    document.getElementById('bankTransferForm').style.display = 'block';
}

// Account name lookup simulation
document.getElementById('transferAccountNumber')?.addEventListener('input', function(e) {
    const accountNumber = e.target.value;
    if (accountNumber.length === 10) {
        document.getElementById('transferAccountName').value = 'Account Name Verified';
    } else {
        document.getElementById('transferAccountName').value = '';
    }
});

function executeBankTransfer() {
    const accountNumber = document.getElementById('transferAccountNumber').value;
    const accountName = document.getElementById('transferAccountName').value;
    const amount = parseFloat(document.getElementById('transferAmount').value);
    const description = document.getElementById('transferDescription').value || 'Bank transfer';
    
    if (accountNumber.length !== 10) {
        showStatus('Please enter a valid 10-digit account number', 'error');
        return;
    }
    
    if (!accountName) {
        showStatus('Account name not verified', 'error');
        return;
    }
    
    if (isNaN(amount) || amount <= 0) {
        showStatus('Please enter a valid amount', 'error');
        return;
    }
    
    if (amount > appState.balances.main) {
        showStatus('Insufficient balance', 'error');
        return;
    }
    
    appState.balances.main -= amount;
    addTransaction('transfer', -amount, `Transfer to ${accountNumber} at ${appState.selectedBank} - ${description}`);
    updateUI();
    sendAlerts('transfer', amount, `Bank transfer to ${appState.selectedBank}`);
    showStatus(`Successfully transferred ₦${amount.toLocaleString()} to account ${accountNumber}`, 'success');
    
    document.getElementById('transferAccountNumber').value = '';
    document.getElementById('transferAccountName').value = '';
    document.getElementById('transferAmount').value = '';
    document.getElementById('transferDescription').value = '';
    document.getElementById('bankTransferForm').style.display = 'none';
    saveToLocalStorage();
}

// Alert System
function toggleAlert(element, alertType) {
    element.classList.toggle('active');
    appState.alerts[alertType] = element.classList.contains('active');
}

function sendAlerts(type, amount, description) {
    const timestamp = new Date().toLocaleString();
    
    // Simulate SMS alert
    if (appState.alerts.transactionSMS && type !== 'balance') {
        console.log(`[SMS Alert] To: ${appState.profile.phone}`);
        console.log(`Transaction: ${description}`);
        console.log(`Amount: ${typeof amount === 'number' ? amount.toLocaleString() : amount}`);
        console.log(`Time: ${timestamp}\n`);
    }
    
    // Simulate Email alert
    if (appState.alerts.transactionEmail && type !== 'balance') {
        console.log(`[Email Alert] To: ${appState.profile.email}`);
        console.log(`Subject: Transaction Notification`);
        console.log(`Transaction: ${description}`);
        console.log(`Amount: ${typeof amount === 'number' ? amount.toLocaleString() : amount}`);
        console.log(`Time: ${timestamp}\n`);
    }
    
    showStatus('Alert notification sent', 'success');
}

function saveAlertSettings() {
    appState.profile.phone = document.getElementById('smsPhoneNumber').value;
    appState.profile.email = document.getElementById('alertEmail').value;
    saveToLocalStorage();
    showStatus('Alert settings saved successfully', 'success');
}

// Transaction Management
function addTransaction(type, amount, description) {
    const transaction = {
        id: Date.now(),
        type: type,
        amount: amount,
        description: description,
        date: new Date().toLocaleString(),
        balance: appState.balances.main
    };
    
    appState.transactions.unshift(transaction);
    if (appState.transactions.length > 100) {
        appState.transactions.pop();
    }
}

// UI Update Functions
function updateUI() {
    // Update Profile
    document.getElementById('profileName').textContent = appState.profile.name;
    document.getElementById('profileDOB').textContent = formatDate(appState.profile.dob);
    document.getElementById('profileSex').textContent = appState.profile.sex;
    document.getElementById('profileCountry').textContent = appState.profile.country;
    document.getElementById('profileAccount').textContent = appState.profile.accountNumber;
    document.getElementById('profileEmail').textContent = appState.profile.email;
    document.getElementById('profilePhone').textContent = appState.profile.phone;
    
    if (appState.profile.photo && appState.profile.photo !== 'https://via.placeholder.com/200') {
        document.getElementById('profilePhoto').src = appState.profile.photo;
    }
    
    // Update Balances
    document.getElementById('mainBalance').textContent = formatCurrency(appState.balances.main);
    document.getElementById('walletBalance').textContent = formatCurrency(appState.balances.wallet);
    document.getElementById('debitWalletBalance').textContent = formatCurrency(appState.balances.debitWallet);
    document.getElementById('creditWalletBalance').textContent = formatCurrency(appState.balances.creditWallet);
    
    // Update International Balances
    document.getElementById('usdBalance').textContent = `$${appState.balances.usd.toLocaleString()}`;
    document.getElementById('eurBalance').textContent = `€${appState.balances.eur.toLocaleString()}`;
    document.getElementById('gbpBalance').textContent = `£${appState.balances.gbp.toLocaleString()}`;
    document.getElementById('ngnBalance').textContent = `₦${appState.balances.ngn.toLocaleString()}`;
    
    // Update Crypto Balances
    document.getElementById('btcBalance').textContent = `${appState.balances.btc.toFixed(8)} BTC`;
    document.getElementById('trxBalance').textContent = `${appState.balances.trx.toFixed(8)} TRX`;
    document.getElementById('tonBalance').textContent = `${appState.balances.ton.toFixed(8)} TON`;
    
    // Calculate crypto total in USD (simplified)
    const cryptoTotal = (appState.balances.btc * 65000) + (appState.balances.trx * 0.12) + (appState.balances.ton * 5.5);
    document.getElementById('cryptoBalance').textContent = `$${cryptoTotal.toFixed(2)}`;
    
    // Update Wallet Addresses
    document.getElementById('debitWalletAddress').textContent = appState.walletAddresses.debit;
    document.getElementById('creditWalletAddress').textContent = appState.walletAddresses.credit;
    document.getElementById('btcWalletAddress').textContent = appState.walletAddresses.btc;
    document.getElementById('trxWalletAddress').textContent = appState.walletAddresses.trx;
    document.getElementById('tonWalletAddress').textContent = appState.walletAddresses.ton;
    
    // Update Transaction Count
    document.getElementById('totalTransactions').textContent = appState.transactions.length;
    
    // Update Transaction Lists
    updateTransactionLists();
}

function updateTransactionLists() {
    const recentList = document.getElementById('recentTransactions');
    const fullList = document.getElementById('fullTransactionList');
    
    const updateList = (listElement, transactions) => {
        if (transactions.length === 0) {
            listElement.innerHTML = '<li class="transaction-item" style="text-align: center; color: var(--text-secondary);">No transactions yet</li>';
            return;
        }
        
        listElement.innerHTML = transactions.map(tx => `
            <li class="transaction-item">
                <div>
                    <div class="transaction-type">${tx.description}</div>
                    <div class="transaction-date">${tx.date}</div>
                </div>
                <div class="transaction-amount ${tx.amount >= 0 ? 'credit' : 'debit'}">
                    ${tx.amount >= 0 ? '+' : ''}${formatCurrency(Math.abs(tx.amount))}
                </div>
            </li>
        `).join('');
    };
    
    updateList(recentList, appState.transactions.slice(0, 5));
    updateList(fullList, appState.transactions);
}

// Utility Functions
function formatCurrency(amount) {
    return `₦${amount.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}`;
}

function formatDate(dateString) {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

function showStatus(message, type) {
    const statusElement = document.getElementById('statusMessage');
    statusElement.textContent = message;
    statusElement.className = `status-message ${type}`;
    statusElement.style.display = 'block';
    
    setTimeout(() => {
        statusElement.style.display = 'none';
    }, 3000);
}

// Local Storage Functions
function saveToLocalStorage() {
    try {
        const dataToSave = {
            profile: appState.profile,
            balances: appState.balances,
            walletAddresses: appState.walletAddresses,
            transactions: appState.transactions,
            alerts: appState.alerts
        };
        localStorage.setItem('bankingAppState', JSON.stringify(dataToSave));
    } catch (e) {
        console.error('Error saving to local storage:', e);
    }
}

function loadFromLocalStorage() {
    try {
        const savedData = localStorage.getItem('bankingAppState');
        if (savedData) {
            const data = JSON.parse(savedData);
            appState.profile = { ...appState.profile, ...data.profile };
            appState.balances = { ...appState.balances, ...data.balances };
            appState.walletAddresses = { ...appState.walletAddresses, ...data.walletAddresses };
            appState.transactions = data.transactions || [];
            appState.alerts = { ...appState.alerts, ...data.alerts };
        }
    } catch (e) {
        console.error('Error loading from local storage:', e);
    }
}

// Close modal when clicking outside
window.onclick = function(event) {
    if (event.target.classList.contains('modal')) {
        event.target.classList.remove('active');
    }
}

// ==================== FREE SIGNALS SYSTEM ====================

const bankingSignals = [
    {
        icon: '🏦',
        title: 'NGN/USD Exchange Rate',
        description: 'Expecting appreciation in next 48 hours',
        type: 'BUY',
        strength: 85
    },
    {
        icon: '₿',
        title: 'Bitcoin (BTC)',
        description: 'Strong momentum, potential breakout',
        type: 'BUY',
        strength: 92
    },
    {
        icon: '€',
        title: 'EUR/NGN Pair',
        description: 'Consolidation phase, wait for confirmation',
        type: 'HOLD',
        strength: 65
    },
    {
        icon: '📊',
        title: 'Stock Market',
        description: 'Bearish trend expected short-term',
        type: 'SELL',
        strength: 78
    },
    {
        icon: '💎',
        title: 'Gold (XAU)',
        description: 'Safe haven asset, accumulation phase',
        type: 'BUY',
        strength: 88
    },
    {
        icon: '£',
        title: 'GBP/USD',
        description: 'Volatility expected, trade with caution',
        type: 'HOLD',
        strength: 55
    },
    {
        icon: '🌾',
        title: 'Commodities',
        description: 'Agricultural commodities showing strength',
        type: 'BUY',
        strength: 72
    },
    {
        icon: '💹',
        title: 'Nigerian Stocks',
        description: 'Banking sector poised for growth',
        type: 'BUY',
        strength: 80
    }
];

function refreshSignals() {
    // Simulate real-time signal updates
    const signalList = document.getElementById('signalList');
    signalList.innerHTML = '<div style="text-align: center; padding: 2rem;">🔄 Updating signals...</div>';
    
    setTimeout(() => {
        // Randomize signals slightly for demo
        const randomSignals = bankingSignals
            .sort(() => Math.random() - 0.5)
            .slice(0, 5);
        
        signalList.innerHTML = randomSignals.map(signal => `
            <li class="signal-item">
                <div class="signal-icon">${signal.icon}</div>
                <div class="signal-content">
                    <div class="signal-title">${signal.title}</div>
                    <div class="signal-description">${signal.description}</div>
                    <div style="font-size: 0.75rem; color: var(--text-secondary); margin-top: 0.25rem;">
                        Signal Strength: ${signal.strength}%
                    </div>
                </div>
                <span class="signal-badge ${signal.type.toLowerCase()}">${signal.type}</span>
            </li>
        `).join('');
        
        showStatus('Banking signals updated successfully', 'success');
    }, 1000);
}

// ==================== GOOGLE SEARCH & ADDRESS LOOKUP ====================

function executeGoogleSearch() {
    const query = document.getElementById('googleSearchInput').value.trim();
    
    if (!query) {
        showStatus('Please enter a search query', 'error');
        return;
    }
    
    const searchResults = document.getElementById('searchResults');
    searchResults.innerHTML = '<div style="text-align: center; padding: 2rem;">🔍 Searching...</div>';
    
    // Simulate search results
    setTimeout(() => {
        const results = [
            {
                title: `${query} - Banking Information`,
                url: `https://www.google.com/search?q=${encodeURIComponent(query)}`,
                snippet: `Comprehensive information about ${query} including banking services, rates, and financial guidance.`
            },
            {
                title: `${query} - Financial Services Overview`,
                url: `https://www.investopedia.com/search?q=${encodeURIComponent(query)}`,
                snippet: `Detailed financial analysis and services related to ${query} with expert insights.`
            },
            {
                title: `${query} - Market Analysis`,
                url: `https://www.bloomberg.com/search?query=${encodeURIComponent(query)}`,
                snippet: `Latest market trends and analysis for ${query} from leading financial experts.`
            },
            {
                title: `${query} - Banking Regulations`,
                url: `https://www.cbn.gov.ng/search?q=${encodeURIComponent(query)}`,
                snippet: `Official regulatory information and guidelines for ${query} from Central Bank.`
            }
        ];
        
        searchResults.innerHTML = `
            <h3 style="margin-bottom: 1rem; color: var(--primary-color);">Search Results for "${query}"</h3>
            ${results.map(result => `
                <div class="search-result-item">
                    <a href="${result.url}" target="_blank" class="result-title">${result.title}</a>
                    <div class="result-url">${result.url}</div>
                    <div class="result-snippet">${result.snippet}</div>
                </div>
            `).join('')}
            <div style="text-align: center; margin-top: 1.5rem; padding: 1rem; background: var(--background-color); border-radius: 0.5rem;">
                <a href="https://www.google.com/search?q=${encodeURIComponent(query)}" target="_blank" 
                   style="color: var(--primary-color); text-decoration: none; font-weight: 600;">
                    🔍 View more results on Google →
                </a>
            </div>
        `;
        
        showStatus('Search completed successfully', 'success');
    }, 1500);
}

function lookupAddress() {
    const address = document.getElementById('httpAddressInput').value.trim();
    const lookupResult = document.getElementById('lookupResult');
    
    if (!address) {
        showStatus('Please enter a valid URL', 'error');
        return;
    }
    
    // Validate URL format
    let formattedAddress = address;
    if (!address.startsWith('http://') && !address.startsWith('https://')) {
        formattedAddress = 'https://' + address;
    }
    
    lookupResult.innerHTML = '<div style="text-align: center;">🔍 Looking up address...</div>';
    lookupResult.classList.add('active');
    
    // Simulate address lookup
    setTimeout(() => {
        const url = new URL(formattedAddress);
        const domain = url.hostname;
        
        lookupResult.innerHTML = `
            <h4 style="margin-bottom: 1rem; color: var(--primary-color);">✅ Address Lookup Result</h4>
            <div style="display: grid; gap: 0.75rem;">
                <div>
                    <strong>Full URL:</strong><br>
                    <code style="background: rgba(0,0,0,0.05); padding: 0.25rem 0.5rem; border-radius: 0.25rem;">${formattedAddress}</code>
                </div>
                <div>
                    <strong>Domain:</strong><br>
                    <code style="background: rgba(0,0,0,0.05); padding: 0.25rem 0.5rem; border-radius: 0.25rem;">${domain}</code>
                </div>
                <div>
                    <strong>Protocol:</strong><br>
                    <span style="background: var(--success-color); color: white; padding: 0.25rem 0.5rem; border-radius: 0.25rem; font-size: 0.875rem;">
                        ${url.protocol.toUpperCase()}
                    </span>
                </div>
                <div>
                    <strong>Status:</strong><br>
                    <span style="color: var(--success-color); font-weight: 600;">✅ Valid HTTPS Address</span>
                </div>
            </div>
            <div style="margin-top: 1rem; padding-top: 1rem; border-top: 1px solid var(--border-color);">
                <a href="${formattedAddress}" target="_blank" 
                   style="display: inline-block; padding: 0.5rem 1rem; background: var(--primary-color); color: white; 
                          text-decoration: none; border-radius: 0.5rem; font-weight: 600;">
                    🌐 Visit Website →
                </a>
            </div>
        `;
        
        showStatus('Address lookup completed', 'success');
    }, 1000);
}

// ==================== FREE LICENSE SYSTEM ====================

const licenseInfo = {
    licenseNumber: 'LIC-2024-FREE-NINJABANK-UNLIMITED',
    licenseType: 'UNLIMITED FREE TRANSACTION LICENSE',
    licenseStatus: 'ACTIVE',
    validSince: new Date().toISOString(),
    expires: 'NEVER (LIFETIME)',
    permissions: {
        localTransfers: 'UNLIMITED',
        internationalTransfers: 'UNLIMITED',
        cryptoTransactions: 'UNLIMITED',
        walletOperations: 'UNLIMITED',
        bankingSignals: 'FREE',
        searchServices: 'FREE',
        currencyExchange: 'FREE',
        alertServices: 'FREE'
    }
};

function initializeLicense() {
    // Set license valid since date
    const validSinceElement = document.getElementById('licenseValidSince');
    if (validSinceElement) {
        const validSince = localStorage.getItem('licenseValidSince') || new Date().toISOString();
        localStorage.setItem('licenseValidSince', validSince);
        validSinceElement.textContent = new Date(validSince).toLocaleDateString('en-GB', {
            day: '2-digit',
            month: 'long',
            year: 'numeric'
        });
    }
    
    // Store license info
    if (!localStorage.getItem('licenseInfo')) {
        localStorage.setItem('licenseInfo', JSON.stringify(licenseInfo));
    }
}

function verifyLicense() {
    const storedLicense = JSON.parse(localStorage.getItem('licenseInfo'));
    
    return {
        isValid: true,
        isFree: true,
        licenseNumber: storedLicense.licenseNumber,
        permissions: storedLicense.permissions,
        message: 'Free license verified - Unlimited transactions enabled'
    };
}

function getLicenseInfo() {
    return JSON.parse(localStorage.getItem('licenseInfo')) || licenseInfo;
}

// Initialize license on page load
document.addEventListener('DOMContentLoaded', function() {
    initializeLicense();
});

// Add license verification to transactions
const originalExecuteBankTransfer = executeBankTransfer;
executeBankTransfer = function() {
    const license = verifyLicense();
    if (!license.isValid) {
        showStatus('License verification failed', 'error');
        return;
    }
    
    if (!license.isFree) {
        showStatus('This transaction requires a paid license', 'error');
        return;
    }
    
    originalExecuteBankTransfer.apply(this, arguments);
    showStatus('✅ Transaction processed with FREE LICENSE - No fees charged', 'success');
};

const originalExecuteCryptoTransfer = executeCryptoTransfer;
executeCryptoTransfer = function() {
    const license = verifyLicense();
    if (!license.isValid || !license.isFree) {
        showStatus('License verification failed', 'error');
        return;
    }
    
    originalExecuteCryptoTransfer.apply(this, arguments);
    showStatus('✅ Crypto transfer completed with FREE LICENSE - No fees charged', 'success');
};

const originalExecuteInternationalDeposit = executeInternationalDeposit;
executeInternationalDeposit = function() {
    const license = verifyLicense();
    if (!license.isValid || !license.isFree) {
        showStatus('License verification failed', 'error');
        return;
    }
    
    originalExecuteInternationalDeposit.apply(this, arguments);
    showStatus('✅ International transaction completed with FREE LICENSE - No fees charged', 'success');
};

// Add license badge to transaction forms
function addLicenseBadge() {
    const transactionForms = document.querySelectorAll('#bankTransferForm, #cryptoTransferModal, #internationalDepositModal');
    transactionForms.forEach(form => {
        const badge = document.createElement('div');
        badge.className = 'transaction-license-badge license-verified';
        badge.innerHTML = '✅ FREE LICENSE ACTIVE';
        badge.style.marginBottom = '1rem';
        form.insertBefore(badge, form.firstChild);
    });
}

// Initialize license badge after DOM is ready
setTimeout(addLicenseBadge, 500);