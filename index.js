
let transactions = JSON.parse(localStorage.getItem('fuel_data')) || [];
let stats = { totalLiters: 0, totalRevenue: 0 };
let darkMode = true;

const prices = {
    Premium: 650,
    Regular: 450,
    Diesel: 400
};

const goals = {
    liters: 100,
    revenue: 100000
};


const scrollBox = document.getElementById('scroll-box');
const literValue = document.getElementById('liters-val');
const revenueValue = document.getElementById('revenue-val');
const authCodeSpan = document.getElementById('authCode');
const litersCircle = document.getElementById('liters-circle');
const revenueCircle = document.getElementById('revenue-circle');

function updateUI() {
    stats.totalLiters = transactions.reduce((s, t) => s + t.liters, 0);
    stats.totalRevenue = transactions.reduce((s, t) => s + t.totalCost, 0);

    if (literValue) literValue.innerText = stats.totalLiters.toFixed(1);
    if (revenueValue) revenueValue.innerText = stats.totalRevenue.toLocaleString('en-US');

    const literPercent = Math.min((stats.totalLiters / goals.liters) * 100, 100);
    const revenuePercent = Math.min((stats.totalRevenue / goals.revenue) * 100, 100);

    if (litersCircle) litersCircle.style.strokeDasharray = `${literPercent}, 100`;
    if (revenueCircle) revenueCircle.style.strokeDasharray = `${revenuePercent}, 100`;

    renderTransactions();
    localStorage.setItem('fuel_data', JSON.stringify(transactions));
}

function renderTransactions() {
    if (!scrollBox) return;
    if (!transactions.length) {
        scrollBox.innerHTML = '<div class="empty-msg">No sales recorded yet 🚀</div>';
        return;
    }

    scrollBox.innerHTML = transactions.map(t => `
        <div class="item-card">
            <div class="item-icon">⛽</div>
            <div class="item-data">
                <strong>${t.customerName}</strong>
                <span>${t.type} • ${t.liters}L • ${t.time}</span>
            </div>
            <div class="item-price">
                <p>${t.totalCost.toLocaleString('en-US')}</p>
                <button class="delete-btn" onclick="deleteTransaction(${t.id})">Delete</button>
            </div>
        </div>
    `).join('');
}

function saveTransaction(customerName, liters, type) {
    const pricePerLiter = prices[type];
    const totalCost = liters * pricePerLiter;
    const now = new Date();
    const time = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    transactions.unshift({
        id: Date.now(),
        customerName: customerName,
        type: type,
        liters: liters,
        totalCost: totalCost,
        time: time
    });
    updateUI();
}

async function addTransaction() {
    if (typeof Swal !== 'undefined') {
        const { value: formValues } = await Swal.fire({
            title: '⛽ New Sale',
            background: '#ffffff',
            color: '#1f2937',
            html: `
                <div class="modal-form">
                    <div class="modal-field">
                        <label>👤 Customer Name</label>
                        <input id="swal-name" class="modal-input" placeholder="e.g. John Doe">
                    </div>
                    
                    <div class="modal-field">
                        <label>💧 Liters</label>
                        <input id="swal-liters" type="number" step="0.1" class="modal-input" placeholder="0.0">
                    </div>
                    
                    <div class="modal-field">
                        <label>⛽ Fuel Type</label>
                        <div class="modern-select">
                            <div class="select-option active" onclick="selectType(this, 'Premium')">
                                <span class="opt-icon">⚡</span>
                                <div class="opt-info">
                                    <span class="opt-name">Premium</span>
                                    <span class="opt-price">650 IQD</span>
                                </div>
                            </div>
                            <div class="select-option" onclick="selectType(this, 'Regular')">
                                <span class="opt-icon">⛽</span>
                                 <div class="opt-info">
                                    <span class="opt-name">Regular</span>
                                    <span class="opt-price">450 IQD</span>
                                </div>
                            </div>
                            <div class="select-option" onclick="selectType(this, 'Diesel')">
                                <span class="opt-icon">🚛</span>
                                 <div class="opt-info">
                                    <span class="opt-name">Diesel</span>
                                    <span class="opt-price">400 IQD</span>
                                </div>
                            </div>
                        </div>
                        <input type="hidden" id="swal-type" value="Premium">
                    </div>
                </div>
            `,
            didOpen: () => {
                window.selectType = (el, value) => {
                    document.querySelectorAll('.select-option').forEach(item => item.classList.remove('active'));
                    el.classList.add('active');
                    document.getElementById('swal-type').value = value;
                };
            },
            focusConfirm: false,
            confirmButtonText: '✅ Record Sale',
            confirmButtonColor: '#f97316',
            showCancelButton: true,
            cancelButtonText: 'Cancel',
            cancelButtonColor: '#9ca3af',
            reverseButtons: true,
            preConfirm: () => {
                const name = document.getElementById('swal-name').value || 'Guest Customer';
                const litersVal = document.getElementById('swal-liters').value;
                const liters = parseFloat(litersVal);
                const type = document.getElementById('swal-type').value;

                if (!litersVal || isNaN(liters) || liters <= 0) {
                    Swal.showValidationMessage('⚠️ Please enter a valid amount of liters');
                    return false;
                }
                return { name, liters, type };
            }
        });

        if (formValues) {
            const { name, liters, type } = formValues;
            saveTransaction(name, liters, type);

            const Toast = Swal.mixin({
                toast: true,
                position: 'top-end',
                showConfirmButton: false,
                timer: 3000,
                timerProgressBar: true,
                didOpen: (toast) => {
                    toast.addEventListener('mouseenter', Swal.stopTimer)
                    toast.addEventListener('mouseleave', Swal.resumeTimer)
                }
            });

            Toast.fire({
                icon: 'success',
                title: 'Sale Added Successfully'
            });
        }
    } else {
        const name = prompt("Customer Name:", "General Customer");
        if (name === null) return;

        const litersStr = prompt("Liters:", "0");
        if (litersStr === null) return;
        const liters = parseFloat(litersStr);

        if (isNaN(liters) || liters <= 0) {
            alert("Invalid Liters");
            return;
        }

        let type = "Premium";
        const typeInput = prompt("Type (P=Premium, R=Regular, D=Diesel):", "P");
        if (typeInput) {
            const t = typeInput.toUpperCase().charAt(0);
            if (t === 'R') type = "Regular";
            if (t === 'D') type = "Diesel";
        }
        saveTransaction(name || "Guest", liters, type);
        alert("Saved ✅");
    }
}

function deleteTransaction(id) {
    transactions = transactions.filter(t => t.id !== id);
    updateUI();
}


let authCode = '';
let token = '';

function authenticate() {
    if (typeof my === 'undefined') {
        alert("Hylid Bridge not detected. This function only works in the mini-app environment.");
        return;
    }

    my.getAuthCode({
        scopes: ['auth_base', 'USER_ID'],
        success: (res) => {
            authCode = res.authCode;
            if (authCodeSpan) authCodeSpan.textContent = authCode;

            fetch('https://its.mouamle.space/api/auth-with-superQi', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ token: authCode })
            })
                .then(res => res.json())
                .then(data => {
                    token = data.token;
                    my.alert({ content: "Login successful ✅" });
                })
                .catch(err => {
                    my.alert({ content: "Auth error: " + err.message });
                });
        },
        fail: (res) => {
            console.error("Auth Fail:", res);
            my.alert({ content: "Login failed" });
        }
    });
}

function pay() {
    if (!token) {
        if (typeof my !== 'undefined') {
            my.alert({ content: "Please login first" });
        } else {
            alert("Please login first");
        }
        return;
    }

    fetch('https://its.mouamle.space/api/payment', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': token
        }
    })
        .then(res => res.json())
        .then(data => {
            my.tradePay({
                paymentUrl: data.url,
                success: () => {
                    my.alert({ content: "Payment successful" });
                }
            });
        })
        .catch(() => {
            my.alert({ content: "Payment failed" });
        });
}

function copyAuthCode() {
    if (authCode) {
        navigator.clipboard.writeText(authCode).then(() => {
            alert("Auth Code copied!");
        });
    } else {
        alert("No code to copy. Please login first.");
    }
}


function Scan() {
    if (typeof my !== 'undefined') {
        my.scan({
            type: 'qr',
            success: (res) => {
                processScanResult(res.code);
            },
            fail: (res) => {
                console.error("Scan Error:", res);
            }
        });
    } else {
        alert("Simulating QR scan in browser.");
        processScanResult("MOCK_QR_CODE");
    }
}

function processScanResult(code) {
    const scanBtn = document.getElementById('scan-qr-btn');
    if (scanBtn) scanBtn.style.display = 'none';

    const paymentSection = document.getElementById('payment-section');
    if (paymentSection) paymentSection.style.display = 'block';

    calculateParkingDetails();
}

function calculateParkingDetails() {
    const entryTime = new Date();
    entryTime.setHours(entryTime.getHours() - 3);
    const now = new Date();
    const diffInMs = now - entryTime;
    const diffInHours = (diffInMs / (1000 * 60 * 60)).toFixed(2);
    const pricePerHour = 5;

    const stayDurationEl = document.getElementById('stay-duration');
    const amountEl = document.getElementById('amount');

    if (stayDurationEl) stayDurationEl.innerText = diffInHours;
    if (amountEl) amountEl.innerText = (diffInHours * pricePerHour).toFixed(2);
}

function toggleDarkMode() {
    const frame = document.querySelector('.mobile-frame');
    darkMode = !darkMode;
    if (frame) {
        frame.style.background = darkMode ? "#0c0d10" : "#f5f7fa";
        frame.style.color = darkMode ? "white" : "#111";
    }
    const themeBtn = document.getElementById('theme-toggle');
    if (themeBtn) themeBtn.innerText = darkMode ? "🌙" : "☀️";
}
document.addEventListener('DOMContentLoaded', () => {
    const themeBtn = document.getElementById('theme-toggle');
    if (themeBtn) themeBtn.onclick = toggleDarkMode;

    updateUI();
});