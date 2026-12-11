// --- MENU DATA ---
const menuData = [
    { name: "Carbonara (Medium)", price: 1000, category: "Pasta" },
    { name: "Carbonara (Large)", price: 1200, category: "Pasta" },
    { name: "Pancit Malabon (Medium)", price: 750, category: "Pasta" },
    { name: "Pancit Malabon (Large)", price: 900, category: "Pasta" },
    { name: "Pancit Guisado (Medium)", price: 800, category: "Pasta" },
    { name: "Pancit Guisado (Large)", price: 950, category: "Pasta" },
    { name: "Guisado Canton (Medium)", price: 850, category: "Pasta" },
    { name: "Guisado Canton (Large)", price: 1000, category: "Pasta" },
    { name: "Spaghetti (Medium)", price: 800, category: "Pasta" },
    { name: "Spaghetti (Large)", price: 950, category: "Pasta" },
    { name: "Baked Mac (Large Tray)", price: 1000, category: "Pasta" },
    { name: "Baked Mac (X-Large Tray)", price: 1200, category: "Pasta" },
    { name: "Shanghai", price: 950, category: "Viand" },
    { name: "Higadilyo", price: 750, category: "Viand" },
    { name: "Caldereta", price: 850, category: "Viand" },
    { name: "Cordon Bleu", price: 650, category: "Viand" },
    { name: "Menudo", price: 800, category: "Viand" },
    { name: "Pork Sisig", price: 750, category: "Viand" },
    { name: "Tokwa't Baboy", price: 750, category: "Viand" },
    { name: "Puto Cheese (50pcs)", price: 650, category: "Treats" },
    { name: "Puto Pao (50pcs)", price: 750, category: "Treats" },
    { name: "Maja Blanca (Medium)", price: 700, category: "Treats" },
    { name: "Maja Blanca (Large)", price: 800, category: "Treats" },
    { name: "Puto Flan (50pcs)", price: 800, category: "Treats" },
    { name: "Bread Roll (40pcs)", price: 900, category: "Treats" }
];

let orders = JSON.parse(localStorage.getItem('helensOrders')) || [];
let isAdmin = false; // Tracks if admin is logged in

// --- NAVIGATION & SECURITY ---
function showSection(id) {
    // Security check: Prevent public from accessing admin dashboard directly
    if (id === 'admin-dashboard' && !isAdmin) {
        alert('Please log in as admin.');
        showSection('admin-login');
        return;
    }

    // Hide all sections, then show the target section
    document.querySelectorAll('.view-section').forEach(sec => sec.classList.remove('active'));
    document.getElementById(id).classList.add('active');

    if (id === 'admin-dashboard') {
        renderCalendar();
        renderTable();
    }
}

// --- LOGIN / LOGOUT ---
function login() {
    const pass = document.getElementById('admin-pass').value;
    if (pass === 'admin123') {
        isAdmin = true;
        document.getElementById('admin-pass').value = ''; // Clear input
        
        // Toggle Nav Buttons
        document.getElementById('btn-admin-login').classList.add('hidden');
        document.getElementById('btn-logout').classList.remove('hidden');
        
        showSection('admin-dashboard');
        populateMenuDropdown();
    } else {
        alert('Incorrect Password');
    }
}

function logout() {
    isAdmin = false;
    
    // Toggle Nav Buttons
    document.getElementById('btn-admin-login').classList.remove('hidden');
    document.getElementById('btn-logout').classList.add('hidden');
    
    showSection('home');
}

// Allow pressing "Enter" key to login
function handleEnter(e) {
    if (e.key === 'Enter') {
        login();
    }
}

// --- MENU RENDERING ---
function loadPublicMenu() {
    const pastaDiv = document.getElementById('menu-pasta');
    const viandDiv = document.getElementById('menu-viand');
    const treatsDiv = document.getElementById('menu-treats');

    menuData.forEach(item => {
        const html = `
            <div class="menu-item">
                <div class="menu-item-info">
                    <h4>${item.name}</h4>
                </div>
                <div class="menu-item-price">₱${item.price}</div>
            </div>
        `;
        if (item.category === 'Pasta') pastaDiv.innerHTML += html;
        if (item.category === 'Viand') viandDiv.innerHTML += html;
        if (item.category === 'Treats') treatsDiv.innerHTML += html;
    });
}

function populateMenuDropdown() {
    const select = document.getElementById('orderItem');
    select.innerHTML = '<option value="" disabled selected>Select an item</option>';
    menuData.forEach((item, index) => {
        const option = document.createElement('option');
        option.value = index;
        option.textContent = `${item.name} - ₱${item.price}`;
        select.appendChild(option);
    });
}

// --- ORDER FORM ---
function updatePrice() {
    const index = document.getElementById('orderItem').value;
    if (index !== "") {
        document.getElementById('orderPrice').value = menuData[index].price;
        calcTotal();
    }
}

function calcTotal() {
    const price = parseFloat(document.getElementById('orderPrice').value) || 0;
    const qty = parseInt(document.getElementById('orderQty').value) || 0;
    document.getElementById('totalAmount').value = '₱ ' + (price * qty).toLocaleString();
}

document.getElementById('orderForm').addEventListener('submit', function(e) {
    e.preventDefault();

    const date = document.getElementById('orderDate').value;
    const customer = document.getElementById('customerName').value;
    const itemIndex = document.getElementById('orderItem').value;
    const item = menuData[itemIndex];
    const size = document.getElementById('orderSize').value;
    const qty = parseInt(document.getElementById('orderQty').value);
    const total = item.price * qty;

    const newOrder = {
        id: Date.now(),
        date, customer,
        itemName: item.name,
        size, qty, total
    };

    orders.push(newOrder);
    saveOrders();

    this.reset();
    document.getElementById('totalAmount').value = '';

    renderCalendar();
    renderTable();
    alert('Order added successfully!');
});

function saveOrders() {
    localStorage.setItem('helensOrders', JSON.stringify(orders));
}

function deleteOrder(id) {
    if (confirm('Delete this order?')) {
        orders = orders.filter(o => o.id !== id);
        saveOrders();
        renderCalendar();
        renderTable();
    }
}

// --- TABLE ---
function renderTable() {
    const tbody = document.getElementById('orderTableBody');
    tbody.innerHTML = '';

    [...orders].sort((a,b) => new Date(b.date) - new Date(a.date)).forEach(order => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${order.date}</td>
            <td>${order.customer}</td>
            <td>${order.itemName}</td>
            <td>${order.size}</td>
            <td>${order.qty}</td>
            <td class="total-price">₱${order.total.toLocaleString()}</td>
            <td><button onclick="deleteOrder(${order.id})" style="color:red; border:none; background:none; cursor:pointer;">Delete</button></td>
        `;
        tbody.appendChild(tr);
    });
}

// --- CALENDAR ---
function renderCalendar() {
    const calendar = document.getElementById('calendar');
    const display = document.getElementById('currentMonthDisplay');
    calendar.innerHTML = '';

    const today = new Date();
    const year = today.getFullYear();
    const month = today.getMonth();

    const monthNames = ["January","February","March","April","May","June","July","August","September","October","November","December"];
    display.textContent = `${monthNames[month]} ${year}`;

    const days = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
    days.forEach(d => {
        const div = document.createElement('div');
        div.className = 'calendar-day-header';
        div.textContent = d;
        calendar.appendChild(div);
    });

    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    for (let i = 0; i < firstDay; i++) {
        const div = document.createElement('div');
        div.className = 'calendar-day empty';
        calendar.appendChild(div);
    }

    for (let i = 1; i <= daysInMonth; i++) {
        const div = document.createElement('div');
        div.className = 'calendar-day';
        const dateString = `${year}-${String(month+1).padStart(2,'0')}-${String(i).padStart(2,'0')}`;
        div.innerHTML = `<span class="calendar-date-num">${i}</span>`;

        orders.filter(o => o.date === dateString).forEach(order => {
            const badge = document.createElement('div');
            badge.className = 'calendar-order-badge';
            badge.textContent = `${order.customer}: ${order.itemName}`;
            badge.title = `${order.customer} - ${order.itemName} (x${order.qty})`;
            div.appendChild(badge);
        });

        calendar.appendChild(div);
    }
}

// --- INIT ---
loadPublicMenu();
document.getElementById('orderDate').valueAsDate = new Date();