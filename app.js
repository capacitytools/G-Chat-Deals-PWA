// G-Chat Deals - Complete App Logic

// Sample Deal Data
const sampleDeals = [
    { id: 1, product: 'AirPods Pro 2', price: 139, original: 249, store: 'Amazon', image: '🎧', discount: '44%' },
    { id: 2, product: 'Samsung Galaxy S24', price: 699, original: 999, store: 'Best Buy', image: '📱', discount: '30%' },
    { id: 3, product: 'Sony WH-1000XM5', price: 278, original: 399, store: 'Walmart', image: '🎵', discount: '30%' },
    { id: 4, product: 'Dyson V15 Vacuum', price: 499, original: 749, store: 'Target', image: '🧹', discount: '33%' },
    { id: 5, product: 'iPad 10th Gen', price: 349, original: 449, store: 'Amazon', image: '📟', discount: '22%' },
    { id: 6, product: 'PS5 Digital', price: 399, original: 499, store: 'GameStop', image: '🎮', discount: '20%' },
];

// State
let alerts = [];
let cashback = 24.50;
let referralCount = 12;
let referralEarnings = 8.40;
let timerInterval;

// DOM Elements
const splash = document.getElementById('splash');
const app = document.getElementById('app');
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const flashDeals = document.getElementById('flashDeals');
const trendingDeals = document.getElementById('trendingDeals');
const alertList = document.getElementById('alertList');
const addAlertBtn = document.getElementById('addAlertBtn');
const alertModal = document.getElementById('alertModal');
const closeModal = document.getElementById('closeModal');
const saveAlert = document.getElementById('saveAlert');
const alertProduct = document.getElementById('alertProduct');
const alertPrice = document.getElementById('alertPrice');
const cashbackBalance = document.getElementById('cashbackBalance');
const referralLink = document.getElementById('referralLink');
const copyLinkBtn = document.getElementById('copyLinkBtn');
const referralCountEl = document.getElementById('referralCount');
const referralEarningsEl = document.getElementById('referralEarnings');
const timerEl = document.getElementById('timer');
const navItems = document.querySelectorAll('.nav-item');

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
    // Show app after splash
    setTimeout(() => {
        splash.style.display = 'none';
        app.style.display = 'block';
    }, 2500);

    loadFromStorage();
    renderDeals();
    renderAlerts();
    updateCashback();
    startTimer();
    setupEventListeners();

    // Register Service Worker for PWA
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('sw.js')
            .then(() => console.log('SW registered'))
            .catch(() => console.log('SW failed'));
    }
});

// Event Listeners
function setupEventListeners() {
    // Search
    searchBtn.addEventListener('click', handleSearch);
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleSearch();
    });

    // Add Alert
    addAlertBtn.addEventListener('click', () => {
        alertModal.classList.add('show');
    });
    closeModal.addEventListener('click', () => {
        alertModal.classList.remove('show');
    });
    saveAlert.addEventListener('click', saveNewAlert);

    // Copy Referral Link
    copyLinkBtn.addEventListener('click', () => {
        referralLink.select();
        navigator.clipboard.writeText(referralLink.value);
        showToast('✅ Link copied to clipboard!');
    });

    // Withdraw
    document.getElementById('withdrawBtn').addEventListener('click', () => {
        if (cashback > 0) {
            showToast('💳 Withdraw request sent! Check your mobile money.');
        } else {
            showToast('⚠️ No balance to withdraw.');
        }
    });

    document.getElementById('historyBtn').addEventListener('click', () => {
        showToast('📜 Transaction history coming soon!');
    });

    // Navigation
    navItems.forEach(item => {
        item.addEventListener('click', () => {
            navItems.forEach(nav => nav.classList.remove('active'));
            item.classList.add('active');
            const tab = item.dataset.tab;
            handleTabChange(tab);
        });
    });

    // Modal close on outside click
    alertModal.addEventListener('click', (e) => {
        if (e.target === alertModal) alertModal.classList.remove('show');
    });
}

// Handle Search
function handleSearch() {
    const query = searchInput.value.trim();
    if (!query) {
        showToast('🔍 Please enter what you want to find!');
        return;
    }

    // Simulate search
    showToast(`🔍 Searching for "${query}"...`);
    
    // Filter deals
    const filtered = sampleDeals.filter(deal => 
        deal.product.toLowerCase().includes(query.toLowerCase())
    );

    if (filtered.length > 0) {
        renderDeals(filtered);
        showToast(`✅ Found ${filtered.length} deals!`);
    } else {
        showToast('😅 No deals found. Try another search.');
        renderDeals(sampleDeals);
    }
}

// Render Deals
function renderDeals(deals = sampleDeals) {
    // Flash Deals (first 2)
    const flash = deals.slice(0, 2);
    flashDeals.innerHTML = flash.map(deal => `
        <div class="deal-card" onclick="claimDeal('${deal.id}')">
            <div style="font-size:24px;text-align:center;">${deal.image}</div>
            <div class="product">${deal.product}</div>
            <div class="price">$${deal.price} <span class="original">$${deal.original}</span></div>
            <div class="store">${deal.store} • 🔥 ${deal.discount} off</div>
            <button class="claim-btn">Claim Deal</button>
        </div>
    `).join('');

    // Trending Deals (rest)
    const trending = deals.slice(2);
    trendingDeals.innerHTML = trending.map(deal => `
        <div class="deal-card" onclick="claimDeal('${deal.id}')">
            <div style="font-size:24px;text-align:center;">${deal.image}</div>
            <div class="product">${deal.product}</div>
            <div class="price">$${deal.price} <span class="original">$${deal.original}</span></div>
            <div class="store">${deal.store}</div>
            <button class="claim-btn">Claim Deal</button>
        </div>
    `).join('');
}

// Claim Deal
function claimDeal(id) {
    const deal = sampleDeals.find(d => d.id === parseInt(id));
    if (!deal) return;
    
    // Simulate affiliate link
    showToast(`🛒 Redirecting to ${deal.store} for ${deal.product}...`);
    
    // Increment cashback (simulate commission)
    const commission = (deal.price * 0.05).toFixed(2);
    cashback += parseFloat(commission);
    updateCashback();
    saveToStorage();
    
    // Open affiliate link (simulated)
    setTimeout(() => {
        window.open(`https://www.amazon.com/s?k=${encodeURIComponent(deal.product)}`, '_blank');
    }, 1000);
}

// Alerts
function renderAlerts() {
    if (alerts.length === 0) {
        alertList.innerHTML = `<div class="empty-state">No alerts yet. Set price drops!</div>`;
        return;
    }
    alertList.innerHTML = alerts.map((alert, index) => `
        <div class="alert-item">
            <div class="alert-info">
                <span class="alert-product">${alert.product}</span>
                <span class="alert-target">🎯 Target: $${alert.price}</span>
            </div>
            <button class="delete-alert" onclick="deleteAlert(${index})">✕</button>
        </div>
    `).join('');
}

function saveNewAlert() {
    const product = alertProduct.value.trim();
    const price = alertPrice.value.trim();

    if (!product || !price) {
        showToast('⚠️ Please fill in all fields.');
        return;
    }

    alerts.push({ product, price: parseFloat(price) });
    renderAlerts();
    saveToStorage();
    alertModal.classList.remove('show');
    alertProduct.value = '';
    alertPrice.value = '';
    showToast(`✅ Alert set for ${product} at $${price}!`);
}

function deleteAlert(index) {
    alerts.splice(index, 1);
    renderAlerts();
    saveToStorage();
    showToast('🗑️ Alert removed.');
}

// Cashback
function updateCashback() {
    cashbackBalance.textContent = `$${cashback.toFixed(2)}`;
}

// Referral
function updateReferral() {
    referralCountEl.textContent = referralCount;
    referralEarningsEl.textContent = `$${referralEarnings.toFixed(2)}`;
}

// Timer
function startTimer() {
    let seconds = 9930; // 2h 45m 30s
    timerInterval = setInterval(() => {
        seconds--;
        const h = Math.floor(seconds / 3600);
        const m = Math.floor((seconds % 3600) / 60);
        const s = seconds % 60;
        timerEl.textContent = `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
        if (seconds <= 0) {
            clearInterval(timerInterval);
            timerEl.textContent = '🔥 New deals soon!';
        }
    }, 1000);
}

// Navigation Tabs
function handleTabChange(tab) {
    const sections = document.querySelectorAll('.section');
    sections.forEach(s => s.style.display = 'block');
    
    if (tab === 'home') {
        sections.forEach(s => s.style.display = 'block');
        document.querySelector('.search-section').style.display = 'block';
    } else if (tab === 'deals') {
        sections.forEach((s, i) => {
            if (i === 0 || i === 2) s.style.display = 'block';
            else s.style.display = 'none';
        });
        document.querySelector('.search-section').style.display = 'block';
    } else if (tab === 'alerts') {
        sections.forEach((s, i) => {
            if (i === 1) s.style.display = 'block';
            else s.style.display = 'none';
        });
        document.querySelector('.search-section').style.display = 'none';
    } else if (tab === 'wallet') {
        sections.forEach((s, i) => {
            if (i === 4) s.style.display = 'block';
            else s.style.display = 'none';
        });
        document.querySelector('.search-section').style.display = 'none';
    } else if (tab === 'profile') {
        sections.forEach((s, i) => {
            if (i === 5) s.style.display = 'block';
            else s.style.display = 'none';
        });
        document.querySelector('.search-section').style.display = 'none';
    }
}

// Toast Notifications
function showToast(message) {
    const existing = document.querySelector('.toast');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    document.body.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = '0';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// Local Storage
function saveToStorage() {
    try {
        localStorage.setItem('gchat_alerts', JSON.stringify(alerts));
        localStorage.setItem('gchat_cashback', cashback.toString());
        localStorage.setItem('gchat_referrals', referralCount.toString());
        localStorage.setItem('gchat_referral_earnings', referralEarnings.toString());
    } catch (e) {}
}

function loadFromStorage() {
    try {
        const savedAlerts = localStorage.getItem('gchat_alerts');
        if (savedAlerts) alerts = JSON.parse(savedAlerts);
        
        const savedCashback = localStorage.getItem('gchat_cashback');
        if (savedCashback) cashback = parseFloat(savedCashback);
        
        const savedRefs = localStorage.getItem('gchat_referrals');
        if (savedRefs) referralCount = parseInt(savedRefs);
        
        const savedEarnings = localStorage.getItem('gchat_referral_earnings');
        if (savedEarnings) referralEarnings = parseFloat(savedEarnings);
        
        updateReferral();
    } catch (e) {}
}

// Service Worker Registration
if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js');
}

// Make functions global for onclick
window.claimDeal = claimDeal;
window.deleteAlert = deleteAlert;