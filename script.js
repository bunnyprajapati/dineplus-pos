function switchTab(viewId, clickedBtn) {
    document.querySelectorAll('.view').forEach(section => {
        section.classList.remove('active');
    });
    document.getElementById(viewId).classList.add('active');

    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    document.getElementById(viewId).classList.add('active');
    clickedBtn.classList.add('active');
}   
// --- Custom Table Dropdown Logic ---
function toggleTableDropdown() {
    document.getElementById('table-options').classList.toggle('show');
    document.getElementById('table-arrow').classList.toggle('rotate');
}

function selectTable(tableName, element) {
    document.getElementById('selected-table-text').innerHTML = `<i class="fa-solid fa-chair"></i> ${tableName}`;
    document.getElementById('table-select').value = tableName;

    document.querySelectorAll('.custom-option').forEach(opt => opt.classList.remove('active'));
    element.classList.add('active');

    toggleTableDropdown();
}

window.addEventListener('click', function(e) {
    if (!e.target.closest('.custom-select-wrapper')) {
        const dropdown = document.getElementById('table-options');
        const arrow = document.getElementById('table-arrow');
        if (dropdown && dropdown.classList.contains('show')) {
            dropdown.classList.remove('show');
            arrow.classList.remove('rotate');
        }
    }
});

const menuItems = [
    { id: 1, name: "Classic Cold Coffee", category: "Coffee & Shakes", price: 110, desc: "Rich espresso blended with chilled milk", icon: "fa-mug-saucer" },
    { id: 2, name: "Hazelnut Frappe", category: "Coffee & Shakes", price: 140, desc: "Creamy roasted hazelnut shake", icon: "fa-blender" },
    { id: 3, name: "Veg Grilled Sandwich", category: "Sandwiches & Fries", price: 120, desc: "Freshly prepared with cheese & veggies", icon: "fa-bread-slice" },
    { id: 4, name: "Peri Peri French Fries", category: "Sandwiches & Fries", price: 95, desc: "Crispy golden fries with spicy seasoning", icon: "fa-utensils" },
    { id: 5, name: "Margherita Cheese Pizza", category: "Pizza", price: 180, desc: "Classic mozzarella & basil thin crust", icon: "fa-pizza-slice" },
    { id: 6, name: "Farmhouse Veggie Pizza", category: "Pizza", price: 220, desc: "Loaded with bell peppers, olives & corn", icon: "fa-pizza-slice" },
    { id: 7, name: "Classic Eggless Tiramisu", category: "Desserts", price: 150, desc: "Coffee-soaked layers with mascarpone cream", icon: "fa-cake-candles" },
];

let cart = {};
let currentCategory = 'All';

function renderMenu(selectedCategory = currentCategory) {
    currentCategory = selectedCategory;
    const grid = document.getElementById('menu-grid');
    if (!grid) return;

    const filtered = selectedCategory === 'All' 
        ? menuItems 
        : menuItems.filter(item => item.category === selectedCategory);

    grid.innerHTML = filtered.map(item => {
        const qty = cart[item.id] || 0;
        const actionHTML = qty === 0 
            ? `<button class="add-btn" onclick="addToCart(${item.id})">+ ADD</button>`
            : `<div class="qty-control">
                   <button class="qty-btn" onclick="updateQty(${item.id}, -1)">-</button>
                   <span class="qty-count">${qty}</span>
                   <button class="qty-btn" onclick="updateQty(${item.id}, 1)">+</button>
               </div>`;

        return `
        <div class="menu-card">
            <div class="card-top">
                <div class="item-icon-box">
                    <i class="fa-solid ${item.icon}"></i>
                </div>
                <div class="item-details">
                    <div class="item-cat-row">
                        <span class="veg-badge"></span>
                        <span>${item.category}</span>
                    </div>
                    <div class="item-title">${item.name}</div>
                    <div class="item-price-row">
                        <span class="item-price">₹${item.price}</span>
                        <span class="item-status">Available</span>
                    </div>
                </div>
            </div>
            <div class="card-bottom">
                <span class="item-desc">${item.desc}</span>
                ${actionHTML}
            </div>
        </div>
        `;
    }).join('');
}

function filterItems(arg1, arg2) {
    let category = 'All';
    let clickedBtn = null;

    if (typeof arg1 === 'string') {
        category = arg1;
        clickedBtn = arg2 || null;
    } else if (arg1 instanceof HTMLElement) {
        clickedBtn = arg1.closest('.cat-btn') || arg1;
        category = clickedBtn.textContent.trim();
    }

    document.querySelectorAll('.cat-btn').forEach(btn => {
        btn.classList.remove('active');
        if (!clickedBtn && btn.textContent.trim() === category) {
            clickedBtn = btn;
        }
    });

    if (clickedBtn) {
        clickedBtn.classList.add('active');
    }

    renderMenu(category);
}

function addToCart(id) {
    cart[id] = 1;
    renderMenu();
    updateFloatingCart();
}

function updateQty(id, change) {
    if (!cart[id]) return;
    cart[id] += change;
    if (cart[id] <= 0) {
        delete cart[id];
    }
    renderMenu();
    updateFloatingCart();
}

function updateFloatingCart() {
    const bar = document.getElementById('floating-cart-bar');
    const countEl = document.getElementById('cart-bar-count');
    const totalEl = document.getElementById('cart-bar-total');

    let totalItems = 0;
    let totalPrice = 0;

    for (const [id, qty] of Object.entries(cart)) {
        const item = menuItems.find(m => m.id == id);
        if (item) {
            totalItems += qty;
            totalPrice += item.price * qty;
        }
    }

    if (totalItems > 0) {
        countEl.textContent = `${totalItems} ${totalItems === 1 ? 'Item' : 'Items'} Added`;
        totalEl.textContent = `₹${totalPrice}`;
        bar.classList.add('show');
    } else {
        bar.classList.remove('show');
    }
}

// --- Cart Modal & Order Placement (Final Fix) ---
var orders = orders || [];
var orderCounter = orderCounter || 1;

window.renderCartItems = function() {
    const bodyEl = document.getElementById('cart-modal-body');
    let listEl = document.getElementById('cart-items-list');

    if (!listEl && bodyEl) {
        listEl = document.createElement('div');
        listEl.id = 'cart-items-list';
        listEl.className = 'cart-items-list';
        bodyEl.insertBefore(listEl, bodyEl.firstChild);
    }

    let subtotal = 0;
    let html = '';

    for (const [id, qty] of Object.entries(cart)) {
        const item = menuItems.find(m => m.id == id);
        if (item) {
            const itemTotal = item.price * qty;
            subtotal += itemTotal;
            html += `
                <div class="cart-item-row">
                    <div class="cart-item-info">
                        <h4>${item.name}</h4>
                        <span>₹${item.price} each</span>
                    </div>
                    <div class="cart-item-actions">
                        <div class="qty-control">
                            <button type="button" class="qty-btn" onclick="changeCartQty(${item.id}, -1)">-</button>
                            <span class="qty-count">${qty}</span>
                            <button type="button" class="qty-btn" onclick="changeCartQty(${item.id}, 1)">+</button>
                        </div>
                        <span class="cart-item-total">₹${itemTotal}</span>
                    </div>
                </div>
            `;
        }
    }

    if (subtotal === 0) {
        window.closeCartModal();
        return;
    }

    const gst = Math.round(subtotal * 0.05);
    const grandTotal = subtotal + gst;

    if (listEl) listEl.innerHTML = html;
    if (document.getElementById('bill-subtotal')) document.getElementById('bill-subtotal').textContent = `₹${subtotal}`;
    if (document.getElementById('bill-gst')) document.getElementById('bill-gst').textContent = `₹${gst}`;
    if (document.getElementById('bill-grand-total')) document.getElementById('bill-grand-total').textContent = `₹${grandTotal}`;
    if (document.getElementById('place-order-amount')) document.getElementById('place-order-amount').textContent = `₹${grandTotal}`;
};

window.openCartModal = function() {
    const modal = document.getElementById('cart-modal');
    if (!modal || Object.keys(cart).length === 0) return;

    const tableEl = document.getElementById('table-select');
    const labelEl = document.getElementById('modal-table-label');
    if (labelEl) labelEl.textContent = tableEl ? tableEl.value : 'Table 1';

    const bodyEl = document.getElementById('cart-modal-body');
    const successEl = document.getElementById('order-success-box');
    if (bodyEl) bodyEl.style.display = 'block';
    if (successEl) successEl.style.display = 'none';

    window.renderCartItems();
    modal.classList.add('show');
    modal.style.display = 'flex';
};

window.closeCartModal = function() {
    const modal = document.getElementById('cart-modal');
    if (modal) {
        modal.classList.remove('show');
        modal.style.display = 'none';
    }
};

window.closeCartOutside = function(e) {
    if (e.target && e.target.id === 'cart-modal') {
        window.closeCartModal();
    }
};

window.changeCartQty = function(id, change) {
    updateQty(id, change);
    window.renderCartItems();
};

window.placeOrder = function() {
    const tableEl = document.getElementById('table-select');
    const noteEl = document.getElementById('order-note');
    const table = tableEl ? tableEl.value : 'Table 1';
    const note = noteEl ? noteEl.value.trim() : '';

    const orderedItems = [];
    let subtotal = 0;

    for (const [id, qty] of Object.entries(cart)) {
        const item = menuItems.find(m => m.id == id);
        if (item) {
            orderedItems.push({ name: item.name, qty: qty, price: item.price });
            subtotal += item.price * qty;
        }
    }

    const gst = Math.round(subtotal * 0.05);
    const grandTotal = subtotal + gst;
    const currentOrderId = orderCounter++;

    orders.unshift({
        id: currentOrderId,
        table: table,
        items: orderedItems,
        note: note,
        total: grandTotal,
        status: 'Pending',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    });

    cart = {};
    if (noteEl) noteEl.value = '';
    renderMenu();
    updateFloatingCart();

    document.getElementById('cart-modal-body').style.display = 'none';
    document.getElementById('success-order-id').textContent = `Order #${currentOrderId} • ${table} • ₹${grandTotal}`;
    document.getElementById('order-success-box').style.display = 'flex';
};

document.addEventListener('click', function(e) {
    if (
        e.target.closest('.modal-header button') ||
        e.target.closest('.close-modal-btn') ||
        e.target.closest('.done-btn')
    ) {
        const modal = document.getElementById('cart-modal');
        if (modal) {
            modal.classList.remove('show');
            modal.style.display = 'none';
        }
    }
});
// --- Phase 3: Owner Dashboard Logic ---
var currentOrderFilter = 'All';

window.filterOwnerOrders = function(status, btn) {
    currentOrderFilter = status;
    document.querySelectorAll('.dash-filter-btn').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');
    window.renderOwnerDashboard(status);
};

window.renderOwnerDashboard = function(filterStatus = currentOrderFilter) {
    currentOrderFilter = filterStatus;
    const grid = document.getElementById('owner-orders-grid');
    if (!grid) return;

    // 1. Live Stats ganatari
    const totalRevenue = orders.reduce((sum, o) => sum + (Number(o.total) || 0), 0);
    const activeCount = orders.filter(o => o.status !== 'Completed').length;
    const completedCount = orders.filter(o => o.status === 'Completed').length;

    const revEl = document.getElementById('stat-revenue') || document.querySelector('.stats-grid .stat-card:first-child h3');
    if (revEl) revEl.textContent = `₹${totalRevenue}`;
    if (document.getElementById('stat-active')) document.getElementById('stat-active').textContent = activeCount;
    if (document.getElementById('stat-completed')) document.getElementById('stat-completed').textContent = completedCount;

    // 2. Filter pramane Orders batavo
    const filteredOrders = filterStatus === 'All'
        ? orders
        : orders.filter(o => o.status === filterStatus);

    if (filteredOrders.length === 0) {
        grid.innerHTML = `
            <div class="empty-orders-box">
                <i class="fa-solid fa-receipt"></i>
                <h4>No ${filterStatus === 'All' ? '' : filterStatus} Orders Yet</h4>
                <p>Customer Menu mathi order place karo etle ahi live dekhase.</p>
            </div>
        `;
        return;
    }

    grid.innerHTML = filteredOrders.map(order => {
        const itemsHTML = order.items.map(item => `
            <div class="kot-item-line">
                <span><strong>${item.qty}x</strong> ${item.name}</span>
                <span>₹${item.price * item.qty}</span>
            </div>
        `).join('');

        const noteHTML = order.note 
            ? `<div class="kot-note"><i class="fa-regular fa-note-sticky"></i> Note: ${order.note}</div>` 
            : '';

        let actionBtnHTML = '';
        if (order.status === 'Pending') {
            actionBtnHTML = `<button class="status-action-btn btn-accept" onclick="updateOrderStatus(${order.id}, 'Preparing')">Accept & Cook</button>`;
        } else if (order.status === 'Preparing') {
            actionBtnHTML = `<button class="status-action-btn btn-ready" onclick="updateOrderStatus(${order.id}, 'Ready')">Mark Ready</button>`;
        } else if (order.status === 'Ready') {
            actionBtnHTML = `<button class="status-action-btn btn-complete" onclick="updateOrderStatus(${order.id}, 'Completed')">Complete & Paid</button>`;
        } else {
            actionBtnHTML = `<span style="font-size:0.8rem; font-weight:700; color:#16a34a;"><i class="fa-solid fa-check-double"></i> Paid</span>`;
        }

        return `
            <div class="order-card">
                <div>
                    <div class="order-card-top">
                        <div>
                            <div class="order-id-badge">Order #${order.id} • ${order.table}</div>
                            <div class="order-meta"><i class="fa-regular fa-clock"></i> ${order.time}</div>
                        </div>
                        <span class="status-pill ${order.status}">${order.status}</span>
                    </div>
                    <div class="kot-items" style="margin-top: 10px;">
                        ${itemsHTML}
                    </div>
                    ${noteHTML ? `<div style="margin-top: 10px;">${noteHTML}</div>` : ''}
                </div>
                <div class="order-card-bottom">
                    <span class="order-total-amt">Total: ₹${order.total}</span>
                    ${actionBtnHTML}
                </div>
            </div>
        `;
    }).join('');
};

window.updateOrderStatus = function(orderId, nextStatus) {
    const order = orders.find(o => o.id === orderId);
    if (order) {
        order.status = nextStatus;
        window.renderOwnerDashboard();
    }
};

window.refreshDashboard = function() {
    window.renderOwnerDashboard(currentOrderFilter);
    const btn = document.querySelector('.refresh-dash-btn');
    if (btn) {
        btn.style.backgroundColor = '#16a34a';
        btn.innerHTML = `<i class="fa-solid fa-check"></i> Updated!`;
        setTimeout(() => {
            btn.style.backgroundColor = '';
            btn.innerHTML = `<i class="fa-solid fa-rotate-right"></i> Refresh`;
        }, 900);
    }
};

// Owner Dashboard tab par click thay tyare automatic refresh karo
document.addEventListener('click', function(e) {
    const btn = e.target.closest('button');
    if (btn && btn.textContent.includes('Owner Dashboard')) {
        window.renderOwnerDashboard();
    }
});

window.renderOwnerDashboard();

// --- Phase 4: Inventory Management & Live Stock Sync ---
menuItems.forEach(item => {
    if (item.stock === undefined) item.stock = 15;
});

// Customer Menu ne live stock sathe sync karo
renderMenu = function(selectedCategory = currentCategory) {
    currentCategory = selectedCategory;
    const grid = document.getElementById('menu-grid');
    if (!grid) return;

    const filtered = (!selectedCategory || selectedCategory.toLowerCase() === 'all')
        ? menuItems
        : menuItems.filter(item => item.category.toLowerCase() === selectedCategory.toLowerCase());

    grid.innerHTML = filtered.map(item => {
        const isOut = item.stock <= 0;
        const qty = cart[item.id] || 0;

        let actionHTML = '';
        if (isOut) {
            actionHTML = `<button class="sold-out-btn" disabled>Sold Out</button>`;
        } else if (qty === 0) {
            actionHTML = `<button class="add-btn" onclick="addToCart(${item.id})">+ ADD</button>`;
        } else {
            actionHTML = `<div class="qty-control">
                <button class="qty-btn" onclick="updateQty(${item.id}, -1)">-</button>
                <span class="qty-count">${qty}</span>
                <button class="qty-btn" onclick="updateQty(${item.id}, 1)">+</button>
            </div>`;
        }

        const statusHTML = isOut
            ? `<span class="item-status" style="color:#dc2626;">Out of Stock</span>`
            : `<span class="item-status">Available (${item.stock})</span>`;

        return `
        <div class="menu-card ${isOut ? 'sold-out' : ''}">
            <div class="card-top">
                <div class="item-icon-box">
                    <i class="fa-solid ${item.icon || 'fa-utensils'}"></i>
                </div>
                <div class="item-details">
                    <div class="item-cat-row">
                        <span class="veg-badge"></span>
                        <span>${item.category}</span>
                    </div>
                    <div class="item-title">${item.name}</div>
                    <div class="item-price-row">
                        <span class="item-price">₹${item.price}</span>
                        ${statusHTML}
                    </div>
                </div>
            </div>
            <div class="card-bottom">
                <span class="item-desc">${item.desc}</span>
                ${actionHTML}
            </div>
        </div>
        `;
    }).join('');
};

// Order place thay tyare stock automatic ochho karo
const originalPlaceOrder = window.placeOrder;
window.placeOrder = function() {
    for (const [id, qty] of Object.entries(cart)) {
        const item = menuItems.find(m => m.id == id);
        if (item) {
            item.stock = Math.max(0, item.stock - qty);
        }
    }
    if (originalPlaceOrder) originalPlaceOrder();
    window.renderInventory();
};

window.toggleAddItemForm = function() {
    const card = document.getElementById('add-item-card');
    if (card) {
        card.style.display = card.style.display === 'none' ? 'block' : 'none';
    }
};

window.addNewMenuItem = function() {
    const nameEl = document.getElementById('new-item-name');
    const catEl = document.getElementById('new-item-cat');
    const priceEl = document.getElementById('new-item-price');
    const stockEl = document.getElementById('new-item-stock');

    const name = nameEl.value.trim();
    const category = catEl.value;
    const price = Number(priceEl.value);
    const stock = Number(stockEl.value);

    if (!name || price <= 0) {
        alert("Item name ane valid price nakho!");
        return;
    }

    const iconMap = {
        "Coffee & Shakes": "fa-mug-saucer",
        "Sandwiches & Fries": "fa-burger",
        "Pizza": "fa-pizza-slice",
        "Desserts": "fa-cake-candles"
    };

    const newId = menuItems.length > 0 ? Math.max(...menuItems.map(i => i.id)) + 1 : 1;
    menuItems.push({
        id: newId,
        name: name,
        category: category,
        price: price,
        stock: stock >= 0 ? stock : 10,
        desc: "Freshly added cafe special item",
        icon: iconMap[category] || "fa-utensils"
    });

    nameEl.value = '';
    priceEl.value = '';
    stockEl.value = '';
    window.toggleAddItemForm();

    renderMenu(currentCategory);
    window.renderInventory();
};

window.adjustItemStock = function(id, change) {
    const item = menuItems.find(m => m.id === id);
    if (!item) return;
    item.stock = Math.max(0, item.stock + change);
    if (item.stock === 0 && cart[id]) {
        delete cart[id];
        updateFloatingCart();
    }
    renderMenu(currentCategory);
    window.renderInventory();
};

window.toggleStockStatus = function(id) {
    const item = menuItems.find(m => m.id === id);
    if (!item) return;
    item.stock = item.stock > 0 ? 0 : 15;
    if (item.stock === 0 && cart[id]) {
        delete cart[id];
        updateFloatingCart();
    }
    renderMenu(currentCategory);
    window.renderInventory();
};

window.renderInventory = function() {
    const tbody = document.getElementById('inventory-table-body');
    if (!tbody) return;

    const totalItems = menuItems.length;
    const inStockCount = menuItems.filter(i => i.stock > 5).length;
    const lowOrOutCount = menuItems.filter(i => i.stock <= 5).length;

    if (document.getElementById('inv-total-items')) document.getElementById('inv-total-items').textContent = totalItems;
    if (document.getElementById('inv-in-stock')) document.getElementById('inv-in-stock').textContent = inStockCount;
    if (document.getElementById('inv-low-stock')) document.getElementById('inv-low-stock').textContent = lowOrOutCount;

    tbody.innerHTML = menuItems.map(item => {
        let badgeHTML = '';
        if (item.stock === 0) {
            badgeHTML = `<span class="inv-badge out-stock">Out of Stock</span>`;
        } else if (item.stock <= 5) {
            badgeHTML = `<span class="inv-badge low-stock">Low Stock</span>`;
        } else {
            badgeHTML = `<span class="inv-badge in-stock">In Stock</span>`;
        }

        const toggleText = item.stock > 0 ? 'Mark Out' : 'Restock (15)';

        return `
            <tr>
                <td><strong>${item.name}</strong></td>
                <td>${item.category}</td>
                <td><strong>₹${item.price}</strong></td>
                <td>
                    <div class="stock-stepper">
                        <button type="button" class="stock-step-btn" onclick="adjustItemStock(${item.id}, -1)">-</button>
                        <strong>${item.stock}</strong>
                        <button type="button" class="stock-step-btn" onclick="adjustItemStock(${item.id}, 1)">+</button>
                    </div>
                </td>
                <td>${badgeHTML}</td>
                <td>
                    <button type="button" class="stock-toggle-btn" onclick="toggleStockStatus(${item.id})">${toggleText}</button>
                </td>
            </tr>
        `;
    }).join('');
};

// Inventory tab par click thay tyare automatic refresh karo
document.addEventListener('click', function(e) {
    const btn = e.target.closest('button');
    if (btn && btn.textContent.includes('Inventory')) {
        window.renderInventory();
    }
});

renderMenu('All');
window.renderInventory();

// --- Phase 5: Table QR Generator & Auto-Detect ---
function getCurrentSelectedTable() {
    const selectEl = document.getElementById('table-select');
    if (selectEl && selectEl.value) return selectEl.value;
    const triggerEl = document.querySelector('.custom-select-trigger span, #selected-table-text');
    return triggerEl ? triggerEl.textContent.trim() : 'Table 1';
}

window.openQrModal = function() {
    const modal = document.getElementById('qr-modal');
    if (!modal) return;

    const currentTable = getCurrentSelectedTable();
    const baseUrl = window.location.href.split('?')[0];
    const tableUrl = `${baseUrl}?table=${encodeURIComponent(currentTable)}`;
    const qrApiUrl = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(tableUrl)}`;

    document.getElementById('qr-modal-title').textContent = `${currentTable} QR Code`;
    document.getElementById('qr-tent-table').textContent = currentTable;
    document.getElementById('table-qr-img').src = qrApiUrl;

    modal.classList.add('show');
    modal.style.display = 'flex';
};

window.closeQrModal = function() {
    const modal = document.getElementById('qr-modal');
    if (modal) {
        modal.classList.remove('show');
        modal.style.display = 'none';
    }
};

window.closeQrOutside = function(e) {
    if (e.target && e.target.id === 'qr-modal') {
        window.closeQrModal();
    }
};

window.copyTableLink = function() {
    const currentTable = getCurrentSelectedTable();
    const baseUrl = window.location.href.split('?')[0];
    const tableUrl = `${baseUrl}?table=${encodeURIComponent(currentTable)}`;
    navigator.clipboard.writeText(tableUrl);

    const btn = document.querySelector('.copy-qr-btn');
    if (btn) {
        btn.innerHTML = `<i class="fa-solid fa-check"></i> Copied!`;
        setTimeout(() => {
            btn.innerHTML = `<i class="fa-regular fa-copy"></i> Copy Link`;
        }, 1000);
    }
};

// 'Show Table QR' button click detect karo
document.addEventListener('click', function(e) {
    const btn = e.target.closest('button');
    if (btn && btn.textContent.includes('Show Table QR')) {
        window.openQrModal();
    }
});

// URL ma ?table=Table 2 hoy to page load par auto-select karo
(function autoSelectTableFromUrl() {
    const params = new URLSearchParams(window.location.search);
    const tableParam = params.get('table');
    if (!tableParam) return;

    const selectEl = document.getElementById('table-select');
    if (selectEl) selectEl.value = tableParam;

    const triggerSpan = document.querySelector('.custom-select-trigger span, #selected-table-text');
    if (triggerSpan) triggerSpan.textContent = tableParam;
})();

// --- Phase 6: Thermal Bill, UPI/Cash Split & LocalStorage Auto-Save ---
const POS_STORAGE_KEY = 'cafeflow_pos_demo_v1';

function savePosData() {
    try {
        localStorage.setItem(POS_STORAGE_KEY, JSON.stringify({
            orders: orders,
            orderCounter: orderCounter,
            menuItems: menuItems
        }));
    } catch (e) {}
}

(function loadSavedPosData() {
    try {
        const raw = localStorage.getItem(POS_STORAGE_KEY);
        if (!raw) return;
        const saved = JSON.parse(raw);
        if (Array.isArray(saved.orders)) orders = saved.orders;
        if (saved.orderCounter) orderCounter = saved.orderCounter;
        if (Array.isArray(saved.menuItems) && saved.menuItems.length > 0) {
            menuItems.length = 0;
            saved.menuItems.forEach(item => menuItems.push(item));
        }
    } catch (e) {}
})();

window.completeOrderWithPayment = function(orderId, method) {
    const order = orders.find(o => o.id === orderId);
    if (order) {
        order.status = 'Completed';
        order.paymentMethod = method;
        window.renderOwnerDashboard();
    }
};

window.openReceiptModal = function(orderId) {
    const order = orders.find(o => o.id === orderId);
    const modal = document.getElementById('receipt-modal');
    const paper = document.getElementById('receipt-paper');
    if (!order || !modal || !paper) return;

    const subtotal = order.items.reduce((sum, i) => sum + (i.price * i.qty), 0);
    const gst = order.total - subtotal;
    const today = new Date().toLocaleDateString('en-IN');

    const itemsRows = order.items.map(i => `
        <div class="receipt-row">
            <span>${i.qty}x ${i.name}</span>
            <span>₹${i.price * i.qty}</span>
        </div>
    `).join('');

    document.getElementById('receipt-modal-title').textContent = `Bill #${order.id} • ${order.table}`;
    paper.innerHTML = `
        <div class="receipt-center">
            <h4>CAFEFLOW POS</h4>
            <div>Anand, Gujarat</div>
            <div style="font-size:0.75rem; margin-top:4px;">${today} • ${order.time}</div>
        </div>
        <div class="receipt-divider"></div>
        <div class="receipt-row"><span>Order: <strong>#${order.id}</strong></span><span><strong>${order.table}</strong></span></div>
        <div class="receipt-divider"></div>
        ${itemsRows}
        <div class="receipt-divider"></div>
        <div class="receipt-row"><span>Subtotal</span><span>₹${subtotal}</span></div>
        <div class="receipt-row"><span>GST (5%)</span><span>₹${gst}</span></div>
        <div class="receipt-divider"></div>
        <div class="receipt-row bold"><span>GRAND TOTAL</span><span>₹${order.total}</span></div>
        <div class="receipt-divider"></div>
        <div class="receipt-center" style="margin-bottom:0; font-size:0.76rem;">
            <div>Status: ${order.paymentMethod ? `PAID (${order.paymentMethod})` : order.status.toUpperCase()}</div>
            <div style="margin-top:4px;">Thank you! Visit Again</div>
        </div>
    `;

    modal.classList.add('show');
    modal.style.display = 'flex';
};

window.closeReceiptModal = function() {
    const modal = document.getElementById('receipt-modal');
    if (modal) {
        modal.classList.remove('show');
        modal.style.display = 'none';
    }
};

window.closeReceiptOutside = function(e) {
    if (e.target && e.target.id === 'receipt-modal') {
        window.closeReceiptModal();
    }
};

// Owner Dashboard ne Bill button + Cash/UPI split sathe upgrade karo
window.renderOwnerDashboard = function(filterStatus = currentOrderFilter) {
    currentOrderFilter = filterStatus;
    const grid = document.getElementById('owner-orders-grid');
    if (!grid) return;

    const totalRevenue = orders.reduce((sum, o) => sum + (Number(o.total) || 0), 0);
    const upiTotal = orders.filter(o => o.paymentMethod === 'UPI').reduce((sum, o) => sum + (Number(o.total) || 0), 0);
    const cashTotal = orders.filter(o => o.paymentMethod === 'Cash').reduce((sum, o) => sum + (Number(o.total) || 0), 0);
    const activeCount = orders.filter(o => o.status !== 'Completed').length;
    const completedCount = orders.filter(o => o.status === 'Completed').length;

    const revEl = document.getElementById('stat-revenue') || document.querySelector('.stats-grid .stat-card:first-child h3');
    if (revEl) {
        revEl.innerHTML = `₹${totalRevenue}<div class="rev-split-text">UPI: ₹${upiTotal} • Cash: ₹${cashTotal}</div>`;
    }
    if (document.getElementById('stat-active')) document.getElementById('stat-active').textContent = activeCount;
    if (document.getElementById('stat-completed')) document.getElementById('stat-completed').textContent = completedCount;

    const filteredOrders = filterStatus === 'All'
        ? orders
        : orders.filter(o => o.status === filterStatus);

    if (filteredOrders.length === 0) {
        grid.innerHTML = `
            <div class="empty-orders-box">
                <i class="fa-solid fa-receipt"></i>
                <h4>No ${filterStatus === 'All' ? '' : filterStatus} Orders Yet</h4>
                <p>Customer Menu mathi order place karo etle ahi live dekhase.</p>
            </div>
        `;
        savePosData();
        return;
    }

    grid.innerHTML = filteredOrders.map(order => {
        const itemsHTML = order.items.map(item => `
            <div class="kot-item-line">
                <span><strong>${item.qty}x</strong> ${item.name}</span>
                <span>₹${item.price * item.qty}</span>
            </div>
        `).join('');

        const noteHTML = order.note 
            ? `<div class="kot-note"><i class="fa-regular fa-note-sticky"></i> Note: ${order.note}</div>` 
            : '';

        let actionBtnHTML = '';
        if (order.status === 'Pending') {
            actionBtnHTML = `<button class="status-action-btn btn-accept" onclick="updateOrderStatus(${order.id}, 'Preparing')">Accept & Cook</button>`;
        } else if (order.status === 'Preparing') {
            actionBtnHTML = `<button class="status-action-btn btn-ready" onclick="updateOrderStatus(${order.id}, 'Ready')">Mark Ready</button>`;
        } else if (order.status === 'Ready') {
            actionBtnHTML = `
                <button class="status-action-btn btn-upi" onclick="completeOrderWithPayment(${order.id}, 'UPI')">UPI</button>
                <button class="status-action-btn btn-cash" onclick="completeOrderWithPayment(${order.id}, 'Cash')">Cash</button>
            `;
        } else {
            const payTag = order.paymentMethod ? `Paid (${order.paymentMethod})` : 'Paid';
            actionBtnHTML = `<span style="font-size:0.78rem; font-weight:700; color:#16a34a;"><i class="fa-solid fa-check-double"></i> ${payTag}</span>`;
        }

        return `
            <div class="order-card">
                <div>
                    <div class="order-card-top">
                        <div>
                            <div class="order-id-badge">Order #${order.id} • ${order.table}</div>
                            <div class="order-meta"><i class="fa-regular fa-clock"></i> ${order.time}</div>
                        </div>
                        <span class="status-pill ${order.status}">${order.status}</span>
                    </div>
                    <div class="kot-items" style="margin-top: 10px;">
                        ${itemsHTML}
                    </div>
                    ${noteHTML ? `<div style="margin-top: 10px;">${noteHTML}</div>` : ''}
                </div>
                <div class="order-card-bottom">
                    <span class="order-total-amt">₹${order.total}</span>
                    <div class="kot-btn-group">
                        <button type="button" class="print-bill-mini-btn" onclick="openReceiptModal(${order.id})" title="Print Bill">
                            <i class="fa-solid fa-print"></i> Bill
                        </button>
                        ${actionBtnHTML}
                    </div>
                </div>
            </div>
        `;
    }).join('');

    savePosData();
};

// Inventory change thay tyare pan auto-save karo
const baseRenderInventory = window.renderInventory;
window.renderInventory = function() {
    if (baseRenderInventory) baseRenderInventory();
    savePosData();
};

// Reset Demo ma localStorage pan clear karo
const baseResetDashboard = window.resetDashboard;
window.resetDashboard = function() {
    localStorage.removeItem(POS_STORAGE_KEY);
    if (baseResetDashboard) baseResetDashboard();
};

renderMenu(currentCategory);
window.renderInventory();
window.renderOwnerDashboard();

/* ==========================================================================
   FINAL UNIFIED MODULE: Strict Password Lock, Control Panel & QR Isolation
   ========================================================================== */
(function () {
    const ACCOUNTS_KEY = 'dinepulse_cafe_accounts_v1';
    const SESSION_KEY = 'dinepulse_active_cafe_id';

    // Purano localStorage login clear karo jethi browser kholta j password mange
    localStorage.removeItem(SESSION_KEY);

    const defaultAccounts = {
        'dinepluspos': {
            cafeId: 'dinepluspos',
            password: '1234',
            cafeName: 'DinePlus POS',
            address: 'Ajarpura, Anand',
            phone: '+91 97379 03340'
        }
    };

    const defaultCpSettings = {
        posBrand: 'DinePlus POS',
        cafeName: 'DinePlus POS',
        address: 'Ajarpura, Anand',
        phone: '+91 97379 03340',
        tableCount: 5,
        soundEnabled: true
    };

    const urlParams = new URLSearchParams(window.location.search);
    const qrCafeParam = urlParams.get('cafe');
    const qrTableParam = urlParams.get('table');

    let activeCafeId = qrCafeParam || sessionStorage.getItem(SESSION_KEY) || '';
    let cpSettings = Object.assign({}, defaultCpSettings);
    let isPosActive = true;
    let currentViewRole = 'owner';

    function getCafeAccounts() {
        const saved = JSON.parse(localStorage.getItem(ACCOUNTS_KEY) || '{}');
        delete saved['yash'];
        const merged = Object.assign({}, defaultAccounts, saved);
        localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(merged));
        return merged;
    }

    function getTenantDataKey(id) {
        return `dinepulse_pos_data_${id || 'dinepluspos'}`;
    }

    function getTenantSettingsKey(id) {
        return `dinepulse_cp_settings_${id || 'dinepluspos'}`;
    }

    // --- 1. Helpers ---
   function playOrderChime() {
    if (!cpSettings.soundEnabled) return;
    try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        if (!window._dpAudioCtx) window._dpAudioCtx = new AudioCtx();
        const ctx = window._dpAudioCtx;
        if (ctx.state === 'suspended') ctx.resume().catch(() => {});

        const compressor = ctx.createDynamicsCompressor();
        compressor.threshold.setValueAtTime(-14, ctx.currentTime);
        compressor.knee.setValueAtTime(12, ctx.currentTime);
        compressor.ratio.setValueAtTime(8, ctx.currentTime);
        compressor.attack.setValueAtTime(0.003, ctx.currentTime);
        compressor.release.setValueAtTime(0.15, ctx.currentTime);
        compressor.connect(ctx.destination);

        const strikeNote = (startTime, freq, duration, vol) => {
            const osc1 = ctx.createOscillator();
            const gain1 = ctx.createGain();
            osc1.type = 'triangle';
            osc1.frequency.setValueAtTime(freq, startTime);
            gain1.gain.setValueAtTime(0.001, startTime);
            gain1.gain.exponentialRampToValueAtTime(vol, startTime + 0.012);
            gain1.gain.exponentialRampToValueAtTime(0.0008, startTime + duration);
            osc1.connect(gain1);
            gain1.connect(compressor);
            osc1.start(startTime);
            osc1.stop(startTime + duration + 0.02);

            const osc2 = ctx.createOscillator();
            const gain2 = ctx.createGain();
            osc2.type = 'sine';
            osc2.frequency.setValueAtTime(freq * 2, startTime);
            gain2.gain.setValueAtTime(0.001, startTime);
            gain2.gain.exponentialRampToValueAtTime(vol * 0.55, startTime + 0.008);
            gain2.gain.exponentialRampToValueAtTime(0.0005, startTime + duration * 0.65);
            osc2.connect(gain2);
            gain2.connect(compressor);
            osc2.start(startTime);
            osc2.stop(startTime + duration + 0.02);
        };

        const now = ctx.currentTime + 0.02;

        // Ring 1: Crisp ascending Zomato/Swiggy partner chime
        strikeNote(now + 0.00, 659.25, 0.35, 0.85);
        strikeNote(now + 0.12, 880.00, 0.35, 0.90);
        strikeNote(now + 0.24, 1108.73, 0.45, 0.95);
        strikeNote(now + 0.36, 1318.51, 0.65, 1.00);

        // Ring 2: Double-burst repeat alert
        const r2 = now + 0.65;
        strikeNote(r2 + 0.00, 659.25, 0.35, 0.85);
        strikeNote(r2 + 0.12, 880.00, 0.35, 0.90);
        strikeNote(r2 + 0.24, 1108.73, 0.45, 0.95);
        strikeNote(r2 + 0.36, 1318.51, 0.75, 1.00);
    } catch (e) {}
}
        function getOwnerPillElement() {
            const header = document.querySelector('header, nav, .navbar');
                if (!header) return null;
                return header.querySelector('.admin-badge') || Array.from(header.querySelectorAll('div, button')).find(el =>
                    (el.textContent.includes('POS Active') || el.textContent.includes('POS Closed') || el.textContent.includes('Menu View')) &&
                    el.offsetWidth >= 45 && el.offsetWidth <= 260
                 ) || null;
        }

    function rebuildDynamicTables(count) {
        const optionsBox = document.getElementById('table-options');
        if (!optionsBox) return;
        const total = Number(count) || 5;
        let html = '';
        for (let i = 1; i <= total; i++) {
            const tName = `Table ${i}`;
            html += `
                <div class="custom-option ${i === 1 ? 'active' : ''}" onclick="selectTable('${tName}', this)">
                    <span><i class="fa-solid fa-chair"></i> ${tName}</span>
                    <i class="fa-solid fa-check check-icon"></i>
                </div>
            `;
        }
        optionsBox.innerHTML = html;
    }

    // --- 2. White-Label Branding & Status UI ---
    function applyOutletBrandingUI() {
        const isQrCustomer = Boolean(qrTableParam);

        const nav = document.querySelector('nav.navbar, header');
        if (nav) {
            const brandEl = nav.querySelector('.logo span, .brand span, .logo, a');
            if (brandEl) {
                const walker = document.createTreeWalker(brandEl, NodeFilter.SHOW_TEXT, null, false);
                let node;
                while ((node = walker.nextNode())) {
                    if (node.nodeValue.trim().length > 1) {
                        node.nodeValue = ` ${cpSettings.cafeName}`;
                        break;
                    }
                }
            }
        }

        const pill = getOwnerPillElement();
        if (pill) {
            const iconEl = pill.querySelector('i');
            if (iconEl) iconEl.className = 'fa-solid fa-cash-register';

            const walker = document.createTreeWalker(pill, NodeFilter.SHOW_TEXT, null, false);
            let node;
            while ((node = walker.nextNode())) {
                const txt = node.nodeValue.trim();
                if (txt && txt !== 'POS Active' && txt !== 'POS Closed' && txt !== 'Menu View') {
                    node.nodeValue = cpSettings.posBrand;
                    break;
                }
            }
        }

        document.title = isQrCustomer
            ? `${cpSettings.cafeName} • Digital Menu`
            : `${cpSettings.cafeName} | ${cpSettings.posBrand}`;

        const qrBrand = document.querySelector('.qr-brand-tag');
        if (qrBrand) {
            qrBrand.innerHTML = `<i class="fa-solid fa-mug-hot"></i> ${cpSettings.cafeName}`;
        }

        const customerView = document.getElementById('customer-view');
        if (customerView) {
            let footer = document.getElementById('pos-powered-footer');
            if (!footer) {
                footer = document.createElement('div');
                footer.id = 'pos-powered-footer';
                footer.className = 'pos-powered-footer';
                customerView.appendChild(footer);
            }
            footer.innerHTML = `<i class="fa-solid fa-bolt" style="color:#f59e0b;"></i> Powered by <span>${cpSettings.posBrand}</span>`;
        }

        rebuildDynamicTables(cpSettings.tableCount);
    }

    function syncOwnerPillUI() {
        const pill = getOwnerPillElement();
        if (pill) {
            const walker = document.createTreeWalker(pill, NodeFilter.SHOW_TEXT, null, false);
            let node;
            while ((node = walker.nextNode())) {
                const txt = node.nodeValue.trim();
                if (txt === 'POS Active' || txt === 'POS Closed' || txt === 'Menu View') {
                    const label = currentViewRole === 'customer'
                        ? 'Menu View'
                        : (isPosActive ? 'POS Active' : 'POS Closed');
                    node.nodeValue = node.nodeValue.replace(txt, label);
                    if (node.parentElement) {
                        node.parentElement.style.color = isPosActive ? '#4ade80' : '#f87171';
                    }
                }
            }

            pill.querySelectorAll('span, div').forEach(el => {
                if (el.offsetWidth > 0 && el.offsetWidth <= 14 && el.offsetHeight <= 14) {
                    el.style.backgroundColor = isPosActive ? '#22c55e' : '#ef4444';
                }
            });
        }

        const customerView = document.getElementById('customer-view');
        if (customerView) {
            let banner = document.getElementById('pos-closed-banner');
            if (!banner) {
                banner = document.createElement('div');
                banner.id = 'pos-closed-banner';
                banner.className = 'pos-closed-banner';
                banner.innerHTML = `<i class="fa-solid fa-circle-exclamation"></i> Kitchen is currently closed. Online table ordering is paused.`;
                customerView.insertBefore(banner, customerView.firstChild);
            }
            banner.style.display = isPosActive ? 'none' : 'flex';
        }
    }

    // --- 3. Tenant Data Storage ---
    window.savePosData = function () {
        if (!activeCafeId) return;
        const payload = {
            orders: orders,
            orderCounter: orderCounter,
            stockMap: menuItems.reduce((acc, item) => {
                acc[item.id] = item.stock;
                return acc;
            }, {})
        };
        localStorage.setItem(getTenantDataKey(activeCafeId), JSON.stringify(payload));
    };

    function loadTenantPosState(cafeId) {
        const accounts = getCafeAccounts();
        const account = accounts[cafeId] || defaultAccounts['dinepluspos'];

        const savedSettings = JSON.parse(localStorage.getItem(getTenantSettingsKey(cafeId)) || 'null');
        cpSettings = Object.assign({}, defaultCpSettings, {
            posBrand: 'DinePlus POS',
            cafeName: account.cafeName,
            address: account.address,
            phone: account.phone
        }, savedSettings || {});

        const savedData = JSON.parse(localStorage.getItem(getTenantDataKey(cafeId)) || 'null');
        orders.length = 0;
        if (savedData && Array.isArray(savedData.orders)) {
            savedData.orders.forEach(o => orders.push(o));
            orderCounter = savedData.orderCounter || (orders.length + 1);
        } else {
            orderCounter = 1;
        }

        menuItems.forEach(item => {
            item.stock = (savedData && savedData.stockMap && savedData.stockMap[item.id] !== undefined)
                ? savedData.stockMap[item.id]
                : 15;
        });

        cart = {};
        if (typeof updateFloatingCart === 'function') updateFloatingCart();
        if (typeof renderMenu === 'function') renderMenu(typeof currentCategory !== 'undefined' ? currentCategory : 'All');
        if (typeof window.renderInventory === 'function') window.renderInventory();
        if (typeof window.renderOwnerDashboard === 'function') window.renderOwnerDashboard('All');

        applyOutletBrandingUI();
        syncOwnerPillUI();
    }

    // --- 4. Top-Right Control Panel Dropdown ---
    function renderOwnerDropdown() {
        let menu = document.getElementById('owner-dropdown-menu');
        if (!menu) {
            menu = document.createElement('div');
            menu.id = 'owner-dropdown-menu';
            menu.className = 'owner-dropdown';
            menu.onclick = e => e.stopPropagation();
            document.body.appendChild(menu);
        }

        menu.innerHTML = `
            <div class="owner-dd-header">
                <strong>${cpSettings.cafeName}</strong>
                <span>ID: ${activeCafeId || 'dinepluspos'} • ${cpSettings.posBrand}</span>
            </div>

            <div class="owner-dd-label">Change Cafe & POS Branding</div>
            <div class="cp-dd-grid">
                <div class="cp-dd-2col">
                    <div class="cp-dd-field">
                        <label>Cafe Brand Name</label>
                        <input type="text" id="dd-cp-cafe" value="${cpSettings.cafeName}">
                    </div>
                    <div class="cp-dd-field">
                        <label>POS Software</label>
                        <input type="text" id="dd-cp-brand" value="${cpSettings.posBrand}">
                    </div>
                </div>
                <div class="cp-dd-2col">
                    <div class="cp-dd-field">
                        <label>Bill Address</label>
                        <input type="text" id="dd-cp-address" value="${cpSettings.address}">
                    </div>
                    <div class="cp-dd-field">
                        <label>Total Tables</label>
                        <select id="dd-cp-tables">
                            <option value="5" ${cpSettings.tableCount == 5 ? 'selected' : ''}>5 Tables</option>
                            <option value="8" ${cpSettings.tableCount == 8 ? 'selected' : ''}>8 Tables</option>
                            <option value="10" ${cpSettings.tableCount == 10 ? 'selected' : ''}>10 Tables</option>
                            <option value="15" ${cpSettings.tableCount == 15 ? 'selected' : ''}>15 Tables</option>
                            <option value="20" ${cpSettings.tableCount == 20 ? 'selected' : ''}>20 Tables</option>
                        </select>
                    </div>
                </div>
                <div class="cp-dd-field">
                    <label>Outlet Phone (On Thermal Bill)</label>
                    <input type="text" id="dd-cp-phone" value="${cpSettings.phone}">
                </div>
                <button type="button" id="dd-cp-save-btn" class="cp-dd-save" onclick="saveDropdownControlPanel()">
                    <i class="fa-solid fa-check"></i> Apply Changes
                </button>
            </div>

            <div class="owner-dd-divider"></div>
            <div class="owner-dd-label">View Mode</div>
            <button type="button" class="owner-dd-item ${currentViewRole === 'owner' ? 'active-role' : ''}" onclick="switchPosRole('owner')">
                <span><i class="fa-solid fa-store"></i> Admin POS View</span>
                ${currentViewRole === 'owner' ? '<i class="fa-solid fa-check"></i>' : ''}
            </button>
            <button type="button" class="owner-dd-item ${currentViewRole === 'customer' ? 'active-role' : ''}" onclick="switchPosRole('customer')">
                <span><i class="fa-solid fa-mobile-screen"></i> Customer QR View</span>
                ${currentViewRole === 'customer' ? '<i class="fa-solid fa-check"></i>' : ''}
            </button>

            <div class="owner-dd-divider"></div>
            <div class="owner-dd-label">Store Controls</div>
            <button type="button" class="owner-dd-item" onclick="togglePosActiveStatus()">
                <span><i class="fa-solid fa-power-off"></i> Accepting Orders</span>
                <span class="dd-status-pill ${isPosActive ? 'on' : 'off'}">${isPosActive ? 'ACTIVE' : 'CLOSED'}</span>
            </button>
            <button type="button" class="owner-dd-item" onclick="toggleDropdownSound()">
                <span><i class="fa-solid fa-bell"></i> Order Bell Sound</span>
                <span class="dd-status-pill ${cpSettings.soundEnabled ? 'on' : 'off'}">${cpSettings.soundEnabled ? 'ON' : 'MUTED'}</span>
            </button>

            <div class="owner-dd-divider"></div>
            <button type="button" class="owner-dd-item danger" onclick="closeOwnerDropdown(); resetDashboard();">
                <span><i class="fa-solid fa-trash-can"></i> Reset All Demo Data</span>
            </button>
            <button type="button" class="owner-dd-item danger" onclick="closeOwnerDropdown(); logoutCafeAccount();">
                <span><i class="fa-solid fa-right-from-bracket"></i> Switch Cafe / Logout</span>
            </button>
        `;
    }

    function closeOwnerDropdown() {
        const menu = document.getElementById('owner-dropdown-menu');
        if (menu) menu.classList.remove('open');
    }

    function toggleOwnerDropdown() {
        renderOwnerDropdown();
        const menu = document.getElementById('owner-dropdown-menu');
        const pill = getOwnerPillElement();
        if (!menu || !pill) return;

        const rect = pill.getBoundingClientRect();
        menu.style.top = `${rect.bottom + 8}px`;
        menu.style.right = `${Math.max(12, window.innerWidth - rect.right)}px`;
        menu.classList.toggle('open');
    }

    window.closeOwnerDropdown = closeOwnerDropdown;

    window.saveDropdownControlPanel = function () {
        const cafeInput = document.getElementById('dd-cp-cafe');
        const brandInput = document.getElementById('dd-cp-brand');
        const addrInput = document.getElementById('dd-cp-address');
        const phoneInput = document.getElementById('dd-cp-phone');
        const tableSelect = document.getElementById('dd-cp-tables');

        if (cafeInput && cafeInput.value.trim()) cpSettings.cafeName = cafeInput.value.trim();
        if (brandInput && brandInput.value.trim()) cpSettings.posBrand = brandInput.value.trim();
        if (addrInput) cpSettings.address = addrInput.value.trim() || defaultCpSettings.address;
        if (phoneInput) cpSettings.phone = phoneInput.value.trim();
        if (tableSelect) cpSettings.tableCount = Number(tableSelect.value) || 5;

        if (activeCafeId) {
            localStorage.setItem(getTenantSettingsKey(activeCafeId), JSON.stringify(cpSettings));
        }

        applyOutletBrandingUI();

        const headerTitle = document.querySelector('#owner-dropdown-menu .owner-dd-header strong');
        const headerSub = document.querySelector('#owner-dropdown-menu .owner-dd-header span');
        if (headerTitle) headerTitle.textContent = cpSettings.cafeName;
        if (headerSub) headerSub.textContent = `ID: ${activeCafeId || 'dinepluspos'} • ${cpSettings.posBrand}`;

        const saveBtn = document.getElementById('dd-cp-save-btn');
        if (saveBtn) {
            saveBtn.innerHTML = `<i class="fa-solid fa-check"></i> Applied!`;
            setTimeout(() => {
                if (saveBtn) saveBtn.innerHTML = `<i class="fa-solid fa-check"></i> Apply Changes`;
            }, 900);
        }
    };

    window.switchPosRole = function (role) {
        currentViewRole = role;
        const header = document.querySelector('header, nav, .navbar');
        if (header) {
            header.querySelectorAll('button').forEach(btn => {
                const text = btn.textContent.trim();
                if (text.includes('Owner Dashboard') || text.includes('Inventory')) {
                    btn.style.display = role === 'owner' ? '' : 'none';
                }
                if (role === 'customer' && text.includes('Customer Menu')) {
                    btn.click();
                }
            });
        }
        syncOwnerPillUI();
        renderOwnerDropdown();
        closeOwnerDropdown();
    };

    window.togglePosActiveStatus = function () {
        isPosActive = !isPosActive;
        syncOwnerPillUI();
        renderOwnerDropdown();
    };

    window.toggleDropdownSound = function () {
        cpSettings.soundEnabled = !cpSettings.soundEnabled;
        if (activeCafeId) {
            localStorage.setItem(getTenantSettingsKey(activeCafeId), JSON.stringify(cpSettings));
        }
        if (cpSettings.soundEnabled) playOrderChime();
        renderOwnerDropdown();
    };

    // --- 5. Orders, Receipts & Reset Hooks ---
    const corePlaceOrder = window.placeOrder;
    window.placeOrder = function () {
        if (!isPosActive) {
            alert('Kitchen is currently closed! Switch POS status to ACTIVE from Control Panel.');
            return;
        }

        const prevCount = orders.length;
        if (corePlaceOrder) corePlaceOrder();

        if (orders.length > prevCount) {
            if (qrTableParam) {
                const latestOrder = orders.reduce((max, o) => (o.id > max.id ? o : max), orders[0]);
                if (latestOrder) latestOrder.table = qrTableParam;
                window.savePosData();
            }
            playOrderChime();
        }
    };

    const coreOpenReceipt = window.openReceiptModal;
    window.openReceiptModal = function (orderId) {
        if (coreOpenReceipt) coreOpenReceipt(orderId);
        const paper = document.getElementById('receipt-paper');
        if (!paper) return;

        const extraInfo = [
            cpSettings.address,
            cpSettings.phone ? `Ph: ${cpSettings.phone}` : ''
        ].filter(Boolean).join('<br>');

        paper.innerHTML = paper.innerHTML
            .replace(/CAFEFLOW POS|URBAN BREW CAFE|DINEPLUS POS/gi, cpSettings.cafeName.toUpperCase())
            .replace('Anand, Gujarat', extraInfo);

        if (!paper.innerHTML.includes('Powered by')) {
            paper.innerHTML += `
                <div style="text-align:center; font-size:0.68rem; color:#64748b; margin-top:8px;">
                    Powered by ${cpSettings.posBrand}
                </div>
            `;
        }
    };

    window.resetDashboard = function () {
        if (activeCafeId) {
            localStorage.removeItem(getTenantDataKey(activeCafeId));
            localStorage.removeItem(getTenantSettingsKey(activeCafeId));
        }
        isPosActive = true;
        loadTenantPosState(activeCafeId || 'dinepluspos');

        document.querySelectorAll('.dash-filter-btn').forEach(b => b.classList.remove('active'));
        const allBtn = document.querySelector('.dash-filter-btn');
        if (allBtn) allBtn.classList.add('active');

        alert('Demo Data Reset Done! Default settings, ₹0 Revenue ane Order #1 thi ready che.');
    };

    // --- 6. QR Modal Tenant Injection ---
    function injectCafeIdIntoQrModal() {
        if (!activeCafeId) return;
        const baseUrl = `${window.location.origin}${window.location.pathname}`;
        const currentTbl = (document.getElementById('selected-table-text')?.textContent || 'Table 1').trim();
        const tenantQrUrl = `${baseUrl}?cafe=${encodeURIComponent(activeCafeId)}&table=${encodeURIComponent(currentTbl)}`;

        document.querySelectorAll('img').forEach(img => {
            if (img.src && img.src.includes('qrserver.com') && !img.src.includes('cafe%3D')) {
                img.src = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(tenantQrUrl)}`;
            }
        });

        document.querySelectorAll('#qr-modal p, #qr-modal span, #qr-modal input, .qr-url-text').forEach(el => {
            if (el.tagName === 'INPUT' && el.value.includes('?table=')) {
                el.value = tenantQrUrl;
            } else if (el.textContent && el.textContent.includes('?table=') && !el.textContent.includes('?cafe=')) {
                el.textContent = tenantQrUrl;
            }
        });
    }

    // --- 7. Strict Password-Locked Login / Register Screen ---
    function ensureAuthStyles() {
        if (document.getElementById('dineplus-auth-style')) return;
        const style = document.createElement('style');
        style.id = 'dineplus-auth-style';
        style.textContent = `
            .auth-overlay { position: fixed; inset: 0; background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%); z-index: 9999; display: flex; align-items: center; justify-content: center; padding: 16px; }
            .auth-overlay.hidden { display: none !important; }
            .auth-card { width: 100%; max-width: 390px; background: #ffffff; border-radius: 20px; padding: 28px 24px; box-shadow: 0 24px 48px rgba(0,0,0,0.4); }
            .auth-brand { text-align: center; margin-bottom: 18px; }
            .auth-brand-icon { width: 52px; height: 52px; background: linear-gradient(135deg, #f59e0b, #ea580c); color: #fff; border-radius: 14px; display: inline-flex; align-items: center; justify-content: center; font-size: 1.4rem; margin-bottom: 10px; }
            .auth-brand h2 { font-size: 1.35rem; color: #0f172a; margin-bottom: 4px; }
            .auth-brand p { font-size: 0.82rem; color: #64748b; }
            .auth-tabs { display: grid; grid-template-columns: 1fr 1fr; background: #f1f5f9; padding: 4px; border-radius: 10px; margin-bottom: 16px; }
            .auth-tab { border: none; background: transparent; padding: 8px; border-radius: 8px; font-size: 0.82rem; font-weight: 700; color: #64748b; cursor: pointer; }
            .auth-tab.active { background: #fff; color: #0f172a; box-shadow: 0 2px 6px rgba(15,23,42,0.08); }
            .auth-field { margin-bottom: 12px; }
            .auth-field label { display: block; font-size: 0.75rem; font-weight: 700; color: #334155; margin-bottom: 4px; }
            .auth-field input { width: 100%; padding: 10px 12px; border: 1px solid #cbd5e1; border-radius: 10px; font-size: 0.88rem; font-weight: 600; color: #0f172a; background: #f8fafc; outline: none; box-sizing: border-box; }
            .auth-field input:focus { border-color: #ea580c; background: #fff; }
            .auth-submit-btn { width: 100%; background: linear-gradient(135deg, #f59e0b, #ea580c); color: #fff; border: none; padding: 11px; border-radius: 11px; font-size: 0.9rem; font-weight: 700; cursor: pointer; margin-top: 6px; }
            .auth-error { background: #fef2f2; color: #dc2626; font-size: 0.78rem; font-weight: 600; padding: 8px 10px; border-radius: 8px; margin-bottom: 10px; display: none; }
        `;
        document.head.appendChild(style);
    }

    function renderAuthOverlay() {
        ensureAuthStyles();
        let overlay = document.getElementById('cafe-auth-overlay');
        if (!overlay) {
            overlay = document.createElement('div');
            overlay.id = 'cafe-auth-overlay';
            overlay.className = 'auth-overlay';
            document.body.appendChild(overlay);
        }
        overlay.classList.remove('hidden');

        overlay.innerHTML = `
            <div class="auth-card">
                <div class="auth-brand">
                    <div class="auth-brand-icon"><i class="fa-solid fa-cash-register"></i></div>
                    <h2>DinePlus POS</h2>
                    <p>Authorized Outlet Login Portal</p>
                </div>

                <div class="auth-tabs">
                    <button type="button" class="auth-tab active" id="tab-login" onclick="switchAuthTab('login')">Cafe Login</button>
                    <button type="button" class="auth-tab" id="tab-register" onclick="switchAuthTab('register')">New Cafe ID</button>
                </div>

                <div id="auth-error-box" class="auth-error"></div>

                <form id="cafe-login-form" onsubmit="handleCafeLogin(event)">
                    <div class="auth-field">
                        <label>Cafe User ID</label>
                        <input type="text" id="login-cafe-id" placeholder="Enter Cafe User ID" autocomplete="off" required>
                    </div>
                    <div class="auth-field">
                        <label>Password</label>
                        <input type="password" id="login-cafe-pass" placeholder="Enter Password" required>
                    </div>
                    <button type="submit" class="auth-submit-btn">
                        <i class="fa-solid fa-lock"></i> Unlock POS Dashboard
                    </button>
                </form>

                <form id="cafe-register-form" style="display:none;" onsubmit="handleCafeRegister(event)">
                    <div class="auth-field">
                        <label>Cafe / Outlet Name</label>
                        <input type="text" id="reg-cafe-name" placeholder="e.g. Chai & Chill Cafe" required>
                    </div>
                    <div class="auth-field">
                        <label>Create Unique Cafe ID (No spaces)</label>
                        <input type="text" id="reg-cafe-id" placeholder="e.g. chaichill" required>
                    </div>
                    <div class="auth-field">
                        <label>Create Password</label>
                        <input type="password" id="reg-cafe-pass" placeholder="Set password" required>
                    </div>
                    <button type="submit" class="auth-submit-btn">
                        <i class="fa-solid fa-plus"></i> Create Outlet & Launch POS
                    </button>
                </form>
            </div>
        `;
    }

    function showAuthError(msg) {
        const box = document.getElementById('auth-error-box');
        if (box) {
            box.textContent = msg;
            box.style.display = 'block';
        }
    }

    function completeCafeLogin(id) {
        activeCafeId = id;
        sessionStorage.setItem(SESSION_KEY, id);
        const overlay = document.getElementById('cafe-auth-overlay');
        if (overlay) overlay.classList.add('hidden');
        loadTenantPosState(id);
    }

    window.switchAuthTab = function (tab) {
        const isLogin = tab === 'login';
        document.getElementById('tab-login').classList.toggle('active', isLogin);
        document.getElementById('tab-register').classList.toggle('active', !isLogin);
        document.getElementById('cafe-login-form').style.display = isLogin ? 'block' : 'none';
        document.getElementById('cafe-register-form').style.display = isLogin ? 'none' : 'block';
        document.getElementById('auth-error-box').style.display = 'none';
    };

    window.handleCafeLogin = function (e) {
        e.preventDefault();
        const id = document.getElementById('login-cafe-id').value.trim().toLowerCase();
        const pass = document.getElementById('login-cafe-pass').value.trim();
        const accounts = getCafeAccounts();

        if (!accounts[id] || accounts[id].password !== pass) {
            showAuthError('Invalid Cafe ID or Password! Access Denied.');
            return;
        }
        completeCafeLogin(id);
    };

    window.handleCafeRegister = function (e) {
        e.preventDefault();
        const name = document.getElementById('reg-cafe-name').value.trim();
        const id = document.getElementById('reg-cafe-id').value.trim().toLowerCase().replace(/[^a-z0-9_]/g, '');
        const pass = document.getElementById('reg-cafe-pass').value.trim();

        if (!id || id.length < 3) {
            showAuthError('Cafe ID must be at least 3 letters/numbers.');
            return;
        }

        const accounts = getCafeAccounts();
        if (accounts[id]) {
            showAuthError('This Cafe ID already exists! Choose another ID.');
            return;
        }

        accounts[id] = {
            cafeId: id,
            password: pass,
            cafeName: name,
            address: 'Anand, Gujarat',
            phone: ''
        };
        localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
        completeCafeLogin(id);
    };

    window.logoutCafeAccount = function () {
        sessionStorage.removeItem(SESSION_KEY);
        localStorage.removeItem(SESSION_KEY);
        activeCafeId = '';
        renderAuthOverlay();
    };

    // --- 8. Event Listeners & Boot ---
    document.addEventListener('click', function (e) {
        const pill = getOwnerPillElement();
        if (pill && pill.contains(e.target)) {
            e.stopPropagation();
            toggleOwnerDropdown();
            return;
        }
        if (e.target.closest('button')?.textContent.includes('Show Table QR')) {
            setTimeout(injectCafeIdIntoQrModal, 50);
        }
        if (!e.target.closest('#owner-dropdown-menu')) {
            closeOwnerDropdown();
        }
    });

    function bootSystem() {
        const pill = getOwnerPillElement();
        if (pill) pill.style.cursor = 'pointer';

        if (qrTableParam) {
            activeCafeId = qrCafeParam || 'dinepluspos';
            loadTenantPosState(activeCafeId);

            document.querySelectorAll('header button, nav button, .navbar button, .nav-links button').forEach(btn => {
                const txt = btn.textContent.trim();
                if (txt.includes('Owner Dashboard') || txt.includes('Inventory')) {
                    btn.style.setProperty('display', 'none', 'important');
                }
            });

            if (pill) pill.style.setProperty('display', 'none', 'important');

            document.querySelectorAll('button').forEach(btn => {
                if (btn.textContent.includes('Show Table QR')) {
                    btn.style.setProperty('display', 'none', 'important');
                }
            });

            const dropdownBox = document.getElementById('table-dropdown-box');
            const lockedBadge = document.getElementById('locked-table-badge');
            const lockedText = document.getElementById('locked-table-text');

            if (dropdownBox) dropdownBox.style.setProperty('display', 'none', 'important');
            if (lockedText) lockedText.textContent = qrTableParam;
            if (lockedBadge) lockedBadge.style.setProperty('display', 'inline-flex', 'important');

            const selectedSpan = document.getElementById('selected-table-text');
            if (selectedSpan) {
                selectedSpan.innerHTML = `<i class="fa-solid fa-chair"></i> ${qrTableParam}`;
            }
            if (typeof selectedTable !== 'undefined') {
                selectedTable = qrTableParam;
            }
            return;
        }

        if (activeCafeId && getCafeAccounts()[activeCafeId]) {
            loadTenantPosState(activeCafeId);
        } else {
            renderAuthOverlay();
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', bootSystem);
    } else {
        bootSystem();
    }
})();
/* ==========================================================================
   PHASE 12: INVENTORY TABLE PRICE EDITOR, OFFERS & COMBOS MANAGER (CLEAN)
   ========================================================================== */
(function () {
    if (typeof menuItems === 'undefined') return;

    const baseMenuBackup = JSON.parse(JSON.stringify(menuItems));
    let isDecorating = false;

    function getActiveCafeStorageKey() {
        const id = sessionStorage.getItem('dinepulse_active_cafe_id') ||
                   new URLSearchParams(window.location.search).get('cafe') ||
                   'dinepluspos';
        return `dinepulse_pos_data_${id}`;
    }

    // 1. Per-Cafe Menu & Price Persistence
    const prevSavePosData = window.savePosData;
    window.savePosData = function () {
        if (prevSavePosData) prevSavePosData();
        const key = getActiveCafeStorageKey();
        const existing = JSON.parse(localStorage.getItem(key) || '{}');
        existing.savedMenu = menuItems;
        localStorage.setItem(key, JSON.stringify(existing));
    };

    function syncSavedMenuForCurrentCafe() {
        const key = getActiveCafeStorageKey();
        const existing = JSON.parse(localStorage.getItem(key) || 'null');
        if (existing && Array.isArray(existing.savedMenu) && existing.savedMenu.length > 0) {
            menuItems.length = 0;
            existing.savedMenu.forEach(item => menuItems.push(item));
            if (typeof renderMenu === 'function') renderMenu(typeof currentCategory !== 'undefined' ? currentCategory : 'All');
            if (typeof renderInventory === 'function') renderInventory();
        }
    }

    const prevResetDash = window.resetDashboard;
    window.resetDashboard = function () {
        menuItems.length = 0;
        baseMenuBackup.forEach(item => menuItems.push(Object.assign({}, item)));
        if (prevResetDash) prevResetDash();
    };

    // 2. Quick -₹10 / +₹10 Price Adjustment
    window.quickAdjustItemPrice = function (itemId, delta) {
        const item = menuItems.find(m => String(m.id) === String(itemId));
        if (!item) return;
        item.price = Math.max(5, (Number(item.price) || 0) + delta);
        window.savePosData();
        if (typeof renderMenu === 'function') renderMenu(typeof currentCategory !== 'undefined' ? currentCategory : 'All');
        if (typeof renderInventory === 'function') renderInventory();
    };

    // 3. Edit Price / Create Offer & Combo Modal
    function ensureEditorModal() {
        let overlay = document.getElementById('item-editor-overlay');
        if (overlay) return overlay;

        overlay = document.createElement('div');
        overlay.id = 'item-editor-overlay';
        overlay.className = 'item-editor-overlay';
        overlay.onclick = e => { if (e.target === overlay) closeItemEditor(); };
        overlay.innerHTML = `
            <div class="item-editor-card">
                <div class="ie-header">
                    <h3 id="ie-modal-title">Edit Item Price & Offer</h3>
                    <button type="button" class="ie-close" onclick="closeItemEditor()">✕</button>
                </div>
                <form onsubmit="saveItemEditorForm(event)">
                    <input type="hidden" id="ie-item-id">

                    <div class="ie-field">
                        <label>Item / Combo Name</label>
                        <input type="text" id="ie-name" placeholder="e.g. Cold Coffee + Fries Combo" required>
                    </div>

                    <div class="ie-2col">
                        <div class="ie-field">
                            <label>Category</label>
                            <select id="ie-category">
                                <option value="Offers & Combos">Offers & Combos</option>
                                <option value="Coffee & Shakes">Coffee & Shakes</option>
                                <option value="Sandwiches & Fries">Sandwiches & Fries</option>
                                <option value="Pizza">Pizza</option>
                                <option value="Desserts">Desserts</option>
                            </select>
                        </div>
                        <div class="ie-field">
                            <label>Offer / Combo Badge</label>
                            <select id="ie-offer-tag">
                                <option value="">None</option>
                                <option value="COMBO DEAL">COMBO DEAL</option>
                                <option value="NEW OFFER">NEW OFFER</option>
                                <option value="10% OFF">10% OFF</option>
                                <option value="20% OFF">20% OFF</option>
                                <option value="BUY 1 GET 1">BUY 1 GET 1</option>
                                <option value="TODAY'S SPECIAL">TODAY'S SPECIAL</option>
                            </select>
                        </div>
                    </div>

                    <div class="ie-2col">
                        <div class="ie-field">
                            <label>Selling Price (₹)</label>
                            <div class="ie-price-stepper">
                                <button type="button" class="ie-step-btn" onclick="stepEditorPrice(-10)">-10</button>
                                <input type="number" id="ie-price" min="1" required>
                                <button type="button" class="ie-step-btn" onclick="stepEditorPrice(10)">+10</button>
                            </div>
                        </div>
                        <div class="ie-field">
                            <label>Original MRP (Strike-through)</label>
                            <input type="number" id="ie-mrp" placeholder="Optional e.g. 250">
                        </div>
                    </div>

                    <div class="ie-2col">
                        <div class="ie-field">
                            <label>Available Stock</label>
                            <input type="number" id="ie-stock" min="0" value="15" required>
                        </div>
                        <div class="ie-field">
                            <label>Description / Combo Details</label>
                            <input type="text" id="ie-desc" placeholder="e.g. 1 Cold Coffee + 1 Fries">
                        </div>
                    </div>

                    <div class="ie-actions">
                        <button type="button" id="ie-delete-btn" class="ie-del-btn" onclick="deleteMenuItemFromEditor()">
                            <i class="fa-solid fa-trash"></i> Delete
                        </button>
                        <button type="submit" class="ie-save-btn">
                            <i class="fa-solid fa-check"></i> Save Price / Offer
                        </button>
                    </div>
                </form>
            </div>
        `;
        document.body.appendChild(overlay);
        return overlay;
    }

    window.stepEditorPrice = function (delta) {
        const inp = document.getElementById('ie-price');
        if (!inp) return;
        inp.value = Math.max(5, (Number(inp.value) || 0) + delta);
    };

    window.closeItemEditor = function () {
        const overlay = document.getElementById('item-editor-overlay');
        if (overlay) overlay.classList.remove('open');
    };

    window.openItemEditor = function (itemId = null) {
        const overlay = ensureEditorModal();
        const isEdit = itemId !== null;
        const item = isEdit ? menuItems.find(m => String(m.id) === String(itemId)) : null;

        document.getElementById('ie-modal-title').textContent = isEdit
            ? `Edit Price: ${item ? item.name : 'Item'}`
            : 'Create New Offer / Combo';
        document.getElementById('ie-item-id').value = item ? item.id : '';
        document.getElementById('ie-name').value = item ? item.name : '';

        const catSelect = document.getElementById('ie-category');
        if (item && item.category && !Array.from(catSelect.options).some(o => o.value === item.category)) {
            const opt = document.createElement('option');
            opt.value = item.category;
            opt.textContent = item.category;
            catSelect.appendChild(opt);
        }
        catSelect.value = item ? item.category : 'Offers & Combos';

        document.getElementById('ie-offer-tag').value = item ? (item.offerTag || '') : 'COMBO DEAL';
        document.getElementById('ie-price').value = item ? item.price : 199;
        document.getElementById('ie-mrp').value = item && item.originalPrice ? item.originalPrice : '';
        document.getElementById('ie-stock').value = item ? item.stock : 15;
        document.getElementById('ie-desc').value = item ? (item.desc || item.description || '') : '';
        document.getElementById('ie-delete-btn').style.display = isEdit ? 'inline-block' : 'none';

        overlay.classList.add('open');
    };

    window.saveItemEditorForm = function (e) {
        e.preventDefault();
        const idVal = document.getElementById('ie-item-id').value;
        const name = document.getElementById('ie-name').value.trim();
        const category = document.getElementById('ie-category').value;
        const offerTag = document.getElementById('ie-offer-tag').value;
        const price = Number(document.getElementById('ie-price').value) || 0;
        const mrp = Number(document.getElementById('ie-mrp').value) || 0;
        const stock = Number(document.getElementById('ie-stock').value);
        const desc = document.getElementById('ie-desc').value.trim();

        if (idVal) {
            const existing = menuItems.find(m => String(m.id) === String(idVal));
            if (existing) {
                existing.name = name;
                existing.category = category;
                existing.offerTag = offerTag;
                existing.price = price;
                existing.originalPrice = mrp > price ? mrp : 0;
                existing.stock = stock;
                existing.desc = desc;
                existing.description = desc;
            }
        } else {
            const newId = menuItems.reduce((max, m) => Math.max(max, Number(m.id) || 0), 0) + 1;
            menuItems.push({
                id: newId,
                name: name,
                category: category,
                offerTag: offerTag,
                price: price,
                originalPrice: mrp > price ? mrp : 0,
                stock: stock,
                desc: desc || 'Special cafe combo offer',
                description: desc || 'Special cafe combo offer',
                icon: 'fa-solid fa-fire'
            });
        }

        window.savePosData();
        closeItemEditor();
        if (typeof renderMenu === 'function') renderMenu(typeof currentCategory !== 'undefined' ? currentCategory : 'All');
        if (typeof renderInventory === 'function') renderInventory();
    };

    window.deleteMenuItemFromEditor = function () {
        const idVal = document.getElementById('ie-item-id').value;
        if (!idVal) return;
        const idx = menuItems.findIndex(m => String(m.id) === String(idVal));
        if (idx !== -1) {
            menuItems.splice(idx, 1);
            window.savePosData();
            closeItemEditor();
            if (typeof renderMenu === 'function') renderMenu(typeof currentCategory !== 'undefined' ? currentCategory : 'All');
            if (typeof renderInventory === 'function') renderInventory();
        }
    };

    // 4. Inventory Table Enhancement ('- ₹Price +', 'Edit' & '+ New Offer / Combo')
    function decorateInventoryTable() {
        const invView = document.getElementById('inventory-view');
        if (!invView || isDecorating) return;
        isDecorating = true;

        try {
            const table = invView.querySelector('table');
            if (table && !invView.querySelector('.inv-table-toolbar')) {
                const toolbar = document.createElement('div');
                toolbar.className = 'inv-table-toolbar';
                toolbar.innerHTML = `
                    <button type="button" class="add-combo-top-btn" onclick="openItemEditor(null)">
                        <i class="fa-solid fa-fire"></i> + New Offer / Combo
                    </button>
                `;
                table.parentElement.insertBefore(toolbar, table);
            }

            invView.querySelectorAll('tr').forEach(tr => {
                if (tr.querySelector('th')) return;
                const cells = tr.querySelectorAll('td');
                if (cells.length < 3) return;

                const rawName = cells[0].textContent.trim().toLowerCase();
                const matched = menuItems.find(m => m.name.trim().toLowerCase() === rawName);
                if (!matched) return;

                const priceCell = cells[2];
                if (!priceCell.dataset.priceEnhanced) {
                    priceCell.dataset.priceEnhanced = 'true';
                    priceCell.innerHTML = `
                        <div class="inv-tbl-price-ctrl">
                            <button type="button" class="inv-tbl-step" title="-₹10" onclick="quickAdjustItemPrice('${matched.id}', -10)">-</button>
                            <span class="inv-tbl-val" title="Click to edit exact price" onclick="openItemEditor('${matched.id}')">₹${matched.price}</span>
                            <button type="button" class="inv-tbl-step" title="+₹10" onclick="quickAdjustItemPrice('${matched.id}', 10)">+</button>
                        </div>
                    `;
                }

                const actionCell = cells[cells.length - 1];
                if (!actionCell.querySelector('.inv-edit-btn')) {
                    actionCell.style.display = 'flex';
                    actionCell.style.alignItems = 'center';
                    actionCell.style.gap = '8px';

                    const editBtn = document.createElement('button');
                    editBtn.type = 'button';
                    editBtn.className = 'inv-edit-btn';
                    editBtn.innerHTML = `<i class="fa-solid fa-pen"></i> Edit`;
                    editBtn.onclick = (e) => {
                        e.stopPropagation();
                        openItemEditor(matched.id);
                    };
                    actionCell.appendChild(editBtn);
                }
            });
        } finally {
            isDecorating = false;
        }
    }

    // 5. Customer Menu Offer Badges, Strike-through MRP & Offers Tab
    function decorateCustomerMenu() {
        const custView = document.getElementById('customer-view');
        if (!custView || isDecorating) return;
        isDecorating = true;

        try {
            const hasOffers = menuItems.some(m => m.category === 'Offers & Combos' || m.offerTag);
            const allCatBtn = Array.from(custView.querySelectorAll('button')).find(b => b.textContent.trim() === 'All');
            if (hasOffers && allCatBtn && allCatBtn.parentElement && !allCatBtn.parentElement.querySelector('[data-offer-tab]')) {
                const offerTab = document.createElement('button');
                offerTab.type = 'button';
                offerTab.className = allCatBtn.className.replace('active', '').trim();
                offerTab.setAttribute('data-offer-tab', 'true');
                offerTab.innerHTML = `🔥 Offers & Combos`;
                offerTab.onclick = function () {
                    allCatBtn.parentElement.querySelectorAll('button').forEach(b => b.classList.remove('active'));
                    offerTab.classList.add('active');
                    if (typeof renderMenu === 'function') renderMenu('Offers & Combos');
                };
                allCatBtn.insertAdjacentElement('afterend', offerTab);
            }

            custView.querySelectorAll('h3, h4').forEach(titleEl => {
                const card = titleEl.closest('div');
                if (!card || card.dataset.offerDecorated) return;
                const matched = menuItems.find(m => m.name.trim().toLowerCase() === titleEl.textContent.trim().toLowerCase());
                if (!matched) return;

                card.dataset.offerDecorated = 'true';

                if (matched.offerTag) {
                    const badge = document.createElement('div');
                    badge.className = 'menu-offer-badge';
                    badge.innerHTML = `<i class="fa-solid fa-tag"></i> ${matched.offerTag}`;
                    titleEl.parentElement.insertBefore(badge, titleEl);
                }

                if (matched.originalPrice && matched.originalPrice > matched.price) {
                    const walker = document.createTreeWalker(card, NodeFilter.SHOW_TEXT, null, false);
                    let node;
                    while ((node = walker.nextNode())) {
                        if (node.nodeValue.includes(`₹${matched.price}`) && node.parentElement) {
                            const mrpSpan = document.createElement('span');
                            mrpSpan.className = 'menu-mrp-strike';
                            mrpSpan.textContent = `₹${matched.originalPrice}`;
                            node.parentElement.insertBefore(mrpSpan, node.parentElement.firstChild);
                            break;
                        }
                    }
                }
            });
        } finally {
            isDecorating = false;
        }
    }

    // 6. Auto-Sync on Table Render & Item Add
    const invEl = document.getElementById('inventory-view');
    if (invEl) {
        new MutationObserver(() => decorateInventoryTable()).observe(invEl, { childList: true, subtree: true });
    }
    const custEl = document.getElementById('customer-view');
    if (custEl) {
        new MutationObserver(() => decorateCustomerMenu()).observe(custEl, { childList: true, subtree: true });
    }

    document.addEventListener('submit', function (e) {
        if (e.target.closest('#inventory-view')) {
            setTimeout(() => {
                window.savePosData();
                decorateInventoryTable();
                decorateCustomerMenu();
            }, 60);
        }
    });

    setTimeout(() => {
        syncSavedMenuForCurrentCafe();
        decorateInventoryTable();
        decorateCustomerMenu();
    }, 100);
})();
/* ==========================================================================
   PHASE 13: DAY-END SALES REPORT (CLEAN PRINT-READY PDF EXPORT)
   ========================================================================== */
(function () {
    window.downloadDayEndPdfReport = function () {
        const cafeId = sessionStorage.getItem('dinepulse_active_cafe_id') || 'dinepluspos';
        const settings = JSON.parse(localStorage.getItem(`dinepulse_cp_settings_${cafeId}`) || '{}');
        const cafeName = settings.cafeName || 'DinePlus POS';
        const posBrand = settings.posBrand || 'DinePlus POS';
        const address = settings.address || 'Ajarpura, Anand';
        const phone = settings.phone || '';

        const now = new Date();
        const displayDate = now.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
        const displayTime = now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });

        let totalRevenue = 0;
        let cashRevenue = 0;
        let upiRevenue = 0;
        let completedCount = 0;

        const orderRowsHtml = (orders || []).map(o => {
            const amount = Number(o.total) || 0;
            const status = (o.status || 'Pending').trim();
            const payMode = (o.paymentMethod || o.paymentMode || o.payment || 'Cash').trim();

            if (status.toLowerCase() === 'completed' || status.toLowerCase() === 'paid') {
                completedCount++;
                totalRevenue += amount;
                if (payMode.toLowerCase().includes('upi') || payMode.toLowerCase().includes('online')) {
                    upiRevenue += amount;
                } else {
                    cashRevenue += amount;
                }
            }

            let itemsText = '';
            if (Array.isArray(o.items)) {
                itemsText = o.items.map(i => `${i.name} ×${i.qty || i.quantity || 1}`).join(', ');
            } else if (typeof o.items === 'string') {
                itemsText = o.items;
            }

            const badgeColor = status.toLowerCase() === 'completed' ? '#16a34a' : '#ea580c';

            return `
                <tr>
                    <td><strong>#${o.id}</strong></td>
                    <td>${o.time || o.timestamp || '-'}</td>
                    <td>${o.table || 'Table 1'}</td>
                    <td>${itemsText || '-'}</td>
                    <td>${payMode}</td>
                    <td style="color:${badgeColor}; font-weight:700;">${status}</td>
                    <td style="text-align:right; font-weight:700;">₹${amount}</td>
                </tr>
            `;
        }).join('');

        const printWin = window.open('', '_blank', 'width=900,height=700');
        if (!printWin) {
            alert('Pop-up blocked! Browser ma pop-up allow karine fari click kar.');
            return;
        }

        printWin.document.write(`
            <!DOCTYPE html>
            <html>
            <head>
                <title>${cafeName} - Day-End Sales Report (${displayDate})</title>
                <style>
                    * { box-sizing: border-box; margin: 0; padding: 0; font-family: 'Segoe UI', Arial, sans-serif; }
                    body { padding: 28px; color: #0f172a; background: #ffffff; }
                    .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #0f172a; padding-bottom: 16px; margin-bottom: 20px; }
                    .header h1 { font-size: 22px; color: #0f172a; margin-bottom: 4px; }
                    .header p { font-size: 12px; color: #475569; line-height: 1.5; }
                    .report-meta { text-align: right; }
                    .report-tag { display: inline-block; background: #0f172a; color: #fff; font-size: 11px; font-weight: 700; padding: 4px 10px; border-radius: 6px; margin-bottom: 6px; letter-spacing: 0.5px; }
                    .summary-grid { display: grid; grid-template-columns: repeat(5, 1fr); gap: 10px; margin-bottom: 22px; }
                    .sum-box { border: 1px solid #cbd5e1; border-radius: 10px; padding: 12px; background: #f8fafc; }
                    .sum-box span { display: block; font-size: 10px; font-weight: 700; color: #64748b; text-transform: uppercase; margin-bottom: 4px; }
                    .sum-box strong { font-size: 17px; color: #0f172a; }
                    .sum-box.highlight { background: #fff7ed; border-color: #fdba74; }
                    .sum-box.highlight strong { color: #ea580c; }
                    table { width: 100%; border-collapse: collapse; font-size: 12px; }
                    th { background: #0f172a; color: #ffffff; text-align: left; padding: 9px 10px; font-size: 11px; text-transform: uppercase; }
                    td { padding: 9px 10px; border-bottom: 1px solid #e2e8f0; vertical-align: top; }
                    tr:nth-child(even) td { background: #f8fafc; }
                    .empty-msg { text-align: center; padding: 24px; color: #64748b; }
                    .footer { margin-top: 28px; padding-top: 12px; border-top: 1px dashed #cbd5e1; display: flex; justify-content: space-between; font-size: 11px; color: #64748b; }
                    @media print {
                        body { padding: 12px; }
                        @page { size: A4; margin: 12mm; }
                    }
                </style>
            </head>
            <body>
                <div class="header">
                    <div>
                        <h1>${cafeName}</h1>
                        <p>${address}${phone ? ` • Ph: ${phone}` : ''}<br>Outlet ID: <strong>${cafeId}</strong></p>
                    </div>
                    <div class="report-meta">
                        <div class="report-tag">DAY-END SALES REPORT</div>
                        <p>Date: <strong>${displayDate}</strong><br>Generated: ${displayTime}</p>
                    </div>
                </div>

                <div class="summary-grid">
                    <div class="sum-box"><span>Total Orders</span><strong>${(orders || []).length}</strong></div>
                    <div class="sum-box"><span>Completed</span><strong>${completedCount}</strong></div>
                    <div class="sum-box"><span>Cash Total</span><strong>₹${cashRevenue}</strong></div>
                    <div class="sum-box"><span>UPI Total</span><strong>₹${upiRevenue}</strong></div>
                    <div class="sum-box highlight"><span>Net Revenue</span><strong>₹${totalRevenue}</strong></div>
                </div>

                <table>
                    <thead>
                        <tr>
                            <th>Order</th>
                            <th>Time</th>
                            <th>Table</th>
                            <th>Items Ordered</th>
                            <th>Payment</th>
                            <th>Status</th>
                            <th style="text-align:right;">Amount</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${orderRowsHtml || '<tr><td colspan="7" class="empty-msg">No orders recorded today.</td></tr>'}
                    </tbody>
                </table>

                <div class="footer">
                    <span>Authorized Outlet Summary • ${cafeName}</span>
                    <span>Powered by <strong>${posBrand}</strong></span>
                </div>

                <script>
                    window.onload = function () {
                        setTimeout(function () { window.print(); }, 250);
                    };
                <\/script>
            </body>
            </html>
        `);
        printWin.document.close();
    };

    // 1. Owner Dashboard filter bar baju ma 'Day-End PDF' button mukho
    function injectDashboardPdfBtn() {
        const filterBtn = document.querySelector('.dash-filter-btn');
        if (!filterBtn || !filterBtn.parentElement || filterBtn.parentElement.querySelector('#dash-pdf-btn')) return;

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.id = 'dash-pdf-btn';
        btn.className = 'dash-filter-btn';
        btn.style.cssText = 'margin-left:auto; background:#0f172a; color:#ffffff; border-color:#0f172a;';
        btn.innerHTML = `<i class="fa-solid fa-file-pdf"></i> Day-End PDF`;
        btn.onclick = () => window.downloadDayEndPdfReport();
        filterBtn.parentElement.appendChild(btn);
    }

    // 2. Top-Right Control Panel Dropdown ma pan PDF option mukho
    new MutationObserver(() => {
        injectDashboardPdfBtn();
        const menu = document.getElementById('owner-dropdown-menu');
        if (menu && !menu.querySelector('#dd-pdf-btn')) {
            const logoutBtn = Array.from(menu.querySelectorAll('button')).find(b => b.textContent.includes('Logout'));
            if (logoutBtn) {
                const pdfDdBtn = document.createElement('button');
                pdfDdBtn.type = 'button';
                pdfDdBtn.id = 'dd-pdf-btn';
                pdfDdBtn.className = 'owner-dd-item';
                pdfDdBtn.innerHTML = `<span><i class="fa-solid fa-file-pdf" style="color:#dc2626;"></i> Save Day-End Report (PDF)</span>`;
                pdfDdBtn.onclick = () => {
                    if (typeof closeOwnerDropdown === 'function') closeOwnerDropdown();
                    window.downloadDayEndPdfReport();
                };
                menu.insertBefore(pdfDdBtn, logoutBtn);
            }
        }
    }).observe(document.body, { childList: true, subtree: true });

    setTimeout(injectDashboardPdfBtn, 150);
})();

/* ==========================================================================
   PHASE 14: FIREBASE REALTIME CLOUD SYNC (PHONE-TO-LAPTOP LIVE)
   ========================================================================== */
(function () {
    if (typeof firebase === 'undefined') return;

    const firebaseConfig = {
        apiKey: "AIzaSyADwFAKCstErSGgcZTKr3kueHXwXF1gsZM",
        authDomain: "dineplus-pos.firebaseapp.com",
        databaseURL: "https://dineplus-pos-default-rtdb.asia-southeast1.firebasedatabase.app",
        projectId: "dineplus-pos",
        storageBucket: "dineplus-pos.firebasestorage.app",
        messagingSenderId: "787235398584",
        appId: "1:787235398584:web:8982fb66979aa210be654d"
    };

    if (!firebase.apps.length) {
        firebase.initializeApp(firebaseConfig);
    }

    const db = firebase.database();
    let activeListenerRef = null;
    let isApplyingRemote = false;
    let initialLoadDone = false;

    function getCurrentCafeId() {
        const params = new URLSearchParams(window.location.search);
        return params.get('cafe') || sessionStorage.getItem('dinepulse_active_cafe_id') || '';
    }

    function playCloudBell() {
        try {
            const ctx = new (window.AudioContext || window.webkitAudioContext)();
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(880, ctx.currentTime);
            osc.frequency.setValueAtTime(1174.66, ctx.currentTime + 0.12);
            gain.gain.setValueAtTime(0.18, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start();
            osc.stop(ctx.currentTime + 0.45);
        } catch (e) {}
    }

    function showLiveOrderToast(order) {
        let toast = document.getElementById('live-cloud-toast');
        if (!toast) {
            toast = document.createElement('div');
            toast.id = 'live-cloud-toast';
            toast.style.cssText = 'position:fixed; top:76px; right:16px; background:#0f172a; color:#fff; padding:12px 16px; border-radius:12px; font-size:0.84rem; font-weight:700; z-index:9999; box-shadow:0 12px 28px rgba(15,23,42,0.35); border-left:4px solid #22c55e; display:flex; align-items:center; gap:10px; transition:0.25s;';
            document.body.appendChild(toast);
        }
        toast.innerHTML = `<i class="fa-solid fa-bell" style="color:#f59e0b;"></i> <span>New Order #${order.id} • ${order.table || 'Table 1'} (₹${order.total})</span>`;
        toast.style.opacity = '1';
        clearTimeout(toast._timer);
        toast._timer = setTimeout(() => { toast.style.opacity = '0'; }, 4000);
    }

    // 1. Push local POS state (Orders, Menu, Prices, Settings) to Firebase
    function pushTenantStateToCloud(cafeId) {
        if (!cafeId || isApplyingRemote) return;

        const settings = JSON.parse(localStorage.getItem(`dinepulse_cp_settings_${cafeId}`) || 'null');
        const payload = {
            orders: Array.isArray(orders) ? orders : [],
            orderCounter: typeof orderCounter !== 'undefined' ? orderCounter : 1,
            menuItems: Array.isArray(menuItems) ? menuItems : [],
            settings: settings,
            updatedAt: Date.now()
        };

        db.ref(`tenants/${cafeId}`).update(payload).catch(err => console.warn('Cloud sync error:', err));
    }

    // 2. Listen to Realtime Updates from Firebase for Active Cafe
    function attachTenantCloudListener(cafeId) {
        if (!cafeId) return;
        if (activeListenerRef) activeListenerRef.off();

        initialLoadDone = false;
        activeListenerRef = db.ref(`tenants/${cafeId}`);

        activeListenerRef.on('value', snapshot => {
            const data = snapshot.val();
            if (!data) {
                initialLoadDone = true;
                pushTenantStateToCloud(cafeId);
                return;
            }

            isApplyingRemote = true;
            try {
                // Sync Orders & Trigger Live Bell if a new order arrived from phone!
                const remoteOrders = Array.isArray(data.orders) ? data.orders : [];
                const prevMaxId = orders.reduce((m, o) => Math.max(m, Number(o.id) || 0), 0);
                const newMaxId = remoteOrders.reduce((m, o) => Math.max(m, Number(o.id) || 0), 0);

                orders.length = 0;
                remoteOrders.forEach(o => orders.push(o));
                if (typeof orderCounter !== 'undefined') {
                    orderCounter = data.orderCounter || (newMaxId + 1);
                }

                // Sync Menu, Prices, Stock & Offers
                if (Array.isArray(data.menuItems) && data.menuItems.length > 0) {
                    menuItems.length = 0;
                    data.menuItems.forEach(item => menuItems.push(item));
                }

                // Sync Branding & Store Settings
                if (data.settings) {
                    localStorage.setItem(`dinepulse_cp_settings_${cafeId}`, JSON.stringify(data.settings));
                }

                // Cache locally & re-render all views
                localStorage.setItem(`dinepulse_pos_data_${cafeId}`, JSON.stringify({
                    orders: orders,
                    orderCounter: orderCounter,
                    savedMenu: menuItems,
                    stockMap: menuItems.reduce((acc, i) => { acc[i.id] = i.stock; return acc; }, {})
                }));

                if (typeof renderMenu === 'function') renderMenu(typeof currentCategory !== 'undefined' ? currentCategory : 'All');
                if (typeof renderInventory === 'function') renderInventory();
                if (typeof renderOwnerDashboard === 'function') renderOwnerDashboard('All');

                if (initialLoadDone && newMaxId > prevMaxId) {
                    const newest = remoteOrders.find(o => Number(o.id) === newMaxId);
                    playCloudBell();
                    if (newest && !new URLSearchParams(window.location.search).get('table')) {
                        showLiveOrderToast(newest);
                    }
                }
                initialLoadDone = true;
            } finally {
                isApplyingRemote = false;
            }
        });
    }

    // 3. Sync Multi-Cafe Accounts across devices
    db.ref('cafeAccounts').on('value', snapshot => {
        const cloudAccounts = snapshot.val();
        if (!cloudAccounts) return;
        const localAccounts = JSON.parse(localStorage.getItem('dinepulse_cafe_accounts_v1') || '{}');
        localStorage.setItem('dinepulse_cafe_accounts_v1', JSON.stringify(Object.assign({}, localAccounts, cloudAccounts)));
    });

    // 4. Hook Save, Control Panel, Login & Reset Functions
    const prevSavePos = window.savePosData;
    window.savePosData = function () {
        if (prevSavePos) prevSavePos();
        const id = getCurrentCafeId();
        if (id) pushTenantStateToCloud(id);
    };

    const prevSaveCp = window.saveDropdownControlPanel;
    window.saveDropdownControlPanel = function () {
        if (prevSaveCp) prevSaveCp();
        const id = getCurrentCafeId();
        if (id) pushTenantStateToCloud(id);
    };

    const prevReset = window.resetDashboard;
    window.resetDashboard = function () {
        if (prevReset) prevReset();
        const id = getCurrentCafeId();
        if (id) {
            db.ref(`tenants/${id}`).remove().then(() => pushTenantStateToCloud(id));
        }
    };

    const prevReg = window.handleCafeRegister;
    window.handleCafeRegister = function (e) {
        if (prevReg) prevReg(e);
        const accounts = JSON.parse(localStorage.getItem('dinepulse_cafe_accounts_v1') || '{}');
        db.ref('cafeAccounts').update(accounts);
        const id = getCurrentCafeId();
        if (id) attachTenantCloudListener(id);
    };

    const prevLogin = window.handleCafeLogin;
    window.handleCafeLogin = function (e) {
        if (prevLogin) prevLogin(e);
        const id = getCurrentCafeId();
        if (id) attachTenantCloudListener(id);
    };

    // Boot listener if already logged in or in QR Customer mode
    const bootId = getCurrentCafeId();
    if (bootId) {
        attachTenantCloudListener(bootId);
    }
})();

/* ==========================================================================
   PHASE 15 (UPDATED): LATE-NIGHT CUTOFF RESET + MONTHLY & ITEM-WISE ANALYTICS
   ========================================================================== */
(function () {
    function getActiveCafeId() {
        const params = new URLSearchParams(window.location.search);
        return params.get('cafe') || sessionStorage.getItem('dinepulse_active_cafe_id') || '';
    }

    function getConfiguredCutoffHour(cafeId) {
        if (!cafeId) return 0;
        try {
            const s = JSON.parse(localStorage.getItem(`dinepulse_cp_settings_${cafeId}`) || '{}') || {};
            const h = Number(s.resetHour);
            return (Number.isFinite(h) && h >= 0 && h <= 6) ? h : 0;
        } catch (e) {
            return 0;
        }
    }

    // Shifts clock back by cutoffHour so late-night orders (e.g. 1:30 AM with 3 AM cutoff) stay in same business day
    function getLocalDateStr(offsetDays = 0, cafeId = '') {
        const id = cafeId || getActiveCafeId();
        const cutoffHour = getConfiguredCutoffHour(id);
        const d = new Date();
        d.setHours(d.getHours() - cutoffHour);
        d.setDate(d.getDate() + offsetDays);
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${y}-${m}-${day}`;
    }

    function getArchiveKey(cafeId) {
        return `dinepulse_sales_archive_${cafeId}`;
    }

    function getBizDateKey(cafeId) {
        return `dinepulse_biz_date_${cafeId}`;
    }

    function loadArchive(cafeId) {
        try {
            return JSON.parse(localStorage.getItem(getArchiveKey(cafeId)) || '[]');
        } catch (e) {
            return [];
        }
    }

    function saveArchive(cafeId, list) {
        localStorage.setItem(getArchiveKey(cafeId), JSON.stringify(list));
    }

    function normalizeOrderItems(items) {
        if (Array.isArray(items)) {
            return items.map(i => ({
                name: i.name || 'Item',
                qty: Number(i.qty || i.quantity || 1),
                price: Number(i.price || 0)
            }));
        }
        return [];
    }

    function archiveOrdersForDate(cafeId, dateStr, orderList) {
        if (!cafeId || !dateStr || !Array.isArray(orderList)) return loadArchive(cafeId);
        const monthStr = dateStr.slice(0, 7);
        const current = loadArchive(cafeId).filter(entry => entry.date !== dateStr);

        orderList.forEach(o => {
            current.push({
                uid: `${dateStr}_${o.id}`,
                date: dateStr,
                month: monthStr,
                orderId: o.id,
                time: o.time || o.timestamp || '',
                table: o.table || 'Table 1',
                items: normalizeOrderItems(o.items),
                total: Number(o.total) || 0,
                paymentMode: (o.paymentMethod || o.paymentMode || o.payment || 'Cash').trim(),
                status: (o.status || 'Pending').trim()
            });
        });

        saveArchive(cafeId, current);
        return current;
    }

    function syncCloudArchiveAndDate(cafeId, bizDate, archiveList, resetOrdersFlag) {
        if (!cafeId || typeof firebase === 'undefined' || !firebase.apps.length) return;
        const payload = {
            businessDate: bizDate,
            salesArchive: archiveList
        };
        if (resetOrdersFlag) {
            payload.orders = [];
            payload.orderCounter = 1;
        }
        firebase.database().ref(`tenants/${cafeId}`).update(payload).catch(() => {});
    }

    function showResetBanner(prevDate) {
        let toast = document.getElementById('daily-reset-toast');
        if (!toast) {
            toast = document.createElement('div');
            toast.id = 'daily-reset-toast';
            toast.style.cssText = 'position:fixed; bottom:20px; right:20px; background:#0f172a; color:#fff; padding:12px 18px; border-radius:12px; font-size:0.84rem; font-weight:700; z-index:9999; box-shadow:0 12px 28px rgba(15,23,42,0.35); border-left:4px solid #38bdf8;';
            document.body.appendChild(toast);
        }
        toast.innerHTML = `<i class="fa-solid fa-rotate" style="color:#38bdf8; margin-right:6px;"></i> New Business Day Started! ${prevDate} sales saved to Monthly Report & counter reset to ₹0.`;
        toast.style.opacity = '1';
        clearTimeout(toast._t);
        toast._t = setTimeout(() => { toast.style.opacity = '0'; }, 5500);
    }

    let rolloverLock = false;
    function checkAndPerformDailyRollover(cafeId, cloudData) {
        if (!cafeId || rolloverLock) return;
        rolloverLock = true;
        try {
            // Sync cutoff resetHour if saved in cloud settings
            if (cloudData && cloudData.settings && cloudData.settings.resetHour !== undefined) {
                try {
                    const localSet = JSON.parse(localStorage.getItem(`dinepulse_cp_settings_${cafeId}`) || '{}') || {};
                    if (localSet.resetHour !== cloudData.settings.resetHour) {
                        localSet.resetHour = cloudData.settings.resetHour;
                        localStorage.setItem(`dinepulse_cp_settings_${cafeId}`, JSON.stringify(localSet));
                    }
                } catch (e) {}
            }

            const todayStr = getLocalDateStr(0, cafeId);
            const yesterdayStr = getLocalDateStr(-1, cafeId);

            if (cloudData && Array.isArray(cloudData.salesArchive)) {
                const localArc = loadArchive(cafeId);
                const map = new Map();
                localArc.forEach(x => map.set(x.uid, x));
                cloudData.salesArchive.forEach(x => map.set(x.uid, x));
                saveArchive(cafeId, Array.from(map.values()));
            }

            const storedDate = (cloudData && cloudData.businessDate) || localStorage.getItem(getBizDateKey(cafeId)) || '';

            if (storedDate && storedDate !== todayStr) {
                const updatedArchive = archiveOrdersForDate(cafeId, storedDate, orders || []);
                orders.length = 0;
                if (typeof orderCounter !== 'undefined') orderCounter = 1;

                localStorage.setItem(getBizDateKey(cafeId), todayStr);
                localStorage.setItem(`dinepulse_pos_data_${cafeId}`, JSON.stringify({
                    orders: [],
                    orderCounter: 1,
                    savedMenu: menuItems,
                    stockMap: (menuItems || []).reduce((acc, i) => { acc[i.id] = i.stock; return acc; }, {})
                }));

                syncCloudArchiveAndDate(cafeId, todayStr, updatedArchive, true);
                if (typeof renderOwnerDashboard === 'function') renderOwnerDashboard('All');
                showResetBanner(storedDate);
            } else if (!storedDate) {
                let updatedArchive = loadArchive(cafeId);
                let didReset = false;
                if (Array.isArray(orders) && orders.length > 0) {
                    updatedArchive = archiveOrdersForDate(cafeId, yesterdayStr, orders);
                    orders.length = 0;
                    if (typeof orderCounter !== 'undefined') orderCounter = 1;
                    didReset = true;
                    localStorage.setItem(`dinepulse_pos_data_${cafeId}`, JSON.stringify({
                        orders: [],
                        orderCounter: 1,
                        savedMenu: menuItems,
                        stockMap: (menuItems || []).reduce((acc, i) => { acc[i.id] = i.stock; return acc; }, {})
                    }));
                    if (typeof renderOwnerDashboard === 'function') renderOwnerDashboard('All');
                    showResetBanner(yesterdayStr);
                } else {
                    updatedArchive = archiveOrdersForDate(cafeId, todayStr, []);
                }
                localStorage.setItem(getBizDateKey(cafeId), todayStr);
                syncCloudArchiveAndDate(cafeId, todayStr, updatedArchive, didReset);
            } else {
                const updatedArchive = archiveOrdersForDate(cafeId, todayStr, orders || []);
                localStorage.setItem(getBizDateKey(cafeId), todayStr);
                syncCloudArchiveAndDate(cafeId, todayStr, updatedArchive, false);
            }
        } finally {
            rolloverLock = false;
        }
    }

    // Control Panel Dropdown ma Late-Night Cutoff Time selector
    function injectResetCutoffSetting() {
        const menu = document.getElementById('owner-dropdown-menu');
        if (!menu || menu.querySelector('#cp-reset-cutoff-box')) return;

        const saveBtn = Array.from(menu.querySelectorAll('button')).find(b =>
            (b.getAttribute('onclick') || '').includes('saveDropdownControlPanel') ||
            b.textContent.toLowerCase().includes('save')
        );
        if (!saveBtn) return;

        const cafeId = getActiveCafeId() || 'dinepluspos';
        const curHour = getConfiguredCutoffHour(cafeId);

        const box = document.createElement('div');
        box.id = 'cp-reset-cutoff-box';
        box.style.cssText = 'padding:8px 12px; border-top:1px solid #e2e8f0; background:#fff7ed; margin:6px 0; border-radius:8px;';
        box.innerHTML = `
            <label style="display:block; font-size:11px; font-weight:800; color:#9a3412; margin-bottom:4px;">
                🌙 Daily Shift Reset Time (Late-Night Mode)
            </label>
            <select id="cp-reset-hour-select" style="width:100%; padding:6px 8px; border:1px solid #fdba74; border-radius:6px; font-size:12px; font-weight:700; color:#0f172a; background:#fff; cursor:pointer;">
                <option value="0" ${curHour === 0 ? 'selected' : ''}>12:00 AM (Standard Midnight)</option>
                <option value="1" ${curHour === 1 ? 'selected' : ''}>01:00 AM (Open till 1 AM)</option>
                <option value="2" ${curHour === 2 ? 'selected' : ''}>02:00 AM (Open till 2 AM)</option>
                <option value="3" ${curHour === 3 ? 'selected' : ''}>03:00 AM (Open till 3 AM)</option>
                <option value="4" ${curHour === 4 ? 'selected' : ''}>04:00 AM (Open till 4 AM)</option>
                <option value="5" ${curHour === 5 ? 'selected' : ''}>05:00 AM (Late Night / 24x7)</option>
            </select>
            <div style="font-size:10px; color:#7c2d12; margin-top:3px;">Sales before this hour stay in the same day's report.</div>
        `;
        saveBtn.parentElement.insertBefore(box, saveBtn);
    }

    if (!window._dpResetHooked15) {
        window._dpResetHooked15 = true;
        const prevSaveCp15 = window.saveDropdownControlPanel;
        window.saveDropdownControlPanel = function () {
            if (prevSaveCp15) prevSaveCp15();
            const cafeId = getActiveCafeId();
            const sel = document.getElementById('cp-reset-hour-select');
            if (cafeId && sel) {
                let settings = {};
                try {
                    settings = JSON.parse(localStorage.getItem(`dinepulse_cp_settings_${cafeId}`) || '{}') || {};
                } catch (e) {}
                settings.resetHour = Number(sel.value) || 0;
                localStorage.setItem(`dinepulse_cp_settings_${cafeId}`, JSON.stringify(settings));

                // Align current active businessDate safely when changing cutoff time
                const newBizDate = getLocalDateStr(0, cafeId);
                if (Array.isArray(orders) && orders.length > 0) {
                    localStorage.setItem(getBizDateKey(cafeId), newBizDate);
                }
                if (typeof firebase !== 'undefined' && firebase.apps.length) {
                    const upd = { settings };
                    if (Array.isArray(orders) && orders.length > 0) upd.businessDate = newBizDate;
                    firebase.database().ref(`tenants/${cafeId}`).update(upd).catch(() => {});
                }
            }
        };
    }

    const prevSavePos15 = window.savePosData;
    window.savePosData = function () {
        if (prevSavePos15) prevSavePos15();
        const id = getActiveCafeId();
        if (id) {
            const todayStr = getLocalDateStr(0, id);
            localStorage.setItem(getBizDateKey(id), todayStr);
            const updatedArchive = archiveOrdersForDate(id, todayStr, orders || []);
            syncCloudArchiveAndDate(id, todayStr, updatedArchive, false);
        }
    };

    function bindCloudRolloverWatcher(cafeId) {
        if (!cafeId || typeof firebase === 'undefined' || !firebase.apps.length) return;
        firebase.database().ref(`tenants/${cafeId}`).on('value', snap => {
            const val = snap.val() || {};
            setTimeout(() => checkAndPerformDailyRollover(cafeId, val), 250);
        });
    }

    const prevLogin15 = window.handleCafeLogin;
    window.handleCafeLogin = function (e) {
        if (prevLogin15) prevLogin15(e);
        const id = getActiveCafeId();
        if (id) {
            checkAndPerformDailyRollover(id, null);
            bindCloudRolloverWatcher(id);
        }
    };

    setInterval(() => {
        const id = getActiveCafeId();
        if (id) checkAndPerformDailyRollover(id, null);
    }, 30000);

    const initCafe = getActiveCafeId();
    if (initCafe) {
        setTimeout(() => {
            checkAndPerformDailyRollover(initCafe, null);
            bindCloudRolloverWatcher(initCafe);
        }, 400);
    }

    /* ----------------------------------------------------------------------
       MONTHLY & ITEM-WISE SALES ANALYTICS MODAL
       ---------------------------------------------------------------------- */
    window.openMonthlyAnalyticsModal = function () {
        const cafeId = getActiveCafeId() || 'dinepluspos';
        const todayStr = getLocalDateStr(0, cafeId);
        const currentMonth = todayStr.slice(0, 7);

        const archive = archiveOrdersForDate(cafeId, todayStr, orders || []);

        const monthSet = new Set([currentMonth]);
        archive.forEach(r => { if (r.month) monthSet.add(r.month); });
        const months = Array.from(monthSet).sort().reverse();

        let modal = document.getElementById('monthly-analytics-modal');
        if (!modal) {
            modal = document.createElement('div');
            modal.id = 'monthly-analytics-modal';
            modal.style.cssText = 'position:fixed; inset:0; background:rgba(15,23,42,0.68); z-index:9998; display:flex; align-items:center; justify-content:center; padding:14px; backdrop-filter:blur(3px);';
            document.body.appendChild(modal);
        }

        function formatMonthLabel(ym) {
            const [y, m] = ym.split('-');
            const dt = new Date(Number(y), Number(m) - 1, 1);
            return dt.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
        }

        function renderMonthContent(selectedMonth) {
            const monthRecords = archive.filter(r => r.month === selectedMonth);

            let totalSales = 0;
            let cashSales = 0;
            let upiSales = 0;
            let completedOrders = 0;
            let allOrdersCount = monthRecords.length;

            const itemStats = {};
            (menuItems || []).forEach(m => {
                itemStats[m.name] = {
                    name: m.name,
                    category: m.category || 'Menu',
                    qty: 0,
                    revenue: 0
                };
            });

            const dailyMap = {};

            monthRecords.forEach(r => {
                const isPaid = r.status.toLowerCase() === 'completed' || r.status.toLowerCase() === 'paid';
                const amt = Number(r.total) || 0;

                if (!dailyMap[r.date]) dailyMap[r.date] = { date: r.date, orders: 0, revenue: 0 };
                dailyMap[r.date].orders += 1;

                if (isPaid) {
                    completedOrders++;
                    totalSales += amt;
                    dailyMap[r.date].revenue += amt;
                    if (r.paymentMode.toLowerCase().includes('upi') || r.paymentMode.toLowerCase().includes('online')) {
                        upiSales += amt;
                    } else {
                        cashSales += amt;
                    }
                }

                if (r.status.toLowerCase() !== 'cancelled') {
                    (r.items || []).forEach(it => {
                        const key = it.name || 'Item';
                        if (!itemStats[key]) {
                            itemStats[key] = { name: key, category: 'Menu', qty: 0, revenue: 0 };
                        }
                        const q = Number(it.qty) || 1;
                        itemStats[key].qty += q;
                        itemStats[key].revenue += q * (Number(it.price) || 0);
                    });
                }
            });

            const sortedItems = Object.values(itemStats).sort((a, b) => b.qty - a.qty || b.revenue - a.revenue);
            const maxQty = sortedItems.length > 0 ? Math.max(sortedItems[0].qty, 1) : 1;

            const topItem = sortedItems.find(i => i.qty > 0);
            const lowItem = [...sortedItems].reverse()[0];

            const itemRowsHtml = sortedItems.map((it, idx) => {
                const pct = Math.round((it.qty / maxQty) * 100);
                let tagBg = '#f1f5f9', tagColor = '#475569', tagText = 'Normal';
                if (it.qty === 0) {
                    tagBg = '#fef2f2'; tagColor = '#dc2626'; tagText = 'No Sales';
                } else if (idx === 0) {
                    tagBg = '#dcfce7'; tagColor = '#15803d'; tagText = '🔥 Top Seller';
                } else if (it.qty <= 2) {
                    tagBg = '#fff7ed'; tagColor = '#ea580c'; tagText = 'Low Demand';
                }

                return `
                    <tr>
                        <td style="padding:10px 8px; border-bottom:1px solid #e2e8f0; font-weight:700; color:#0f172a;">
                            ${it.name}
                            <div style="font-size:11px; font-weight:500; color:#64748b;">${it.category}</div>
                        </td>
                        <td style="padding:10px 8px; border-bottom:1px solid #e2e8f0; width:34%;">
                            <div style="display:flex; align-items:center; gap:8px;">
                                <div style="flex:1; height:7px; background:#e2e8f0; border-radius:99px; overflow:hidden;">
                                    <div style="width:${pct}%; height:100%; background:${it.qty === 0 ? '#ef4444' : '#f97316'};"></div>
                                </div>
                                <span style="font-weight:700; font-size:12px; min-width:36px;">${it.qty} sold</span>
                            </div>
                        </td>
                        <td style="padding:10px 8px; border-bottom:1px solid #e2e8f0; text-align:right; font-weight:700;">₹${it.revenue}</td>
                        <td style="padding:10px 8px; border-bottom:1px solid #e2e8f0; text-align:right;">
                            <span style="background:${tagBg}; color:${tagColor}; padding:3px 8px; border-radius:99px; font-size:11px; font-weight:700;">${tagText}</span>
                        </td>
                    </tr>
                `;
            }).join('');

            const dailyList = Object.values(dailyMap).sort((a, b) => b.date.localeCompare(a.date));
            const dailyHtml = dailyList.length
                ? dailyList.map(d => `<span style="display:inline-flex; align-items:center; gap:6px; background:#f8fafc; border:1px solid #e2e8f0; padding:5px 10px; border-radius:8px; font-size:12px;"><strong>${d.date.slice(8)}/${d.date.slice(5, 7)}:</strong> ₹${d.revenue} (${d.orders} ord)</span>`).join(' ')
                : '<span style="font-size:12px; color:#64748b;">No daily records for this month yet.</span>';

            modal.innerHTML = `
                <div style="background:#ffffff; width:100%; max-width:860px; max-height:90vh; border-radius:18px; overflow:hidden; display:flex; flex-direction:column; box-shadow:0 24px 60px rgba(15,23,42,0.35);">
                    <div style="padding:16px 20px; background:#0f172a; color:#fff; display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap;">
                        <div>
                            <h3 style="margin:0; font-size:1.1rem;">📊 Monthly & Item-Wise Sales Analytics</h3>
                            <p style="margin:2px 0 0; font-size:0.78rem; color:#94a3b8;">Track monthly revenue, bestsellers & slow-moving menu items</p>
                        </div>
                        <div style="display:flex; align-items:center; gap:10px;">
                            <select id="analytics-month-select" style="padding:7px 12px; border-radius:8px; border:1px solid #334155; background:#1e293b; color:#fff; font-weight:700; font-size:0.85rem; cursor:pointer;">
                                ${months.map(m => `<option value="${m}" ${m === selectedMonth ? 'selected' : ''}>${formatMonthLabel(m)}</option>`).join('')}
                            </select>
                            <button id="close-analytics-modal" style="background:#334155; color:#fff; border:none; width:34px; height:34px; border-radius:8px; font-size:1.1rem; cursor:pointer;">✕</button>
                        </div>
                    </div>

                    <div style="padding:18px 20px; overflow-y:auto; display:flex; flex-direction:column; gap:16px;">
                        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(160px, 1fr)); gap:10px;">
                            <div style="background:#fff7ed; border:1px solid #fed7aa; padding:12px; border-radius:12px;">
                                <div style="font-size:11px; font-weight:700; color:#9a3412; text-transform:uppercase;">Monthly Revenue</div>
                                <div style="font-size:1.35rem; font-weight:800; color:#ea580c; margin-top:4px;">₹${totalSales}</div>
                                <div style="font-size:11px; color:#7c2d12; margin-top:2px;">Cash: ₹${cashSales} • UPI: ₹${upiSales}</div>
                            </div>
                            <div style="background:#f8fafc; border:1px solid #e2e8f0; padding:12px; border-radius:12px;">
                                <div style="font-size:11px; font-weight:700; color:#64748b; text-transform:uppercase;">Completed Orders</div>
                                <div style="font-size:1.35rem; font-weight:800; color:#0f172a; margin-top:4px;">${completedOrders} <span style="font-size:12px; font-weight:600; color:#64748b;">/ ${allOrdersCount} total</span></div>
                                <div style="font-size:11px; color:#64748b; margin-top:2px;">Avg Bill: ₹${completedOrders ? Math.round(totalSales / completedOrders) : 0}</div>
                            </div>
                            <div style="background:#f0fdf4; border:1px solid #bbf7d0; padding:12px; border-radius:12px;">
                                <div style="font-size:11px; font-weight:700; color:#166534; text-transform:uppercase;">🔥 Highest Selling</div>
                                <div style="font-size:0.98rem; font-weight:800; color:#15803d; margin-top:4px;">${topItem ? topItem.name : 'No sales yet'}</div>
                                <div style="font-size:11px; color:#166534; margin-top:2px;">${topItem ? `${topItem.qty} units (₹${topItem.revenue})` : '-'}</div>
                            </div>
                            <div style="background:#fef2f2; border:1px solid #fecaca; padding:12px; border-radius:12px;">
                                <div style="font-size:11px; font-weight:700; color:#991b1b; text-transform:uppercase;">📉 Lowest / Zero Selling</div>
                                <div style="font-size:0.98rem; font-weight:800; color:#dc2626; margin-top:4px;">${lowItem ? lowItem.name : '-'}</div>
                                <div style="font-size:11px; color:#991b1b; margin-top:2px;">${lowItem ? `${lowItem.qty} units sold` : '-'}</div>
                            </div>
                        </div>

                        <div>
                            <div style="font-size:12px; font-weight:700; color:#475569; margin-bottom:6px;">DATE-WISE SUMMARY (${formatMonthLabel(selectedMonth)})</div>
                            <div style="display:flex; flex-wrap:wrap; gap:6px;">${dailyHtml}</div>
                        </div>

                        <div>
                            <div style="font-size:12px; font-weight:700; color:#475569; margin-bottom:6px;">ITEM-WISE DEMAND RANKING (HIGH TO LOW)</div>
                            <div style="border:1px solid #e2e8f0; border-radius:12px; overflow:hidden;">
                                <table style="width:100%; border-collapse:collapse; font-size:13px;">
                                    <thead>
                                        <tr style="background:#f8fafc; text-align:left; font-size:11px; color:#64748b; text-transform:uppercase;">
                                            <th style="padding:10px 8px; border-bottom:1px solid #e2e8f0;">Item Name</th>
                                            <th style="padding:10px 8px; border-bottom:1px solid #e2e8f0;">Units Sold</th>
                                            <th style="padding:10px 8px; border-bottom:1px solid #e2e8f0; text-align:right;">Revenue</th>
                                            <th style="padding:10px 8px; border-bottom:1px solid #e2e8f0; text-align:right;">Demand</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        ${itemRowsHtml || '<tr><td colspan="4" style="padding:18px; text-align:center; color:#64748b;">No menu items found.</td></tr>'}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
            `;

            modal.querySelector('#close-analytics-modal').onclick = () => modal.remove();
            modal.onclick = e => { if (e.target === modal) modal.remove(); };
            modal.querySelector('#analytics-month-select').onchange = e => renderMonthContent(e.target.value);
        }

        renderMonthContent(currentMonth);
    };

    function injectMonthlyButtons() {
        const pdfBtn = document.getElementById('dash-pdf-btn');
        if (pdfBtn && pdfBtn.parentElement && !pdfBtn.parentElement.querySelector('#dash-monthly-btn')) {
            const mBtn = document.createElement('button');
            mBtn.type = 'button';
            mBtn.id = 'dash-monthly-btn';
            mBtn.className = 'dash-filter-btn';
            mBtn.style.cssText = 'margin-left:auto; background:#ea580c; color:#ffffff; border-color:#ea580c;';
            mBtn.innerHTML = `<i class="fa-solid fa-chart-column"></i> Monthly Sales`;
            mBtn.onclick = () => window.openMonthlyAnalyticsModal();
            pdfBtn.style.marginLeft = '8px';
            pdfBtn.parentElement.insertBefore(mBtn, pdfBtn);
        }

        const menu = document.getElementById('owner-dropdown-menu');
        if (menu && !menu.querySelector('#dd-monthly-btn')) {
            const pdfDd = menu.querySelector('#dd-pdf-btn');
            if (pdfDd) {
                const mDdBtn = document.createElement('button');
                mDdBtn.type = 'button';
                mDdBtn.id = 'dd-monthly-btn';
                mDdBtn.className = 'owner-dd-item';
                mDdBtn.innerHTML = `<span><i class="fa-solid fa-chart-column" style="color:#ea580c;"></i> Monthly & Item-Wise Sales</span>`;
                mDdBtn.onclick = () => {
                    if (typeof closeOwnerDropdown === 'function') closeOwnerDropdown();
                    window.openMonthlyAnalyticsModal();
                };
                menu.insertBefore(mDdBtn, pdfDd);
            }
        }
    }

    let isObsRunning15 = false;
    new MutationObserver(() => {
        if (isObsRunning15) return;
        isObsRunning15 = true;
        try {
            injectMonthlyButtons();
            injectResetCutoffSetting();
        } finally {
            isObsRunning15 = false;
        }
    }).observe(document.body, { childList: true, subtree: true });

    setTimeout(() => {
        injectMonthlyButtons();
        injectResetCutoffSetting();
    }, 250);
})();

/* ==========================================================================
   PHASE 16 (UPDATED): 3-STEP CUSTOMER LIVE ORDER TRACKER (PLACED > PREPARING > READY)
   ========================================================================== */
(function () {
    if (!document.getElementById('cust-tracker-styles')) {
        const style = document.createElement('style');
        style.id = 'cust-tracker-styles';
        style.textContent = `
            #cust-live-tracker-wrap {
                max-width: 960px;
                margin: 12px auto 16px;
                padding: 0 14px;
            }
            .clt-card {
                background: #ffffff;
                border: 1.5px solid #fed7aa;
                border-radius: 16px;
                padding: 14px 16px;
                margin-bottom: 12px;
                box-shadow: 0 10px 26px rgba(234, 88, 12, 0.10);
                animation: cltFadeIn 0.3s ease;
            }
            @keyframes cltFadeIn {
                from { opacity: 0; transform: translateY(-6px); }
                to { opacity: 1; transform: translateY(0); }
            }
            .clt-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                gap: 8px;
                flex-wrap: wrap;
                border-bottom: 1px dashed #e2e8f0;
                padding-bottom: 10px;
                margin-bottom: 12px;
            }
            .clt-title {
                font-size: 0.96rem;
                font-weight: 800;
                color: #0f172a;
                display: flex;
                align-items: center;
                gap: 8px;
            }
            .clt-badge {
                padding: 4px 10px;
                border-radius: 999px;
                font-size: 0.74rem;
                font-weight: 800;
                letter-spacing: 0.3px;
                text-transform: uppercase;
            }
            .clt-badge-pending { background: #fef3c7; color: #b45309; }
            .clt-badge-preparing { background: #ffedd5; color: #c2410c; animation: cltPulse 1.5s infinite; }
            .clt-badge-ready { background: #dcfce7; color: #15803d; animation: cltPulse 1.5s infinite; }
            .clt-badge-cancelled { background: #fee2e2; color: #b91c1c; }
            @keyframes cltPulse {
                0%, 100% { transform: scale(1); }
                50% { transform: scale(1.04); }
            }
            .clt-steps {
                display: grid;
                grid-template-columns: repeat(3, 1fr);
                gap: 8px;
                margin-bottom: 12px;
            }
            .clt-step { text-align: center; }
            .clt-step-bar {
                height: 6px;
                border-radius: 99px;
                background: #e2e8f0;
                margin-bottom: 5px;
                transition: background 0.3s ease;
            }
            .clt-step.done .clt-step-bar { background: #22c55e; }
            .clt-step.active .clt-step-bar { background: #f97316; }
            .clt-step-label {
                font-size: 0.74rem;
                font-weight: 700;
                color: #94a3b8;
            }
            .clt-step.done .clt-step-label { color: #15803d; }
            .clt-step.active .clt-step-label { color: #ea580c; }
            .clt-status-msg {
                background: #fff7ed;
                border-left: 3.5px solid #f97316;
                padding: 8px 12px;
                border-radius: 8px;
                font-size: 0.82rem;
                font-weight: 700;
                color: #9a3412;
                margin-bottom: 12px;
            }
            .clt-status-msg.ready {
                background: #f0fdf4;
                border-left-color: #22c55e;
                color: #166534;
            }
            .clt-items-box {
                background: #f8fafc;
                border: 1px solid #e2e8f0;
                border-radius: 10px;
                padding: 10px 12px;
            }
            .clt-items-title {
                font-size: 0.72rem;
                font-weight: 800;
                color: #64748b;
                text-transform: uppercase;
                margin-bottom: 6px;
                display: flex;
                justify-content: space-between;
            }
            .clt-item-row {
                display: flex;
                justify-content: space-between;
                align-items: center;
                font-size: 0.84rem;
                color: #1e293b;
                padding: 4px 0;
                border-bottom: 1px solid #f1f5f9;
            }
            .clt-item-row:last-child { border-bottom: none; }
            .clt-note {
                margin-top: 6px;
                font-size: 0.76rem;
                color: #b45309;
                background: #fefce8;
                padding: 5px 8px;
                border-radius: 6px;
                border: 1px dashed #fde047;
            }
            .clt-footer {
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-top: 10px;
                padding-top: 8px;
                border-top: 1px solid #e2e8f0;
                font-weight: 800;
                font-size: 0.92rem;
                color: #0f172a;
            }
            .clt-dismiss-btn {
                background: #0f172a;
                color: #fff;
                border: none;
                padding: 5px 12px;
                border-radius: 8px;
                font-size: 0.76rem;
                font-weight: 700;
                cursor: pointer;
            }
        `;
        document.head.appendChild(style);
    }

    const lastKnownStatusMap = {};

    function getParams() {
        const p = new URLSearchParams(window.location.search);
        return {
            cafeId: p.get('cafe') || sessionStorage.getItem('dinepulse_active_cafe_id') || '',
            table: p.get('table') || ''
        };
    }

    function getMyOrderIds(cafeId) {
        try {
            return JSON.parse(localStorage.getItem(`dinepulse_cust_my_orders_${cafeId}`) || '[]');
        } catch (e) { return []; }
    }

    function addMyOrderId(cafeId, orderId) {
        if (!cafeId || orderId == null) return;
        const list = getMyOrderIds(cafeId);
        if (!list.includes(String(orderId))) {
            list.push(String(orderId));
            localStorage.setItem(`dinepulse_cust_my_orders_${cafeId}`, JSON.stringify(list.slice(-15)));
        }
    }

    function getDismissedIds(cafeId) {
        try {
            return JSON.parse(localStorage.getItem(`dinepulse_cust_dismissed_${cafeId}`) || '[]');
        } catch (e) { return []; }
    }

    function dismissOrderCard(cafeId, orderId) {
        const list = getDismissedIds(cafeId);
        if (!list.includes(String(orderId))) {
            list.push(String(orderId));
            localStorage.setItem(`dinepulse_cust_dismissed_${cafeId}`, JSON.stringify(list));
        }
        renderCustomerLiveTracker();
    }

    function notifyCustomerStatusChange(order, newStatus) {
        try {
            if (navigator.vibrate) navigator.vibrate([120, 60, 120]);
            const ctx = new (window.AudioContext || window.webkitAudioContext)();
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(660, ctx.currentTime);
            osc.frequency.setValueAtTime(880, ctx.currentTime + 0.14);
            gain.gain.setValueAtTime(0.15, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start();
            osc.stop(ctx.currentTime + 0.4);
        } catch (e) {}

        let banner = document.getElementById('cust-status-toast');
        if (!banner) {
            banner = document.createElement('div');
            banner.id = 'cust-status-toast';
            banner.style.cssText = 'position:fixed; top:14px; left:50%; transform:translateX(-50%); background:#0f172a; color:#fff; padding:11px 16px; border-radius:12px; font-size:0.84rem; font-weight:700; z-index:10000; box-shadow:0 12px 30px rgba(0,0,0,0.3); border-bottom:3px solid #22c55e; width:max-content; max-width:92vw; text-align:center;';
            document.body.appendChild(banner);
        }

        const st = newStatus.toLowerCase();
        let text = `Order #${order.id} updated: ${newStatus}`;
        if (st.includes('prepar') || st.includes('cook')) {
            text = `👨‍🍳 Order #${order.id}: Chef started preparing your order!`;
        } else if (st.includes('ready') || st.includes('complet') || st.includes('paid')) {
            text = `🔔 Order #${order.id} is READY! Enjoy your meal.`;
        }

        banner.textContent = text;
        banner.style.display = 'block';
        clearTimeout(banner._t);
        banner._t = setTimeout(() => { banner.style.display = 'none'; }, 4500);
    }

    // 3-Step Logic: 1 = Placed, 2 = Preparing, 3 = Ready
    function getStepIndex(statusStr) {
        const s = (statusStr || 'pending').toLowerCase();
        if (s.includes('ready') || s.includes('complet') || s.includes('paid')) return 3;
        if (s.includes('prepar') || s.includes('cook') || s.includes('accept')) return 2;
        return 1;
    }

    function renderCustomerLiveTracker() {
        const { cafeId, table } = getParams();
        if (!cafeId || !Array.isArray(orders)) return;

        const menuGrid = document.getElementById('menu-grid');
        const isCustomerVisible = Boolean(table) || (menuGrid && menuGrid.offsetParent !== null);
        const existingWrap = document.getElementById('cust-live-tracker-wrap');

        if (!isCustomerVisible) {
            if (existingWrap) existingWrap.style.display = 'none';
            return;
        }

        const myIds = getMyOrderIds(cafeId);
        const dismissedIds = getDismissedIds(cafeId);

        const relevantOrders = orders.filter(o => {
            if (!o || o.id == null) return false;
            const idStr = String(o.id);
            if (dismissedIds.includes(idStr)) return false;

            const isMine = myIds.includes(idStr);
            const sameTable = table && (o.table || '').toLowerCase().trim() === table.toLowerCase().trim();
            const isActiveStatus = !['completed', 'paid', 'cancelled'].includes((o.status || '').toLowerCase());

            return isMine || (sameTable && isActiveStatus);
        });

        if (relevantOrders.length === 0) {
            if (existingWrap) existingWrap.remove();
            return;
        }

        let wrap = existingWrap;
        if (!wrap) {
            wrap = document.createElement('div');
            wrap.id = 'cust-live-tracker-wrap';
            const catBar = document.querySelector('.category-tabs') || document.querySelector('.menu-categories') || menuGrid;
            if (catBar && catBar.parentElement) {
                catBar.parentElement.insertBefore(wrap, catBar);
            } else {
                document.body.prepend(wrap);
            }
        }
        wrap.style.display = 'block';

        const sorted = [...relevantOrders].sort((a, b) => Number(b.id) - Number(a.id));

        wrap.innerHTML = sorted.map(order => {
            const idStr = String(order.id);
            const rawStatus = (order.status || 'Pending').trim();
            const stLow = rawStatus.toLowerCase();

            if (lastKnownStatusMap[idStr] && lastKnownStatusMap[idStr] !== rawStatus) {
                notifyCustomerStatusChange(order, rawStatus);
            }
            lastKnownStatusMap[idStr] = rawStatus;

            const step = getStepIndex(rawStatus);
            let badgeClass = 'clt-badge-pending';
            let badgeLabel = '⏳ Placed';
            let statusMsg = 'Order received! Waiting for kitchen to accept...';
            let msgClass = '';

            if (stLow.includes('cancel')) {
                badgeClass = 'clt-badge-cancelled';
                badgeLabel = '✕ Cancelled';
                statusMsg = 'This order was cancelled by the cafe.';
            } else if (step === 2) {
                badgeClass = 'clt-badge-preparing';
                badgeLabel = '👨‍🍳 Preparing';
                statusMsg = 'Chef is freshly preparing your order right now! 🔥';
            } else if (step === 3) {
                badgeClass = 'clt-badge-ready';
                badgeLabel = '🔔 Ready';
                statusMsg = 'Your order is READY! Serving shortly. 🎉';
                msgClass = 'ready';
            }

            const itemsList = Array.isArray(order.items) ? order.items : [];
            const itemsHtml = itemsList.map(it => {
                const qty = Number(it.qty || it.quantity || 1);
                const price = Number(it.price || 0);
                return `
                    <div class="clt-item-row">
                        <span><strong>${qty}x</strong> ${it.name || 'Item'}</span>
                        <span>₹${qty * price}</span>
                    </div>
                `;
            }).join('');

            const noteText = order.note || order.notes || order.specialNote || '';
            const noteHtml = noteText ? `<div class="clt-note">📝 <strong>Your Note:</strong> ${noteText}</div>` : '';

            const stepTitles = ['Placed', 'Preparing', 'Ready'];
            const stepsHtml = stepTitles.map((lbl, idx) => {
                const num = idx + 1;
                let cls = '';
                if (num < step || step === 3) cls = 'done';
                else if (num === step) cls = 'active';
                return `
                    <div class="clt-step ${cls}">
                        <div class="clt-step-bar"></div>
                        <div class="clt-step-label">${lbl}</div>
                    </div>
                `;
            }).join('');

            return `
                <div class="clt-card" data-order-id="${idStr}">
                    <div class="clt-header">
                        <div class="clt-title">
                            <span>🧾 Live Order #${order.id}</span>
                            <span style="font-size:0.78rem; color:#64748b; font-weight:600;">• ${order.table || table || 'Table'}</span>
                        </div>
                        <span class="clt-badge ${badgeClass}">${badgeLabel}</span>
                    </div>

                    ${!stLow.includes('cancel') ? `<div class="clt-steps">${stepsHtml}</div>` : ''}
                    <div class="clt-status-msg ${msgClass}">${statusMsg}</div>

                    <div class="clt-items-box">
                        <div class="clt-items-title">
                            <span>Ordered Items (${itemsList.length})</span>
                            <span>${order.time || ''}</span>
                        </div>
                        ${itemsHtml || '<div class="clt-item-row"><span>Order items synced</span></div>'}
                        ${noteHtml}
                        <div class="clt-footer">
                            <span>Total Bill</span>
                            <div style="display:flex; align-items:center; gap:10px;">
                                <span style="color:#ea580c; font-size:1rem;">₹${order.total || 0}</span>
                                ${(step === 3 || stLow.includes('cancel')) ? `<button type="button" class="clt-dismiss-btn" onclick="window._dismissCustTracker('${cafeId}', '${idStr}')">Done ✕</button>` : ''}
                            </div>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    }

    window._dismissCustTracker = dismissOrderCard;

    let knownOrderIdsSnapshot = new Set((Array.isArray(orders) ? orders : []).map(o => String(o.id)));

    const prevSavePos16 = window.savePosData;
    window.savePosData = function () {
        const { cafeId } = getParams();
        if (cafeId && Array.isArray(orders)) {
            orders.forEach(o => {
                if (o && o.id != null && !knownOrderIdsSnapshot.has(String(o.id))) {
                    addMyOrderId(cafeId, o.id);
                }
            });
            knownOrderIdsSnapshot = new Set(orders.map(o => String(o.id)));
        }
        if (prevSavePos16) prevSavePos16();
        setTimeout(renderCustomerLiveTracker, 100);
    };

    const prevRenderMenu16 = window.renderMenu;
    window.renderMenu = function (cat) {
        if (prevRenderMenu16) prevRenderMenu16(cat);
        if (Array.isArray(orders)) {
            knownOrderIdsSnapshot = new Set(orders.map(o => String(o.id)));
        }
        renderCustomerLiveTracker();
    };

    const { cafeId } = getParams();
    if (cafeId && typeof firebase !== 'undefined' && firebase.apps.length) {
        firebase.database().ref(`tenants/${cafeId}/orders`).on('value', () => {
            setTimeout(renderCustomerLiveTracker, 150);
        });
    }

    setTimeout(renderCustomerLiveTracker, 500);
})();

/* ==========================================================================
   PHASE 17: DINEPLUS DIGITAL E-INVOICE LINK + PDF VIEW + WHATSAPP SENDER
   ========================================================================== */
(function () {
    const LIVE_BASE_URL = 'https://bunnyprajapati.github.io/dineplus-pos/';

    function getCafeId17() {
        const params = new URLSearchParams(window.location.search);
        return params.get('cafe') || sessionStorage.getItem('dinepulse_active_cafe_id') || 'dinepluspos';
    }

    function getSettings17(cafeId) {
        try {
            return JSON.parse(localStorage.getItem(`dinepulse_cp_settings_${cafeId}`) || '{}') || {};
        } catch (e) {
            return {};
        }
    }

    function getComplianceNumbers(cafeId) {
        const settings = getSettings17(cafeId);
        const fssaiInput = document.getElementById('cp-fssai-input');
        const gstinInput = document.getElementById('cp-gstin-input');

        const hasFssai = fssaiInput || Object.prototype.hasOwnProperty.call(settings, 'fssai');
        const hasGstin = gstinInput || Object.prototype.hasOwnProperty.call(settings, 'gstin');

        const fssaiVal = fssaiInput ? fssaiInput.value.trim() : (hasFssai ? (settings.fssai || '').trim() : '10726001000458');
        const gstinVal = gstinInput ? gstinInput.value.trim().toUpperCase() : (hasGstin ? (settings.gstin || '').trim().toUpperCase() : '24AAFCK4821M1Z9');

        return { fssai: fssaiVal, gstin: gstinVal };
    }

    // ======================================================================
    // PART A: CUSTOMER OPENS DIGITAL E-INVOICE LINK (?cafe=...&bill=...)
    // ======================================================================
    function showInvoiceLoadingScreen(billNo) {
        let overlay = document.getElementById('dp-public-invoice-overlay');
        if (!overlay) {
            overlay = document.createElement('div');
            overlay.id = 'dp-public-invoice-overlay';
            overlay.style.cssText = 'position:fixed; inset:0; background:#f1f5f9; z-index:2147483647; overflow-y:auto; padding:24px 14px 40px; font-family:system-ui,-apple-system,sans-serif;';
            document.body.appendChild(overlay);
        }
        overlay.innerHTML = `
            <div style="max-width:420px; margin:60px auto; background:#fff; border-radius:16px; padding:28px 20px; text-align:center; box-shadow:0 12px 32px rgba(15,23,42,0.08);">
                <div style="font-size:28px; margin-bottom:8px;">🧾</div>
                <div style="font-size:16px; font-weight:800; color:#0f172a;">Loading E-Invoice #${billNo}...</div>
                <div style="font-size:12.5px; color:#64748b; margin-top:4px;">Fetching your digital receipt</div>
            </div>
        `;
    }

    function renderPublicInvoicePage(inv) {
        if (!inv) return;

        if (!document.getElementById('dp-inv-print-style')) {
            const st = document.createElement('style');
            st.id = 'dp-inv-print-style';
            st.textContent = `
                @media print {
                    body * { visibility: hidden !important; }
                    #dp-public-invoice-sheet, #dp-public-invoice-sheet * { visibility: visible !important; }
                    #dp-public-invoice-sheet {
                        position: fixed !important;
                        left: 0 !important;
                        top: 0 !important;
                        width: 100% !important;
                        box-shadow: none !important;
                        border: none !important;
                    }
                    .dp-no-print { display: none !important; }
                }
            `;
            document.head.appendChild(st);
        }

        const items = Array.isArray(inv.items) ? inv.items : [];
        const itemsHtml = items.map(it => `
            <tr>
                <td style="padding:8px 4px; border-bottom:1px solid #f1f5f9; color:#0f172a; font-weight:600;">${it.name}</td>
                <td style="padding:8px 4px; border-bottom:1px solid #f1f5f9; text-align:center; color:#475569;">${it.qty}</td>
                <td style="padding:8px 4px; border-bottom:1px solid #f1f5f9; text-align:right; color:#475569;">₹${it.price}</td>
                <td style="padding:8px 4px; border-bottom:1px solid #f1f5f9; text-align:right; font-weight:700; color:#0f172a;">₹${it.amount}</td>
            </tr>
        `).join('');

        let overlay = document.getElementById('dp-public-invoice-overlay');
        if (!overlay) {
            overlay = document.createElement('div');
            overlay.id = 'dp-public-invoice-overlay';
            overlay.style.cssText = 'position:fixed; inset:0; background:#f1f5f9; z-index:2147483647; overflow-y:auto; padding:18px 14px 40px; font-family:system-ui,-apple-system,sans-serif;';
            document.body.appendChild(overlay);
        }

        overlay.innerHTML = `
            <div style="max-width:440px; margin:0 auto;">
                <div class="dp-no-print" style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
                    <span style="font-size:13px; font-weight:800; color:#0f172a;">🧾 Digital Tax Invoice</span>
                    <button type="button" id="dp-inv-download-top" style="background:#ea580c; color:#fff; border:none; padding:8px 14px; border-radius:8px; font-size:12.5px; font-weight:700; cursor:pointer;">
                        📄 Download / Save PDF
                    </button>
                </div>

                <div id="dp-public-invoice-sheet" style="background:#ffffff; border-radius:16px; padding:22px 20px; box-shadow:0 12px 32px rgba(15,23,42,0.08); border:1px solid #e2e8f0;">
                    <div style="text-align:center; border-bottom:1.5px dashed #cbd5e1; padding-bottom:14px; margin-bottom:14px;">
                        <div style="display:inline-block; background:#fff7ed; color:#ea580c; font-size:10.5px; font-weight:800; padding:3px 10px; border-radius:99px; letter-spacing:0.5px; margin-bottom:6px;">TAX INVOICE</div>
                        <div style="font-size:19px; font-weight:900; color:#0f172a; letter-spacing:0.3px;">${(inv.cafeName || 'DINEPLUS POS').toUpperCase()}</div>
                        <div style="font-size:12.5px; color:#64748b; margin-top:3px;">${inv.cafeAddr || 'Ajarpura, Anand'}</div>
                        <div style="font-size:12.5px; color:#64748b;">Ph: ${inv.cafePhone || '+91 97379 03340'}</div>
                        ${inv.fssai ? `<div style="font-size:11.5px; color:#334155; font-weight:700; margin-top:5px;">FSSAI Lic: ${inv.fssai}</div>` : ''}
                        ${inv.gstin ? `<div style="font-size:11.5px; color:#334155; font-weight:700;">GSTIN: ${inv.gstin}</div>` : ''}
                    </div>

                    <div style="display:flex; justify-content:space-between; font-size:12.5px; color:#475569; margin-bottom:12px; background:#f8fafc; padding:10px 12px; border-radius:10px;">
                        <div>
                            <div><strong>Bill No:</strong> #${inv.billNo || '1'}</div>
                            <div style="margin-top:2px;"><strong>Table:</strong> ${inv.table || 'Table 1'}</div>
                            ${inv.custName ? `<div style="margin-top:2px;"><strong>Customer:</strong> ${inv.custName}</div>` : ''}
                        </div>
                        <div style="text-align:right;">
                            <div><strong>Date:</strong> ${inv.date || ''}</div>
                            <div style="margin-top:2px;"><strong>Status:</strong> <span style="color:#16a34a; font-weight:800;">${inv.status || 'PAID'}</span></div>
                        </div>
                    </div>

                    <table style="width:100%; border-collapse:collapse; font-size:13px; margin-bottom:12px;">
                        <thead>
                            <tr style="border-bottom:1.5px solid #e2e8f0; color:#64748b; font-size:11px; text-transform:uppercase;">
                                <th style="padding:6px 4px; text-align:left;">Item</th>
                                <th style="padding:6px 4px; text-align:center;">Qty</th>
                                <th style="padding:6px 4px; text-align:right;">Rate</th>
                                <th style="padding:6px 4px; text-align:right;">Amt</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${itemsHtml}
                        </tbody>
                    </table>

                    <div style="border-top:1.5px dashed #cbd5e1; padding-top:10px; font-size:13px; color:#475569;">
                        <div style="display:flex; justify-content:space-between; padding:3px 0;">
                            <span>Subtotal</span>
                            <span style="font-weight:600;">₹${inv.subtotal || inv.total || 0}</span>
                        </div>
                        <div style="display:flex; justify-content:space-between; padding:3px 0 8px;">
                            <span>GST (5%)</span>
                            <span style="font-weight:600;">₹${inv.gst || 0}</span>
                        </div>
                        <div style="display:flex; justify-content:space-between; padding:10px 0; border-top:1.5px solid #0f172a; font-size:16px; font-weight:900; color:#0f172a;">
                            <span>GRAND TOTAL</span>
                            <span style="color:#ea580c;">₹${inv.total || 0}</span>
                        </div>
                    </div>

                    <div style="text-align:center; border-top:1px dashed #e2e8f0; padding-top:12px; margin-top:6px;">
                        <div style="font-size:12.5px; font-weight:700; color:#334155;">Thank you for visiting! Come again ☕</div>
                        <div style="font-size:10.5px; color:#94a3b8; margin-top:4px;">Powered by DinePlus POS • Klyntra Technologies</div>
                    </div>
                </div>

                <div class="dp-no-print" style="display:flex; gap:10px; margin-top:14px;">
                    <button type="button" id="dp-inv-download-btn" style="flex:1; background:#0f172a; color:#fff; border:none; padding:12px; border-radius:10px; font-weight:700; font-size:13.5px; cursor:pointer;">
                        📄 Save as PDF / Print
                    </button>
                    <button type="button" id="dp-inv-menu-btn" style="background:#ffffff; color:#0f172a; border:1px solid #cbd5e1; padding:12px 14px; border-radius:10px; font-weight:700; font-size:13.5px; cursor:pointer;">
                        Menu ➔
                    </button>
                </div>
            </div>
        `;

        overlay.querySelector('#dp-inv-download-top').onclick = () => window.print();
        overlay.querySelector('#dp-inv-download-btn').onclick = () => window.print();
        overlay.querySelector('#dp-inv-menu-btn').onclick = () => {
            const cleanUrl = `${window.location.origin}${window.location.pathname}?cafe=${encodeURIComponent(inv.cafeId || 'dinepluspos')}`;
            window.location.href = cleanUrl;
        };
    }

    async function loadAndShowPublicInvoice(cafeId, billNo) {
        showInvoiceLoadingScreen(billNo);

        // 1. Check localStorage first
        try {
            const localInv = JSON.parse(localStorage.getItem(`dinepulse_inv_${cafeId}_${billNo}`) || 'null');
            if (localInv) {
                renderPublicInvoicePage(localInv);
                return;
            }
        } catch (e) {}

        // 2. Fetch from Firebase (invoices -> live orders -> salesArchive)
        if (typeof firebase !== 'undefined' && firebase.apps.length) {
            try {
                const invSnap = await firebase.database().ref(`tenants/${cafeId}/invoices/${billNo}`).once('value');
                if (invSnap.exists()) {
                    renderPublicInvoicePage(invSnap.val());
                    return;
                }

                const tenantSnap = await firebase.database().ref(`tenants/${cafeId}`).once('value');
                const tData = tenantSnap.val() || {};
                const settings = tData.settings || getSettings17(cafeId);
                const { fssai, gstin } = getComplianceNumbers(cafeId);

                const liveOrder = (Array.isArray(tData.orders) ? tData.orders : []).find(o => String(o.id) === String(billNo));
                const arcOrder = (Array.isArray(tData.salesArchive) ? tData.salesArchive : []).find(o => String(o.orderId) === String(billNo));
                const found = liveOrder || arcOrder;

                if (found) {
                    const items = (Array.isArray(found.items) ? found.items : []).map(it => {
                        const q = Number(it.qty || it.quantity || 1);
                        const p = Number(it.price || 0);
                        return { name: it.name || 'Item', qty: q, price: p, amount: q * p };
                    });
                    const total = Number(found.total) || 0;
                    const subtotal = items.reduce((s, x) => s + x.amount, 0) || total;
                    renderPublicInvoicePage({
                        cafeId,
                        cafeName: settings.cafeName || 'DINEPLUS POS',
                        cafeAddr: settings.address || 'Ajarpura, Anand',
                        cafePhone: settings.phone || '+91 97379 03340',
                        fssai: settings.fssai || fssai,
                        gstin: settings.gstin || gstin,
                        billNo: billNo,
                        table: found.table || 'Table 1',
                        date: found.time || found.date || '',
                        items,
                        subtotal,
                        gst: Math.max(0, total - subtotal),
                        total,
                        status: (found.status || 'PAID').toUpperCase()
                    });
                    return;
                }
            } catch (err) {}
        }

        const overlay = document.getElementById('dp-public-invoice-overlay');
        if (overlay) {
            overlay.innerHTML = `
                <div style="max-width:400px; margin:60px auto; background:#fff; border-radius:16px; padding:24px; text-align:center;">
                    <div style="font-size:16px; font-weight:800; color:#dc2626;">Invoice #${billNo} not found</div>
                    <p style="font-size:13px; color:#64748b; margin:8px 0 16px;">Please ask the cafe counter to resend the bill link.</p>
                    <button onclick="window.location.href='${window.location.pathname}?cafe=${cafeId}'" style="background:#0f172a; color:#fff; border:none; padding:10px 16px; border-radius:8px; font-weight:700; cursor:pointer;">Open Cafe Menu</button>
                </div>
            `;
        }
    }

    const bootParams = new URLSearchParams(window.location.search);
    const bootBillNo = bootParams.get('bill');
    if (bootBillNo) {
        const bootCafe = bootParams.get('cafe') || 'dinepluspos';
        const runBoot = () => loadAndShowPublicInvoice(bootCafe, bootBillNo);
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', runBoot);
        } else {
            runBoot();
        }
    }

    // ======================================================================
    // PART B: CONTROL PANEL FSSAI, GSTIN & AUTO-WHATSAPP API SETTINGS
    // ======================================================================
    function injectLegalFieldsInControlPanel() {
        const menu = document.getElementById('owner-dropdown-menu');
        if (!menu || menu.querySelector('#cp-legal-box')) return;

        const saveBtn = Array.from(menu.querySelectorAll('button')).find(b =>
            (b.getAttribute('onclick') || '').includes('saveDropdownControlPanel') ||
            b.textContent.toLowerCase().includes('save')
        );
        if (!saveBtn) return;

        const cafeId = getCafeId17();
        const settings = getSettings17(cafeId);
        const { fssai, gstin } = getComplianceNumbers(cafeId);

        const box = document.createElement('div');
        box.id = 'cp-legal-box';
        box.style.cssText = 'padding:8px 12px; border-top:1px solid #e2e8f0; display:flex; flex-direction:column; gap:7px; background:#f8fafc; margin:6px 0; border-radius:8px;';
        box.innerHTML = `
            <div style="font-size:11px; font-weight:800; color:#475569; text-transform:uppercase;">Tax Invoice &amp; WhatsApp</div>
            <div>
                <label style="display:block; font-size:11px; font-weight:700; color:#334155; margin-bottom:2px;">FSSAI License No.</label>
                <input type="text" id="cp-fssai-input" value="${fssai}" placeholder="e.g. 10726001000458" maxlength="14"
                    style="width:100%; box-sizing:border-box; padding:6px 8px; border:1px solid #cbd5e1; border-radius:6px; font-size:12px;">
            </div>
            <div>
                <label style="display:block; font-size:11px; font-weight:700; color:#334155; margin-bottom:2px;">GSTIN Number (Optional)</label>
                <input type="text" id="cp-gstin-input" value="${gstin}" placeholder="e.g. 24AAFCK4821M1Z9" maxlength="15"
                    style="width:100%; box-sizing:border-box; padding:6px 8px; border:1px solid #cbd5e1; border-radius:6px; font-size:12px; text-transform:uppercase;">
            </div>
            <div>
                <label style="display:block; font-size:11px; font-weight:700; color:#15803d; margin-bottom:2px;">Auto-WhatsApp API URL (Optional)</label>
                <input type="url" id="cp-wa-api-input" value="${settings.waApiUrl || ''}" placeholder="Interakt / AiSensy Webhook URL"
                    style="width:100%; box-sizing:border-box; padding:6px 8px; border:1px solid #86efac; border-radius:6px; font-size:11.5px;">
            </div>
        `;
        saveBtn.parentElement.insertBefore(box, saveBtn);
    }

    if (!window._dpCpHooked17) {
        window._dpCpHooked17 = true;
        const prevSaveCp = window.saveDropdownControlPanel;
        window.saveDropdownControlPanel = function () {
            if (prevSaveCp) prevSaveCp();
            const cafeId = getCafeId17();
            const fssaiEl = document.getElementById('cp-fssai-input');
            const gstinEl = document.getElementById('cp-gstin-input');
            const apiEl = document.getElementById('cp-wa-api-input');
            if (cafeId && (fssaiEl || gstinEl || apiEl)) {
                const settings = getSettings17(cafeId);
                if (fssaiEl) settings.fssai = fssaiEl.value.trim();
                if (gstinEl) settings.gstin = gstinEl.value.trim().toUpperCase();
                if (apiEl) settings.waApiUrl = apiEl.value.trim();
                localStorage.setItem(`dinepulse_cp_settings_${cafeId}`, JSON.stringify(settings));
                if (typeof firebase !== 'undefined' && firebase.apps.length) {
                    firebase.database().ref(`tenants/${cafeId}/settings`).update(settings).catch(() => {});
                }
            }
        };
    }

    // ======================================================================
    // PART C: OWNER TAX INVOICE MODAL + ORIGINAL DINEPLUS WHATSAPP E-RECEIPT
    // ======================================================================
    function extractInvoiceFromModal(modalCard, receiptBox, custName) {
        const cafeId = getCafeId17();
        const { fssai, gstin } = getComplianceNumbers(cafeId);
        const lines = receiptBox ? receiptBox.innerText.split('\n').map(l => l.trim()).filter(Boolean) : [];

        const cafeName = lines[0] || 'DINEPLUS POS';
        const cafeAddr = lines[1] || 'Ajarpura, Anand';
        const phLine = lines.find(l => l.startsWith('Ph:')) || 'Ph: +91 97379 03340';
        const cafePhone = phLine.replace(/^Ph:\s*/i, '');
        const dateLine = lines.find(l => /\d{2}\/\d{2}\/\d{4}/.test(l)) || new Date().toLocaleString('en-IN');

        const headerText = Array.from(modalCard.querySelectorAll('h1,h2,h3,h4,div')).find(el =>
            el.children.length === 0 && el.textContent.trim().startsWith('Bill #')
        )?.textContent?.trim() || '';

        const billMatch = headerText.match(/Bill\s*#(\d+)/i) || receiptBox?.innerText.match(/Order:\s*#(\d+)/i);
        const billNo = billMatch ? billMatch[1] : '1';
        const tableMatch = headerText.match(/(Table\s*\w+)/i) || receiptBox?.innerText.match(/(Table\s*\w+)/i);
        const table = tableMatch ? tableMatch[1] : 'Table 1';

        const matchedOrder = (Array.isArray(orders) ? orders : []).find(o => String(o.id) === String(billNo));
        let items = [];
        if (matchedOrder && Array.isArray(matchedOrder.items)) {
            items = matchedOrder.items.map(it => {
                const q = Number(it.qty || it.quantity || 1);
                const p = Number(it.price || 0);
                return { name: it.name || 'Item', qty: q, price: p, amount: q * p };
            });
        } else {
            lines.forEach(l => {
                const m = l.match(/^(\d+)x\s+(.+?)\s+₹(\d+)/i);
                if (m) {
                    const q = Number(m[1]);
                    const amt = Number(m[3]);
                    items.push({ name: m[2], qty: q, price: Math.round(amt / Math.max(q, 1)), amount: amt });
                }
            });
        }

        const totalMatch = receiptBox?.innerText.match(/GRAND TOTAL\s*₹?(\d+)/i);
        const subMatch = receiptBox?.innerText.match(/Subtotal\s*₹?(\d+)/i);
        const gstMatch = receiptBox?.innerText.match(/GST\s*\([^)]+\)\s*₹?(\d+)/i);
        const statusMatch = receiptBox?.innerText.match(/Status:\s*(.+)/i);

        const total = totalMatch ? Number(totalMatch[1]) : (matchedOrder ? Number(matchedOrder.total) : 0);
        const subtotal = subMatch ? Number(subMatch[1]) : total;
        const gst = gstMatch ? Number(gstMatch[1]) : Math.max(0, total - subtotal);
        const status = statusMatch ? statusMatch[1].trim() : 'PAID';

        return {
            cafeId,
            cafeName,
            cafeAddr,
            cafePhone,
            fssai,
            gstin,
            billNo,
            table,
            date: dateLine,
            custName: (custName || '').trim(),
            items,
            subtotal,
            gst,
            total,
            status
        };
    }

    async function saveInvoiceAndGetShortLink(invObj) {
        localStorage.setItem(`dinepulse_inv_${invObj.cafeId}_${invObj.billNo}`, JSON.stringify(invObj));
        if (typeof firebase !== 'undefined' && firebase.apps.length) {
            try {
                await Promise.race([
                    firebase.database().ref(`tenants/${invObj.cafeId}/invoices/${invObj.billNo}`).set(invObj),
                    new Promise(res => setTimeout(res, 1500))
                ]);
            } catch (e) {}
        }
        const base = window.location.hostname.includes('github.io')
            ? `${window.location.origin}${window.location.pathname}`
            : LIVE_BASE_URL;
        return `${base}?cafe=${encodeURIComponent(invObj.cafeId)}&bill=${encodeURIComponent(invObj.billNo)}`;
    }

    // Original DinePlus POS Digital E-Receipt Format
    function buildDinePlusWhatsAppMessage(invObj, shortLink) {
        const greet = invObj.custName ? `Hi *${invObj.custName}* 👋,` : `Hello 👋,`;
        return [
            `🧾 *E-Receipt | ${invObj.cafeName}*`,
            `${greet} your digital bill for *Order #${invObj.billNo}* (${invObj.table}) is ready.`,
            ``,
            `• *Payable Total:* ₹${invObj.total}`,
            `• *Date & Time:* ${invObj.date}`,
            `• *Download Tax Invoice (PDF):*`,
            `${shortLink}`,
            ``,
            `Thank you for dining with us! ☕`,
            `_Digital Billing by DinePlus POS_`
        ].join('\n');
    }

    function enhanceOpenTaxInvoice() {
        const printBtn = Array.from(document.querySelectorAll('button')).find(b =>
            b.offsetParent !== null && b.textContent.toLowerCase().includes('print thermal bill')
        );
        if (!printBtn) return;

        const modalCard = printBtn.closest('[class*="modal"]') || printBtn.parentElement?.parentElement;
        if (!modalCard) return;

        const headerEl = Array.from(modalCard.querySelectorAll('h1,h2,h3,h4,div')).find(el =>
            el.children.length === 0 && el.textContent.trim().startsWith('Bill #')
        );
        const currentBillTag = headerEl ? headerEl.textContent.trim() : '';

        if (currentBillTag && modalCard.dataset.activeBillTag !== currentBillTag) {
            modalCard.dataset.activeBillTag = currentBillTag;
            const oldName = modalCard.querySelector('#dp-wa-cust-name');
            const oldPhone = modalCard.querySelector('#dp-wa-phone-input');
            const oldErr = modalCard.querySelector('#dp-wa-err');
            const oldPanel = modalCard.querySelector('#dp-wa-sender-panel');
            if (oldName) oldName.value = '';
            if (oldPhone) oldPhone.value = '';
            if (oldErr) oldErr.textContent = '';
            if (oldPanel) oldPanel.style.display = 'none';
        }

        const receiptBox = Array.from(modalCard.querySelectorAll('div')).find(d =>
            d !== modalCard &&
            d.textContent.includes('GRAND TOTAL') &&
            d.textContent.includes('Subtotal') &&
            !d.contains(printBtn)
        );

        if (receiptBox) {
            Array.from(receiptBox.querySelectorAll('*')).forEach(el => {
                if (el.children.length === 0 && el.textContent.trim() === 'Powered by DinePlus POS') {
                    el.textContent = 'Powered by Klyntra Technologies';
                }
            });

            const { fssai, gstin } = getComplianceNumbers(getCafeId17());
            let legalDiv = receiptBox.querySelector('.dp-invoice-legal');

            if (!legalDiv) {
                const allNodes = Array.from(receiptBox.querySelectorAll('div, p, span, small'));
                const phLeaf = allNodes.find(el =>
                    el.textContent.includes('Ph:') &&
                    !Array.from(el.children).some(c => c.textContent.includes('Ph:'))
                );

                legalDiv = document.createElement('div');
                legalDiv.className = 'dp-invoice-legal';
                legalDiv.style.cssText = 'font-size:11.5px; color:#334155; font-weight:600; margin:4px 0; line-height:1.45; text-align:center;';

                if (phLeaf) {
                    phLeaf.insertAdjacentElement('afterend', legalDiv);
                } else {
                    receiptBox.insertBefore(legalDiv, receiptBox.firstChild);
                }
            }

            const lines = [];
            if (fssai) lines.push(`FSSAI Lic: ${fssai}`);
            if (gstin) lines.push(`GSTIN: ${gstin}`);
            const nextHtml = lines.join('<br>');

            if (legalDiv.innerHTML !== nextHtml) legalDiv.innerHTML = nextHtml;
            const nextDisp = lines.length ? 'block' : 'none';
            if (legalDiv.style.display !== nextDisp) legalDiv.style.display = nextDisp;
        }

        if (modalCard.querySelector('#dp-wa-bill-btn')) return;

        const btnRow = document.createElement('div');
        btnRow.style.cssText = 'display:flex; gap:8px; width:100%; margin-top:10px;';

        printBtn.style.flex = '1';
        printBtn.style.margin = '0';
        printBtn.style.fontSize = '0.84rem';
        printBtn.style.padding = '11px 10px';

        const waBtn = document.createElement('button');
        waBtn.type = 'button';
        waBtn.id = 'dp-wa-bill-btn';
        waBtn.innerHTML = `<i class="fa-brands fa-whatsapp" style="font-size:1.05rem;"></i> WhatsApp Bill`;
        waBtn.style.cssText = 'flex:1; background:#16a34a; color:#ffffff; border:none; border-radius:12px; font-weight:700; font-size:0.84rem; padding:11px 10px; cursor:pointer; display:inline-flex; align-items:center; justify-content:center; gap:6px; box-shadow:0 4px 12px rgba(22,163,74,0.28);';

        const waPanel = document.createElement('div');
        waPanel.id = 'dp-wa-sender-panel';
        waPanel.style.cssText = 'display:none; background:#f0fdf4; border:1px solid #bbf7d0; border-radius:12px; padding:10px 12px; margin-top:10px; text-align:left;';
        waPanel.innerHTML = `
            <div style="font-size:11.5px; font-weight:800; color:#166534; margin-bottom:6px;">
                📲 Send Digital E-Receipt on WhatsApp
            </div>
            <input type="text" id="dp-wa-cust-name" autocomplete="off" placeholder="Customer Name (Optional, e.g. Yash)"
                style="width:100%; box-sizing:border-box; padding:7px 10px; border:1px solid #86efac; border-radius:8px; font-size:12.5px; margin-bottom:6px; outline:none;">
            <div style="display:flex; gap:6px; align-items:center;">
                <span style="background:#dcfce7; color:#15803d; font-weight:800; font-size:12.5px; padding:8px 9px; border-radius:8px; border:1px solid #86efac;">+91</span>
                <input type="tel" id="dp-wa-phone-input" autocomplete="off" maxlength="10" placeholder="10-digit WhatsApp no."
                    style="flex:1; min-width:0; padding:8px 10px; border:1px solid #86efac; border-radius:8px; font-size:13px; font-weight:600; outline:none;">
                <button type="button" id="dp-wa-send-now"
                    style="background:#16a34a; color:#fff; border:none; padding:8px 12px; border-radius:8px; font-weight:700; font-size:12.5px; cursor:pointer; white-space:nowrap;">
                    Send ➔
                </button>
            </div>
            <div style="display:flex; justify-content:space-between; align-items:center; margin-top:7px;">
                <span id="dp-wa-err" style="font-size:11px; color:#dc2626; font-weight:600;"></span>
                <button type="button" id="dp-wa-pick-contact"
                    style="background:none; border:none; color:#15803d; font-size:11.5px; font-weight:700; text-decoration:underline; cursor:pointer; padding:0;">
                    Select contact in WhatsApp ↗
                </button>
            </div>
        `;

        printBtn.parentElement.insertBefore(waPanel, printBtn);
        printBtn.parentElement.insertBefore(btnRow, printBtn);
        btnRow.appendChild(printBtn);
        btnRow.appendChild(waBtn);

        waBtn.onclick = () => {
            const isHidden = waPanel.style.display === 'none';
            waPanel.style.display = isHidden ? 'block' : 'none';
            if (isHidden) waPanel.querySelector('#dp-wa-cust-name')?.focus();
        };

        waPanel.querySelector('#dp-wa-send-now').onclick = async () => {
            const inp = waPanel.querySelector('#dp-wa-phone-input');
            const nameInp = waPanel.querySelector('#dp-wa-cust-name');
            const err = waPanel.querySelector('#dp-wa-err');
            const sendBtn = waPanel.querySelector('#dp-wa-send-now');
            const digits = (inp.value || '').replace(/\D/g, '');

            if (digits.length !== 10) {
                err.style.color = '#dc2626';
                err.textContent = 'Enter valid 10-digit mobile number';
                return;
            }
            err.textContent = '';

            const orig = sendBtn.textContent;
            sendBtn.disabled = true;
            sendBtn.textContent = 'Wait...';

            const invObj = extractInvoiceFromModal(modalCard, receiptBox, nameInp?.value);
            const shortLink = await saveInvoiceAndGetShortLink(invObj);
            const text = buildDinePlusWhatsAppMessage(invObj, shortLink);

            const settings = getSettings17(invObj.cafeId);
            const apiUrl = (settings.waApiUrl || '').trim();

            if (apiUrl) {
                try {
                    await fetch(apiUrl, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ phone: `91${digits}`, mobile: digits, message: text, invoice: invObj })
                    });
                    err.style.color = '#15803d';
                    err.textContent = '✅ Digital E-Receipt sent via API!';
                    inp.value = '';
                    if (nameInp) nameInp.value = '';
                } catch (e) {
                    err.style.color = '#dc2626';
                    err.textContent = 'API error — check Webhook URL';
                } finally {
                    sendBtn.disabled = false;
                    sendBtn.textContent = orig;
                }
                return;
            }

            sendBtn.disabled = false;
            sendBtn.textContent = orig;
            window.open(`https://wa.me/91${digits}?text=${encodeURIComponent(text)}`, '_blank');
        };

        waPanel.querySelector('#dp-wa-pick-contact').onclick = async () => {
            const nameInp = waPanel.querySelector('#dp-wa-cust-name');
            const invObj = extractInvoiceFromModal(modalCard, receiptBox, nameInp?.value);
            const shortLink = await saveInvoiceAndGetShortLink(invObj);
            const text = buildDinePlusWhatsAppMessage(invObj, shortLink);
            window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`, '_blank');
        };
    }

    function injectCustBillButtons() {
        document.querySelectorAll('.clt-card').forEach(card => {
            if (card.querySelector('.clt-ebill-btn')) return;
            const orderId = card.getAttribute('data-order-id');
            const footerRight = card.querySelector('.clt-footer > div');
            if (orderId && footerRight) {
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'clt-ebill-btn';
                btn.innerHTML = '🧾 Invoice';
                btn.style.cssText = 'background:#fff7ed; color:#ea580c; border:1px solid #fdba74; padding:4px 9px; border-radius:7px; font-size:0.74rem; font-weight:800; cursor:pointer;';
                btn.onclick = () => loadAndShowPublicInvoice(getCafeId17(), orderId);
                footerRight.insertBefore(btn, footerRight.firstChild);
            }
        });
    }

    let isUpdatingDom = false;
    new MutationObserver(() => {
        if (isUpdatingDom) return;
        isUpdatingDom = true;
        try {
            injectLegalFieldsInControlPanel();
            enhanceOpenTaxInvoice();
            injectCustBillButtons();
        } finally {
            isUpdatingDom = false;
        }
    }).observe(document.body, { childList: true, subtree: true });

    setTimeout(() => {
        injectLegalFieldsInControlPanel();
        enhanceOpenTaxInvoice();
        injectCustBillButtons();
    }, 300);
})();

/* ==========================================================================
   PHASE 18 & 20 (CLEAN): AUTO-LOCK SUBSCRIPTION + CORNER KLYNTRA MANAGER
   ========================================================================== */
(function () {
    const MASTER_ADMIN_KEY = 'klyntra';
    const SUPPORT_PHONE = '919737903340';
    const DAY_MS = 24 * 60 * 60 * 1000;

    const bootParams = new URLSearchParams(window.location.search);
    if (bootParams.get('admin') === MASTER_ADMIN_KEY) {
        sessionStorage.setItem('dp_klyntra_admin_session', '1');
    }

    function isKlyntraAdmin() {
        return new URLSearchParams(window.location.search).get('admin') === MASTER_ADMIN_KEY ||
               sessionStorage.getItem('dp_klyntra_admin_session') === '1';
    }

    function getActiveCafeId18() {
        const params = new URLSearchParams(window.location.search);
        return params.get('cafe') ||
               sessionStorage.getItem('dinepulse_active_cafe_id') ||
               localStorage.getItem('dinepulse_last_cafe_id') ||
               'dinepluspos';
    }

    function isMainDemoAccount(cafeId) {
        const id = (cafeId || '').toLowerCase().trim();
        return !id || id === 'dinepluspos' || id === 'demo' || id === 'dinepulse_default';
    }

    function getCleanBaseUrl() {
        return `${window.location.origin}${window.location.pathname}`;
    }

    function slugifyCafeName(name) {
        return (name || '').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 24);
    }

    function getLocalSub18(cafeId) {
        try {
            return JSON.parse(localStorage.getItem(`dinepulse_sub_${cafeId}`) || 'null');
        } catch (e) {
            return null;
        }
    }

    function saveLocalSub18(cafeId, subObj) {
        localStorage.setItem(`dinepulse_sub_${cafeId}`, JSON.stringify(subObj));
    }

    // 1. Full-Screen Lock Overlay when Trial / Plan Expires
    function showLockScreen18(cafeId, subObj) {
        if (isMainDemoAccount(cafeId)) return;

        let lock = document.getElementById('dp-sub-lock-overlay');
        if (!lock) {
            lock = document.createElement('div');
            lock.id = 'dp-sub-lock-overlay';
            lock.style.cssText = 'position:fixed; inset:0; background:rgba(15,23,42,0.97); z-index:2147483640; display:flex; align-items:center; justify-content:center; padding:18px; font-family:system-ui,-apple-system,sans-serif; backdrop-filter:blur(6px);';
            document.body.appendChild(lock);
        }

        const expDateStr = subObj?.expiresAt
            ? new Date(Number(subObj.expiresAt)).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
            : 'Today';

        const waMsg = encodeURIComponent(`Hello Klyntra Technologies, I want to activate/renew DinePlus POS plan for Cafe ID: *${cafeId}*.`);

        lock.innerHTML = `
            <div style="background:#ffffff; max-width:390px; width:100%; border-radius:20px; padding:26px 22px; text-align:center; box-shadow:0 25px 60px rgba(0,0,0,0.5);">
                <div style="width:54px; height:54px; border-radius:50%; background:#fef2f2; color:#dc2626; display:flex; align-items:center; justify-content:center; font-size:24px; margin:0 auto 12px;">
                    🔒
                </div>
                <div style="display:inline-block; background:#fee2e2; color:#b91c1c; font-size:11px; font-weight:800; padding:3px 10px; border-radius:99px; margin-bottom:8px;">
                    ${(subObj?.planName || '15-DAY FREE TRIAL').toUpperCase()} EXPIRED
                </div>
                <h2 style="margin:0 0 8px; font-size:1.2rem; color:#0f172a; font-weight:900;">Subscription Renewal Required</h2>
                <p style="margin:0 0 14px; font-size:0.84rem; color:#475569; line-height:1.5;">
                    DinePlus POS access for <strong>${cafeId}</strong> ended on <strong>${expDateStr}</strong>. Your menu &amp; sales records are safely saved.
                </p>

                <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:12px; padding:12px; margin-bottom:16px; text-align:left; font-size:0.81rem; color:#334155; line-height:1.6;">
                    <div style="font-weight:800; color:#0f172a; margin-bottom:2px;">Choose a Plan (Zero Hardware):</div>
                    <div>• <strong>Stall / Counter Plan:</strong> ₹199/mo or ₹1,499/yr</div>
                    <div>• <strong>Full Cafe Plan:</strong> ₹299/mo or ₹2,499/yr</div>
                </div>

                <a href="https://wa.me/${SUPPORT_PHONE}?text=${waMsg}" target="_blank"
                    style="display:flex; align-items:center; justify-content:center; gap:8px; width:100%; box-sizing:border-box; background:#16a34a; color:#fff; text-decoration:none; padding:13px; border-radius:12px; font-weight:800; font-size:0.92rem; box-shadow:0 6px 16px rgba(22,163,74,0.3);">
                    <i class="fa-brands fa-whatsapp" style="font-size:1.15rem;"></i> Renew via WhatsApp
                </a>

                <div style="margin-top:14px; font-size:11px; color:#94a3b8;">
                    Powered by Klyntra Technologies • +91 97379 03340
                </div>
            </div>
        `;
    }

    function hideLockScreen18() {
        const lock = document.getElementById('dp-sub-lock-overlay');
        if (lock) lock.remove();
    }

    function updateControlPanelPlanBadge(cafeId, subObj) {
        const menu = document.getElementById('owner-dropdown-menu');
        if (!menu) return;

        let badge = document.getElementById('dp-trial-days-pill');
        if (!badge) {
            badge = document.createElement('div');
            badge.id = 'dp-trial-days-pill';
            badge.style.cssText = 'margin:6px 10px; padding:7px 10px; background:#eff6ff; border:1px solid #bfdbfe; border-radius:8px; font-size:11px; font-weight:800; color:#1d4ed8; text-align:center;';
            menu.insertBefore(badge, menu.firstChild);
        }

        let nextText = '🛡️ Master Demo Account (Unlimited)';
        if (!isMainDemoAccount(cafeId)) {
            const sub = subObj || getLocalSub18(cafeId);
            if (sub?.expiresAt) {
                const daysLeft = Math.max(0, Math.ceil((Number(sub.expiresAt) - Date.now()) / DAY_MS));
                nextText = `⏳ ${sub.planName || 'Trial'}: ${daysLeft} days remaining`;
            } else {
                nextText = '⏳ 15-Day Free Trial Active';
            }
        }

        if (badge.textContent !== nextText) {
            badge.textContent = nextText;
        }
    }

    function evaluateSub18(cafeId, subObj) {
        if (isMainDemoAccount(cafeId)) {
            hideLockScreen18();
            updateControlPanelPlanBadge(cafeId, null);
            return;
        }
        if (!subObj) return;
        saveLocalSub18(cafeId, subObj);

        if (subObj.unlimited) {
            hideLockScreen18();
            return;
        }

        if (subObj.expiresAt && Date.now() > Number(subObj.expiresAt)) {
            showLockScreen18(cafeId, subObj);
        } else {
            hideLockScreen18();
            updateControlPanelPlanBadge(cafeId, subObj);
        }
    }

    function initTrialWatcher18(cafeId) {
        if (isMainDemoAccount(cafeId)) {
            updateControlPanelPlanBadge(cafeId, null);
            return;
        }

        const cached = getLocalSub18(cafeId);
        if (cached) evaluateSub18(cafeId, cached);

        if (typeof firebase !== 'undefined' && firebase.apps.length) {
            const subRef = firebase.database().ref(`tenants/${cafeId}/subscription`);
            subRef.on('value', snap => {
                if (snap.exists()) {
                    evaluateSub18(cafeId, snap.val());
                } else {
                    const newTrial = {
                        planName: '15-Day Free Trial',
                        startedAt: Date.now(),
                        expiresAt: Date.now() + (15 * DAY_MS),
                        unlimited: false
                    };
                    subRef.set(newTrial).catch(() => {});
                    evaluateSub18(cafeId, newTrial);
                }
            });
        }
    }

    async function setCafePlanDays(targetCafe, days, planName) {
        if (isMainDemoAccount(targetCafe)) {
            alert('Main demo account (dinepluspos) cannot be locked.');
            return;
        }
        const targetTime = days < 0 ? (Date.now() - 60000) : (Date.now() + days * DAY_MS);
        const payload = { planName, updatedAt: Date.now(), expiresAt: targetTime, unlimited: false };
        saveLocalSub18(targetCafe, payload);
        if (typeof firebase !== 'undefined' && firebase.apps.length) {
            await firebase.database().ref(`tenants/${targetCafe}/subscription`).set(payload).catch(() => {});
        }
        if (targetCafe === getActiveCafeId18()) {
            evaluateSub18(targetCafe, payload);
        }
    }

    // 2. Clean Klyntra Super-Admin Modal (Opens ONLY when you tap the corner crown icon)
    function openKlyntraSuperModal() {
        const existing = document.getElementById('dp-klyntra-super-modal');
        if (existing) {
            existing.remove();
            return;
        }

        const activeCafe = getActiveCafeId18();
        const modal = document.createElement('div');
        modal.id = 'dp-klyntra-super-modal';
        modal.style.cssText = 'position:fixed; inset:0; background:rgba(15,23,42,0.82); z-index:2147483647; display:flex; align-items:center; justify-content:center; padding:14px; font-family:system-ui,-apple-system,sans-serif; backdrop-filter:blur(4px);';

        modal.innerHTML = `
            <div style="background:#ffffff; width:100%; max-width:410px; max-height:88vh; overflow-y:auto; border-radius:20px; padding:20px 18px; box-shadow:0 25px 60px rgba(0,0,0,0.5);">
                <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:14px;">
                    <div style="display:flex; align-items:center; gap:8px;">
                        <span style="background:#0f172a; color:#38bdf8; width:32px; height:32px; border-radius:10px; display:inline-flex; align-items:center; justify-content:center; font-size:15px;">👑</span>
                        <div>
                            <div style="font-size:1rem; font-weight:900; color:#0f172a;">Klyntra Master Control</div>
                            <div style="font-size:11px; color:#64748b; font-weight:700;">Active ID: <span style="color:#0284c7;">${activeCafe}</span></div>
                        </div>
                    </div>
                    <button type="button" id="dp-close-klyntra-modal" style="border:none; background:#f1f5f9; width:32px; height:32px; border-radius:50%; font-weight:800; cursor:pointer; color:#475569;">✕</button>
                </div>

                <!-- Section A: Current Cafe Lock / Validity -->
                <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:14px; padding:12px; margin-bottom:14px;">
                    <div style="font-size:11px; font-weight:800; color:#475569; text-transform:uppercase; margin-bottom:8px;">
                        1. Current Outlet Subscription (${activeCafe})
                    </div>
                    <div style="display:grid; grid-template-columns:repeat(4,1fr); gap:6px; margin-bottom:8px;">
                        <button type="button" data-days="15" data-plan="15-Day Free Trial" style="background:#334155; color:#fff; border:none; padding:8px 4px; border-radius:8px; font-size:11.5px; font-weight:800; cursor:pointer;">+15d</button>
                        <button type="button" data-days="30" data-plan="Monthly Plan" style="background:#0284c7; color:#fff; border:none; padding:8px 4px; border-radius:8px; font-size:11.5px; font-weight:800; cursor:pointer;">+1M</button>
                        <button type="button" data-days="365" data-plan="1-Year Annual Plan" style="background:#16a34a; color:#fff; border:none; padding:8px 4px; border-radius:8px; font-size:11.5px; font-weight:800; cursor:pointer;">+1Y</button>
                        <button type="button" data-days="-1" data-plan="Trial / Plan" style="background:#dc2626; color:#fff; border:none; padding:8px 4px; border-radius:8px; font-size:11.5px; font-weight:800; cursor:pointer;">🔒 Lock</button>
                    </div>
                    <button type="button" id="dp-modal-copy-link" style="width:100%; background:#ffffff; color:#0f172a; border:1px solid #cbd5e1; padding:8px; border-radius:8px; font-size:12px; font-weight:800; cursor:pointer;">
                        📋 Copy Clean Link for ${activeCafe}
                    </button>
                </div>

                <!-- Section B: Create New Client POS -->
                <div style="background:#fff7ed; border:1px solid #fed7aa; border-radius:14px; padding:12px; margin-bottom:14px;">
                    <div style="font-size:11px; font-weight:800; color:#c2410c; text-transform:uppercase; margin-bottom:8px;">
                        2. Create New Client POS (15-Day Trial)
                    </div>
                    <input type="text" id="dp-nc-name" placeholder="e.g. Sweetopia Cafe"
                        style="width:100%; box-sizing:border-box; padding:9px 11px; border:1.5px solid #cbd5e1; border-radius:9px; font-size:13px; font-weight:700; margin-bottom:8px; background:#fff;">
                    <input type="text" id="dp-nc-id" placeholder="sweetopiacafe"
                        style="width:100%; box-sizing:border-box; padding:8px 11px; border:1.5px solid #e2e8f0; border-radius:9px; font-size:12.5px; font-weight:800; color:#0284c7; margin-bottom:8px; background:#f8fafc;">
                    <select id="dp-nc-mode" style="width:100%; box-sizing:border-box; padding:9px 11px; border:1.5px solid #cbd5e1; border-radius:9px; font-size:12.5px; font-weight:700; background:#fff; margin-bottom:10px;">
                        <option value="table">🍽️ Full Cafe Plan (With Tables)</option>
                        <option value="counter">🥡 Stall / Counter Plan (No Tables)</option>
                    </select>
                    <button type="button" id="dp-nc-submit"
                        style="width:100%; background:#f97316; color:#fff; border:none; padding:10px; border-radius:9px; font-size:13px; font-weight:800; cursor:pointer;">
                        🚀 Create &amp; Open Client POS
                    </button>
                </div>

                <!-- Section C: All Client Cafes List -->
                <div style="border:1px solid #e2e8f0; border-radius:14px; padding:12px;">
                    <div style="font-size:11px; font-weight:800; color:#475569; text-transform:uppercase; margin-bottom:8px;">
                        3. All Client Outlets (Live Status)
                    </div>
                    <div id="dp-all-tenants-list" style="font-size:12px; color:#64748b;">Loading outlets...</div>
                </div>
            </div>
        `;

        document.body.appendChild(modal);

        modal.querySelector('#dp-close-klyntra-modal').onclick = () => modal.remove();
        modal.onclick = (e) => { if (e.target === modal) modal.remove(); };

        // Current cafe quick plan buttons
        modal.querySelectorAll('button[data-days]').forEach(btn => {
            btn.onclick = async () => {
                const days = Number(btn.getAttribute('data-days'));
                const planName = btn.getAttribute('data-plan');
                await setCafePlanDays(activeCafe, days, planName);
                modal.remove();
            };
        });

        // Copy link button
        const copyBtn = modal.querySelector('#dp-modal-copy-link');
        copyBtn.onclick = async () => {
            const cleanUrl = `${getCleanBaseUrl()}?cafe=${encodeURIComponent(activeCafe)}`;
            try {
                await navigator.clipboard.writeText(cleanUrl);
                copyBtn.textContent = '✅ Link Copied!';
                setTimeout(() => { copyBtn.textContent = `📋 Copy Clean Link for ${activeCafe}`; }, 1800);
            } catch (e) {
                prompt('Copy Client Link:', cleanUrl);
            }
        };

        // Create New Client logic
        const nameInp = modal.querySelector('#dp-nc-name');
        const idInp = modal.querySelector('#dp-nc-id');
        const modeSel = modal.querySelector('#dp-nc-mode');
        const submitBtn = modal.querySelector('#dp-nc-submit');

        nameInp.addEventListener('input', () => {
            idInp.value = slugifyCafeName(nameInp.value);
        });

        submitBtn.onclick = async () => {
            const shopName = nameInp.value.trim();
            const cleanId = slugifyCafeName(idInp.value || shopName);

            if (!shopName || !cleanId) {
                alert('Please enter Shop / Cafe Name first!');
                return;
            }
            if (isMainDemoAccount(cleanId)) {
                alert('This ID is reserved for main demo.');
                return;
            }

            submitBtn.disabled = true;
            submitBtn.textContent = '⏳ Creating...';

            const settingsPayload = { cafeName: shopName, shopMode: modeSel.value };
            const subPayload = {
                planName: '15-Day Free Trial',
                startedAt: Date.now(),
                expiresAt: Date.now() + (15 * DAY_MS),
                unlimited: false
            };

            localStorage.setItem(`dinepulse_cp_settings_${cleanId}`, JSON.stringify(settingsPayload));
            localStorage.setItem(`dinepulse_sub_${cleanId}`, JSON.stringify(subPayload));

            if (typeof firebase !== 'undefined' && firebase.apps.length) {
                try {
                    await firebase.database().ref(`tenants/${cleanId}/settings`).update(settingsPayload);
                    await firebase.database().ref(`tenants/${cleanId}/subscription`).set(subPayload);
                } catch (e) {}
            }

            window.location.href = `${getCleanBaseUrl()}?cafe=${encodeURIComponent(cleanId)}`;
        };

        // Load all client outlets from Firebase
        const listEl = modal.querySelector('#dp-all-tenants-list');
        if (typeof firebase !== 'undefined' && firebase.apps.length) {
            firebase.database().ref('tenants').once('value').then(snap => {
                if (!snap.exists()) {
                    listEl.textContent = 'No client outlets created yet.';
                    return;
                }
                const data = snap.val() || {};
                const keys = Object.keys(data).filter(k => !isMainDemoAccount(k));
                if (!keys.length) {
                    listEl.textContent = 'No client outlets created yet.';
                    return;
                }
                listEl.innerHTML = keys.map(cid => {
                    const t = data[cid] || {};
                    const cname = t.settings?.cafeName || cid;
                    const exp = t.subscription?.expiresAt ? Number(t.subscription.expiresAt) : 0;
                    const daysLeft = exp ? Math.ceil((exp - Date.now()) / DAY_MS) : 15;
                    const isExpired = exp && Date.now() > exp;
                    const statusBadge = isExpired
                        ? `<span style="color:#dc2626; font-weight:800;">🔒 Locked</span>`
                        : `<span style="color:#16a34a; font-weight:800;">✅ ${daysLeft}d left</span>`;
                    return `
                        <div class="dp-tenant-row" style="display:flex; align-items:center; justify-content:space-between; gap:8px; padding:8px 0; border-bottom:1px solid #f1f5f9;">
                            <div style="min-width:0; flex:1;">
                                <div style="font-weight:800; color:#0f172a; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${cname}</div>
                                <div style="font-size:11px; color:#64748b;">ID: ${cid} • ${statusBadge}</div>
                            </div>
                            <div style="display:flex; align-items:center; gap:6px; flex-shrink:0;">
                                <a href="${getCleanBaseUrl()}?cafe=${encodeURIComponent(cid)}"
                                    style="background:#eff6ff; color:#1d4ed8; text-decoration:none; padding:5px 10px; border-radius:7px; font-size:11px; font-weight:800;">
                                    Open →
                                </a>
                                <button type="button" data-del-cafe="${cid}" data-del-name="${cname.replace(/"/g, '&quot;')}"
                                    title="Delete Outlet"
                                    style="background:#fee2e2; color:#dc2626; border:none; padding:5px 8px; border-radius:7px; font-size:11px; font-weight:800; cursor:pointer;">
                                    🗑️
                                </button>
                            </div>
                        </div>
                    `;
                }).join('');

                // 1-Click Delete for Rejected / Unwanted Client IDs
                listEl.querySelectorAll('button[data-del-cafe]').forEach(delBtn => {
                    delBtn.onclick = async () => {
                        const targetId = delBtn.getAttribute('data-del-cafe');
                        const targetName = delBtn.getAttribute('data-del-name') || targetId;
                        if (!targetId || isMainDemoAccount(targetId)) return;

                        if (!confirm(`Delete "${targetName}" (${targetId}) permanently?\n\nAa ID, login ane menu/sales data badhu delete thai jase.`)) {
                            return;
                        }

                        delBtn.disabled = true;
                        delBtn.textContent = '⏳';

                        try {
                            await firebase.database().ref(`tenants/${targetId}`).remove();
                            await firebase.database().ref(`cafes/${targetId}`).remove();
                        } catch (e) {}

                        localStorage.removeItem(`dinepulse_cp_settings_${targetId}`);
                        localStorage.removeItem(`dinepulse_sub_${targetId}`);

                        if (getActiveCafeId18() === targetId) {
                            window.location.href = `${getCleanBaseUrl()}?admin=klyntra`;
                            return;
                        }

                        const row = delBtn.closest('.dp-tenant-row');
                        if (row) row.remove();
                        if (!listEl.querySelector('.dp-tenant-row')) {
                            listEl.textContent = 'No client outlets created yet.';
                        }
                    };
                });
            }).catch(() => {
                listEl.textContent = 'Could not load outlets.';
            });
        } else {
            listEl.textContent = 'Offline mode.';
        }
    }

    // 3. Sleek Tiny Corner Crown Button (Never blocks Login or Renew buttons!)
    function mountCornerAdminTrigger() {
        if (!isKlyntraAdmin()) return;
        if (document.getElementById('dp-klyntra-corner-btn')) return;

        const btn = document.createElement('button');
        btn.id = 'dp-klyntra-corner-btn';
        btn.type = 'button';
        btn.title = 'Klyntra Master Control';
        btn.innerHTML = '👑';
        btn.style.cssText = 'position:fixed; bottom:14px; right:14px; width:42px; height:42px; border-radius:50%; background:#0f172a; color:#38bdf8; border:1.5px solid #38bdf8; font-size:17px; z-index:2147483645; cursor:pointer; box-shadow:0 8px 20px rgba(0,0,0,0.4); display:flex; align-items:center; justify-content:center; opacity:0.9;';
        btn.onclick = openKlyntraSuperModal;
        document.body.appendChild(btn);
    }

    const cafeId18 = getActiveCafeId18();
    initTrialWatcher18(cafeId18);
    setTimeout(() => {
        mountCornerAdminTrigger();
        updateControlPanelPlanBadge(getActiveCafeId18(), null);
    }, 350);

    setInterval(() => {
        updateControlPanelPlanBadge(getActiveCafeId18(), null);
    }, 1500);
})();

/* ==========================================================================
   PHASE 21 (FIXED): TOP-LEFT CLIENT BRANDING, LOGO UPLOAD & CLEAN CLIENT MENU
   ========================================================================== */
(function () {
    function getCafeId21() {
        const params = new URLSearchParams(window.location.search);
        return params.get('cafe') ||
               sessionStorage.getItem('dinepulse_active_cafe_id') ||
               localStorage.getItem('dinepulse_last_cafe_id') ||
               'dinepluspos';
    }

    function isMainDemo21(cafeId) {
        const id = (cafeId || '').toLowerCase().trim();
        return !id || id === 'dinepluspos' || id === 'demo' || id === 'dinepulse_default';
    }

    function getCafeSettings21(cafeId) {
        try {
            return JSON.parse(localStorage.getItem(`dinepulse_cp_settings_${cafeId}`) || '{}') || {};
        } catch (e) {
            return {};
        }
    }

    function saveCafeSettings21(cafeId, patch) {
        const current = getCafeSettings21(cafeId);
        const updated = Object.assign({}, current, patch);
        localStorage.setItem(`dinepulse_cp_settings_${cafeId}`, JSON.stringify(updated));
        if (typeof firebase !== 'undefined' && firebase.apps.length) {
            firebase.database().ref(`tenants/${cafeId}/settings`).update(patch).catch(() => {});
        }
        return updated;
    }

    function compressLogoFile21(file, callback) {
        const reader = new FileReader();
        reader.onload = function (e) {
            const img = new Image();
            img.onload = function () {
                const canvas = document.createElement('canvas');
                const size = 160;
                canvas.width = size;
                canvas.height = size;
                const ctx = canvas.getContext('2d');
                const minSide = Math.min(img.width, img.height);
                const sx = (img.width - minSide) / 2;
                const sy = (img.height - minSide) / 2;
                ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
                callback(canvas.toDataURL('image/png', 0.88));
            };
            img.src = e.target.result;
        };
        reader.readAsDataURL(file);
    }

    // Automatically find the exact top-left navbar brand container regardless of class name
    function findTopLeftBrandContainer() {
        const marked = document.querySelector('[data-dp-topleft-brand="1"]');
        if (marked) return marked;

        const candidates = Array.from(document.querySelectorAll('header a, header div, nav a, nav div, [class*="nav"] a, [class*="nav"] div, [class*="header"] a, [class*="header"] div'));
        for (const el of candidates) {
            const rect = el.getBoundingClientRect();
            if (rect.top >= 0 && rect.top < 80 && rect.left >= 0 && rect.left < 220 &&
                rect.width > 50 && rect.width < 320 && rect.height > 20 && rect.height < 85) {
                const txt = (el.textContent || '').trim();
                const hasMedia = el.querySelector('img, svg, i');
                if (hasMedia && txt.includes('DinePlus')) {
                    el.setAttribute('data-dp-topleft-brand', '1');
                    return el;
                }
            }
        }
        return null;
    }

    function getLiveCafeName21(cafeId, settings) {
        const menu = document.getElementById('owner-dropdown-menu');
        if (menu) {
            const cpNameInput = Array.from(menu.querySelectorAll('input')).find(inp => {
                const lbl = inp.previousElementSibling?.textContent || '';
                return lbl.toLowerCase().includes('cafe brand name');
            });
            if (cpNameInput && cpNameInput.value.trim()) {
                return cpNameInput.value.trim();
            }
        }
        if (settings.cafeName && settings.cafeName.trim()) {
            return settings.cafeName.trim();
        }
        return cafeId;
    }

    // 1. Replace Top-Left Navbar Logo & Name with Client Cafe's Logo & Name
    function applyDynamicNavbarBranding21() {
        const cafeId = getCafeId21();
        if (isMainDemo21(cafeId)) return; // Keep DinePlus POS on main demo account

        const brandBox = findTopLeftBrandContainer();
        if (!brandBox) return;

        const settings = getCafeSettings21(cafeId);
        const liveCafeName = getLiveCafeName21(cafeId, settings);
        const customLogo = settings.cafeLogo || '';

        const renderKey = `${cafeId}|${liveCafeName}|${customLogo.slice(0, 32)}`;
        if (brandBox.dataset.renderedKey === renderKey) return;
        brandBox.dataset.renderedKey = renderKey;

        const initials = liveCafeName.slice(0, 2).toUpperCase();
        const logoHtml = customLogo
            ? `<img src="${customLogo}" alt="${liveCafeName}" style="width:36px; height:36px; border-radius:10px; object-fit:cover; border:1.5px solid rgba(255,255,255,0.22); flex-shrink:0;">`
            : `<span style="display:inline-flex; width:36px; height:36px; border-radius:10px; background:linear-gradient(135deg,#f97316,#ea580c); color:#fff; align-items:center; justify-content:center; font-weight:900; font-size:14px; flex-shrink:0;">${initials}</span>`;

        brandBox.style.display = 'inline-flex';
        brandBox.style.alignItems = 'center';
        brandBox.style.gap = '10px';
        brandBox.innerHTML = `
            ${logoHtml}
            <span style="color:#ffffff; font-weight:800; font-size:1.05rem; max-width:190px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">
                ${liveCafeName}
            </span>
        `;
    }

    // 2. Add Cafe Logo Uploader inside Control Panel
    function injectCafeLogoUploader21() {
        const menu = document.getElementById('owner-dropdown-menu');
        if (!menu || menu.querySelector('#dp-cafe-logo-uploader')) return;

        const cpNameInput = Array.from(menu.querySelectorAll('input')).find(inp => {
            const lbl = inp.previousElementSibling?.textContent || '';
            return lbl.toLowerCase().includes('cafe brand name');
        });
        if (!cpNameInput) return;

        const cafeId = getCafeId21();
        const settings = getCafeSettings21(cafeId);

        const box = document.createElement('div');
        box.id = 'dp-cafe-logo-uploader';
        box.style.cssText = 'margin:10px 0 12px; padding:10px; background:#f8fafc; border:1px dashed #cbd5e1; border-radius:10px;';
        box.innerHTML = `
            <label style="display:block; font-size:11.5px; font-weight:800; color:#334155; margin-bottom:6px;">
                🖼️ Cafe Logo (Shown in Top-Left Navbar)
            </label>
            <div style="display:flex; align-items:center; gap:10px;">
                <img id="dp-cp-logo-preview" src="${settings.cafeLogo || ''}"
                    style="width:42px; height:42px; border-radius:10px; object-fit:cover; border:1px solid #cbd5e1; background:#fff; display:${settings.cafeLogo ? 'block' : 'none'};">
                <label style="flex:1; background:#0f172a; color:#fff; text-align:center; padding:8px 10px; border-radius:8px; font-size:12px; font-weight:700; cursor:pointer;">
                    📤 Upload Cafe Logo
                    <input type="file" id="dp-cp-logo-file" accept="image/*" style="display:none;">
                </label>
                <button type="button" id="dp-cp-logo-clear"
                    style="background:#fee2e2; color:#dc2626; border:none; padding:8px 9px; border-radius:8px; font-size:11.5px; font-weight:800; cursor:pointer; display:${settings.cafeLogo ? 'inline-block' : 'none'};">
                    ✕
                </button>
            </div>
        `;

        cpNameInput.insertAdjacentElement('afterend', box);

        const fileInp = box.querySelector('#dp-cp-logo-file');
        const previewImg = box.querySelector('#dp-cp-logo-preview');
        const clearBtn = box.querySelector('#dp-cp-logo-clear');

        fileInp.onchange = function () {
            const file = fileInp.files && fileInp.files[0];
            if (!file) return;
            compressLogoFile21(file, (dataUrl) => {
                const cid = getCafeId21();
                saveCafeSettings21(cid, { cafeLogo: dataUrl });
                previewImg.src = dataUrl;
                previewImg.style.display = 'block';
                clearBtn.style.display = 'inline-block';
                const brandBox = findTopLeftBrandContainer();
                if (brandBox) brandBox.dataset.renderedKey = '';
                applyDynamicNavbarBranding21();
            });
        };

        clearBtn.onclick = function () {
            const cid = getCafeId21();
            saveCafeSettings21(cid, { cafeLogo: '' });
            previewImg.src = '';
            previewImg.style.display = 'none';
            clearBtn.style.display = 'none';
            const brandBox = findTopLeftBrandContainer();
            if (brandBox) brandBox.dataset.renderedKey = '';
            applyDynamicNavbarBranding21();
        };
    }

    // 3. Replace "Reset All Demo Data" -> "Reset All Store Data" ONLY on Client Accounts
    function cleanDemoLabelsForClients21() {
        const cafeId = getCafeId21();
        if (isMainDemo21(cafeId)) return; // Main demo keeps "Reset All Demo Data"

        const menu = document.getElementById('owner-dropdown-menu');
        if (!menu) return;

        const walker = document.createTreeWalker(menu, NodeFilter.SHOW_TEXT, null, false);
        let node;
        while ((node = walker.nextNode())) {
            if (node.nodeValue && node.nodeValue.includes('Reset All Demo Data')) {
                node.nodeValue = node.nodeValue.replace('Reset All Demo Data', 'Reset All Store Data');
            }
        }
    }

    // 4. Sync client cafeName & cafeLogo from Firebase across devices
    let watchedCafe21 = '';
    function syncFirebaseBranding21() {
        const cid = getCafeId21();
        if (!cid || isMainDemo21(cid) || cid === watchedCafe21) return;
        watchedCafe21 = cid;

        if (typeof firebase !== 'undefined' && firebase.apps.length) {
            firebase.database().ref(`tenants/${cid}/settings`).on('value', snap => {
                if (snap.exists()) {
                    const val = snap.val();
                    const cur = getCafeSettings21(cid);
                    localStorage.setItem(`dinepulse_cp_settings_${cid}`, JSON.stringify(Object.assign({}, cur, val)));
                    const brandBox = findTopLeftBrandContainer();
                    if (brandBox) brandBox.dataset.renderedKey = '';
                    applyDynamicNavbarBranding21();
                }
            });

            // Also check base cafe profile node if cafeName was saved there during signup
            firebase.database().ref(`cafes/${cid}`).once('value').then(snap => {
                if (snap.exists()) {
                    const val = snap.val() || {};
                    const foundName = val.cafeName || val.name || val.brandName;
                    if (foundName) {
                        const cur = getCafeSettings21(cid);
                        if (!cur.cafeName) {
                            cur.cafeName = foundName;
                            localStorage.setItem(`dinepulse_cp_settings_${cid}`, JSON.stringify(cur));
                            const brandBox = findTopLeftBrandContainer();
                            if (brandBox) brandBox.dataset.renderedKey = '';
                            applyDynamicNavbarBranding21();
                        }
                    }
                }
            }).catch(() => {});
        }
    }

    setInterval(() => {
        syncFirebaseBranding21();
        applyDynamicNavbarBranding21();
        injectCafeLogoUploader21();
        cleanDemoLabelsForClients21();
    }, 500);
})();

/* ==========================================================================
   PHASE 22 (V5): CLEAN URL GUARD + PERMANENT OUTLET DELETE + STANDALONE ICON
   ========================================================================== */
(function () {
    let deferredInstallPrompt22 = null;
    const REAL_PNG_ICON = 'accest/dineplus-app-icon.png';

    // 1. Keep Main URL & ?admin=klyntra Clean (Never auto-inject old ?cafe=bunny2571)
    (function sanitizeStartupUrl22() {
        const url = new URL(window.location.href);
        const urlCafe = (url.searchParams.get('cafe') || '').toLowerCase().trim();
        const deletedList = getDeletedCafes22();

        // If URL has a deleted cafe ID, strip it immediately
        if (urlCafe && deletedList.includes(urlCafe)) {
            url.searchParams.delete('cafe');
            window.history.replaceState({}, '', url.toString());
            localStorage.removeItem('dinepulse_last_cafe_id');
            sessionStorage.removeItem('dinepulse_active_cafe_id');
            return;
        }

        // If opened via clean root URL or ?admin=klyntra without ?cafe=, clear stale client session
        if (!urlCafe) {
            localStorage.removeItem('dinepulse_last_cafe_id');
            sessionStorage.removeItem('dinepulse_active_cafe_id');
        }
    })();

    function getDeletedCafes22() {
        try {
            return JSON.parse(localStorage.getItem('dinepulse_deleted_ids') || '[]') || [];
        } catch (e) {
            return [];
        }
    }

    function markCafeDeleted22(cid) {
        const id = (cid || '').toLowerCase().trim();
        if (!id || id === 'dinepluspos' || id === 'demo') return;
        const list = getDeletedCafes22();
        if (!list.includes(id)) {
            list.push(id);
            localStorage.setItem('dinepulse_deleted_ids', JSON.stringify(list));
        }
        // Clear all local traces of this outlet
        localStorage.removeItem(`dinepulse_cp_settings_${id}`);
        localStorage.removeItem(`dinepulse_sub_${id}`);
        localStorage.removeItem(`dinepulse_pwd_${id}`);
        localStorage.removeItem(`dinepulse_raw_${id}`);
        if (localStorage.getItem('dinepulse_last_cafe_id') === id) {
            localStorage.removeItem('dinepulse_last_cafe_id');
        }
        if (sessionStorage.getItem('dinepulse_active_cafe_id') === id) {
            sessionStorage.removeItem('dinepulse_active_cafe_id');
        }
    }

    // Register Service Worker for standalone Home Screen icon
    if ('serviceWorker' in navigator) {
        window.addEventListener('load', () => {
            navigator.serviceWorker.register('./sw.js').catch(() => {});
        });
    }

    window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        deferredInstallPrompt22 = e;
    });

    function getCafeId22() {
        const params = new URLSearchParams(window.location.search);
        const urlCafe = (params.get('cafe') || '').trim();
        if (urlCafe && !getDeletedCafes22().includes(urlCafe.toLowerCase())) {
            return urlCafe;
        }
        return 'dinepluspos';
    }

    function setHeadLink(rel, href, type) {
        let link = document.querySelector(`link[rel="${rel}"]`);
        if (!link) {
            link = document.createElement('link');
            link.rel = rel;
            document.head.appendChild(link);
        }
        if (type) link.type = type;
        if (link.href !== href) link.href = href;
    }

    let lastAppliedAppKey = '';
    function syncDinePlusAppIconAndMeta() {
        const cafeId = getCafeId22();
        const iconAbsUrl = new URL(REAL_PNG_ICON, window.location.href).href;
        const manifestAbsUrl = new URL('manifest.json', window.location.href).href;
        const key = `${cafeId}|${manifestAbsUrl}`;
        if (key === lastAppliedAppKey) return;
        lastAppliedAppKey = key;

        document.title = 'DinePlus POS';
        setHeadLink('icon', iconAbsUrl, 'image/png');
        setHeadLink('apple-touch-icon', iconAbsUrl);
        setHeadLink('manifest', manifestAbsUrl);
    }

    // Permanent 1-Click Delete Interceptor for Klyntra Master Control
    document.addEventListener('click', async function (e) {
        const delBtn = e.target.closest('button[data-del-cafe]');
        if (!delBtn) return;

        e.preventDefault();
        e.stopImmediatePropagation();

        const targetId = (delBtn.getAttribute('data-del-cafe') || '').toLowerCase().trim();
        const targetName = delBtn.getAttribute('data-del-name') || targetId;
        if (!targetId || targetId === 'dinepluspos' || targetId === 'demo') return;

        if (!confirm(`Delete "${targetName}" (${targetId}) permanently?\n\nAa ID ane teno badho data kayam mate delete thai jase.`)) {
            return;
        }

        delBtn.disabled = true;
        delBtn.textContent = '⏳';

        markCafeDeleted22(targetId);

        if (typeof firebase !== 'undefined' && firebase.apps.length) {
            try {
                await firebase.database().ref(`klyntra_deleted_tenants/${targetId}`).set(true);
                await firebase.database().ref(`tenants/${targetId}`).remove();
                await firebase.database().ref(`cafes/${targetId}`).remove();
            } catch (err) {}
        }

        const row = delBtn.closest('.dp-tenant-row');
        if (row) row.remove();

        // If deleted ID was open in URL, clean URL immediately so it never recreates
        const url = new URL(window.location.href);
        if ((url.searchParams.get('cafe') || '').toLowerCase() === targetId) {
            url.searchParams.delete('cafe');
            window.location.href = url.toString();
        }
    }, true);

    // Auto-purge any previously deleted IDs if stale background code tries to recreate them
    let purgedOnce22 = false;
    function purgeDeletedTenantsInBackground22() {
        if (purgedOnce22 || typeof firebase === 'undefined' || !firebase.apps.length) return;
        purgedOnce22 = true;

        const localDeleted = getDeletedCafes22();
        firebase.database().ref('klyntra_deleted_tenants').once('value').then(snap => {
            const cloudDeleted = snap.exists() ? Object.keys(snap.val() || {}) : [];
            const allDeleted = Array.from(new Set([...localDeleted, ...cloudDeleted]));
            localStorage.setItem('dinepulse_deleted_ids', JSON.stringify(allDeleted));

            allDeleted.forEach(cid => {
                if (cid && cid !== 'dinepluspos' && cid !== 'demo') {
                    firebase.database().ref(`tenants/${cid}`).remove().catch(() => {});
                    firebase.database().ref(`cafes/${cid}`).remove().catch(() => {});
                }
            });
        }).catch(() => {});
    }

    // Prevent middle body collapse so footer stays at bottom
    function preventLayoutCollapse22() {
        const footer = document.querySelector('footer, .dp-footer');
        if (!footer) return;

        const mainWrap = document.querySelector('main') || footer.previousElementSibling;
        if (mainWrap && mainWrap.tagName !== 'HEADER' && mainWrap.tagName !== 'NAV') {
            mainWrap.style.minHeight = '72vh';
        }

        const footerTop = footer.getBoundingClientRect().top;
        if (footerTop > 0 && footerTop < 250) {
            const tabBtns = Array.from(document.querySelectorAll('button, a')).filter(el => {
                const t = (el.textContent || '').trim();
                return t === 'Customer Menu' || t === 'Menu' || t === 'Owner Dashboard' || t === 'Inventory';
            });
            if (tabBtns.length > 0) tabBtns[0].click();
        }
    }

    function openAppIconGuideModal() {
        if (document.getElementById('dp-app-icon-modal')) return;

        const cafeId = getCafeId22();
        const modal = document.createElement('div');
        modal.id = 'dp-app-icon-modal';
        modal.style.cssText = 'position:fixed; inset:0; background:rgba(15,23,42,0.85); z-index:2147483647; display:flex; align-items:center; justify-content:center; padding:16px; font-family:system-ui,-apple-system,sans-serif; backdrop-filter:blur(4px);';

        modal.innerHTML = `
            <div style="background:#ffffff; width:100%; max-width:370px; border-radius:20px; padding:22px 20px; text-align:center; box-shadow:0 24px 55px rgba(0,0,0,0.45);">
                <div style="font-size:11px; font-weight:800; color:#0284c7; text-transform:uppercase; letter-spacing:0.5px; margin-bottom:10px;">
                    Home Screen App Icon
                </div>
                <div style="display:inline-flex; flex-direction:column; align-items:center; background:#f8fafc; border:1px solid #e2e8f0; padding:14px 24px; border-radius:16px; margin-bottom:10px;">
                    <img src="${REAL_PNG_ICON}" alt="DinePlus POS"
                        style="width:64px; height:64px; border-radius:16px; object-fit:cover; box-shadow:0 6px 16px rgba(0,0,0,0.18); margin-bottom:8px;">
                    <span style="font-size:13px; font-weight:800; color:#0f172a;">DinePlus POS</span>
                </div>
                <div style="font-size:11.5px; color:#64748b; font-weight:700; margin-bottom:12px;">
                    Linked Outlet ID: <span style="color:#0f172a;">${cafeId}</span>
                </div>
                <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:12px; padding:12px; text-align:left; font-size:12.5px; color:#334155; line-height:1.6; margin-bottom:14px;">
                    <div style="margin-bottom:6px;"><strong>📱 Android (Chrome):</strong><br>
                    Upar <strong>⋮ (3 dots)</strong> dabavo → <strong>Add to Home screen</strong> → <strong>Install</strong> dabavo.</div>
                    <div><strong>🍏 iPhone (Safari):</strong><br>
                    Niche <strong>Share (⬆️)</strong> dabavo → <strong>Add to Home Screen</strong> → <strong>Add</strong> karo.</div>
                </div>
                ${deferredInstallPrompt22 ? `
                    <button type="button" id="dp-direct-pwa-install" style="width:100%; background:#16a34a; color:#fff; border:none; padding:11px; border-radius:10px; font-size:13.5px; font-weight:800; cursor:pointer; margin-bottom:8px;">
                        ⚡ Install DinePlus POS App
                    </button>
                ` : ''}
                <button type="button" id="dp-close-app-guide" style="width:100%; background:#0f172a; color:#fff; border:none; padding:11px; border-radius:10px; font-size:13px; font-weight:800; cursor:pointer;">
                    Done
                </button>
            </div>
        `;

        document.body.appendChild(modal);
        modal.querySelector('#dp-close-app-guide').onclick = () => modal.remove();
        modal.onclick = (e) => { if (e.target === modal) modal.remove(); };

        const directBtn = modal.querySelector('#dp-direct-pwa-install');
        if (directBtn && deferredInstallPrompt22) {
            directBtn.onclick = async () => {
                deferredInstallPrompt22.prompt();
                await deferredInstallPrompt22.userChoice;
                deferredInstallPrompt22 = null;
                modal.remove();
            };
        }
    }

    function injectInstallAppButton() {
        const menu = document.getElementById('owner-dropdown-menu');
        if (!menu || menu.querySelector('#dp-install-app-btn')) return;

        const btn = document.createElement('button');
        btn.id = 'dp-install-app-btn';
        btn.type = 'button';
        btn.style.cssText = 'width:100%; text-align:left; background:#eff6ff; color:#1d4ed8; border:1px solid #bfdbfe; padding:10px 12px; border-radius:10px; font-size:13px; font-weight:800; cursor:pointer; margin-top:8px; display:flex; align-items:center; gap:8px;';
        btn.innerHTML = `<span>📲</span> <span>Create App Icon on Phone</span>`;
        btn.onclick = openAppIconGuideModal;

        menu.appendChild(btn);
    }

    setInterval(() => {
        syncDinePlusAppIconAndMeta();
        purgeDeletedTenantsInBackground22();
        injectInstallAppButton();
        preventLayoutCollapse22();
    }, 600);
})();

/* ==========================================================================
   PHASE 23: RAW MATERIAL INVENTORY + MASTER PASSWORD + FORGOT PASSWORD
   ========================================================================== */
(function () {
    function getCafeId24() {
        const params = new URLSearchParams(window.location.search);
        return params.get('cafe') ||
               sessionStorage.getItem('dinepulse_active_cafe_id') ||
               localStorage.getItem('dinepulse_last_cafe_id') ||
               'dinepluspos';
    }

    function saveClientPassword24(cafeId, newPass) {
        const cid = (cafeId || '').toLowerCase().trim();
        const pwd = (newPass || '').trim();
        if (!cid || !pwd) return;

        // Save in localStorage auth records
        localStorage.setItem(`dinepulse_pwd_${cid}`, pwd);
        try {
            const cafesMap = JSON.parse(localStorage.getItem('dinepulse_cafes') || '{}');
            if (!cafesMap[cid]) cafesMap[cid] = { id: cid, cafeName: cid };
            cafesMap[cid].password = pwd;
            localStorage.setItem('dinepulse_cafes', JSON.stringify(cafesMap));
        } catch (e) {}

        // Save in Firebase so client can login from any mobile/laptop
        if (typeof firebase !== 'undefined' && firebase.apps.length) {
            firebase.database().ref(`cafes/${cid}`).update({ password: pwd }).catch(() => {});
            firebase.database().ref(`tenants/${cid}/auth`).update({ password: pwd }).catch(() => {});
        }
    }

    /* ----------------------------------------------------------------------
       1. POINT 2: RAW MATERIAL / KITCHEN STOCK SECTION INSIDE INVENTORY
       ---------------------------------------------------------------------- */
    let rawMaterialsCache24 = {};
    let watchedRawCafe24 = '';

    function loadRawMaterials24(cid) {
        try {
            rawMaterialsCache24[cid] = JSON.parse(localStorage.getItem(`dinepulse_raw_${cid}`) || '[]') || [];
        } catch (e) {
            rawMaterialsCache24[cid] = [];
        }

        if (cid !== watchedRawCafe24 && typeof firebase !== 'undefined' && firebase.apps.length) {
            watchedRawCafe24 = cid;
            firebase.database().ref(`tenants/${cid}/rawMaterials`).on('value', snap => {
                if (snap.exists()) {
                    const val = snap.val();
                    const list = Array.isArray(val) ? val : Object.values(val || {});
                    rawMaterialsCache24[cid] = list.filter(Boolean);
                    localStorage.setItem(`dinepulse_raw_${cid}`, JSON.stringify(rawMaterialsCache24[cid]));
                    renderRawMaterialsList24();
                }
            });
        }
    }

    function saveRawMaterials24(cid, list) {
        rawMaterialsCache24[cid] = list;
        localStorage.setItem(`dinepulse_raw_${cid}`, JSON.stringify(list));
        if (typeof firebase !== 'undefined' && firebase.apps.length) {
            firebase.database().ref(`tenants/${cid}/rawMaterials`).set(list).catch(() => {});
        }
        renderRawMaterialsList24();
    }

    function renderRawMaterialsList24() {
        const listBox = document.getElementById('dp-raw-mat-list');
        if (!listBox) return;

        const cid = getCafeId24();
        const items = rawMaterialsCache24[cid] || [];

        if (!items.length) {
            listBox.innerHTML = `<div style="text-align:center; padding:16px; color:#64748b; font-size:12.5px;">No raw materials added yet. Add Milk, Coffee, Cheese, Cups, etc. above.</div>`;
            return;
        }

        listBox.innerHTML = items.map((item, idx) => {
            const qty = Number(item.qty) || 0;
            const alertLvl = Number(item.minAlert) || 0;
            const isOut = qty <= 0;
            const isLow = !isOut && qty <= alertLvl;
            const badge = isOut
                ? `<span style="background:#fee2e2; color:#dc2626; padding:2px 7px; border-radius:6px; font-size:10.5px; font-weight:800;">OUT OF STOCK</span>`
                : isLow
                    ? `<span style="background:#fef3c7; color:#d97706; padding:2px 7px; border-radius:6px; font-size:10.5px; font-weight:800;">LOW STOCK</span>`
                    : `<span style="background:#dcfce7; color:#15803d; padding:2px 7px; border-radius:6px; font-size:10.5px; font-weight:800;">IN STOCK</span>`;

            return `
                <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; padding:10px 0; border-bottom:1px solid #f1f5f9;">
                    <div style="min-width:0; flex:1;">
                        <div style="font-weight:800; color:#0f172a; font-size:13.5px;">${item.name}</div>
                        <div style="font-size:11.5px; color:#64748b; margin-top:2px;">
                            Stock: <strong style="color:#0f172a;">${qty} ${item.unit}</strong> • ${badge}
                        </div>
                    </div>
                    <div style="display:flex; align-items:center; gap:5px; flex-shrink:0;">
                        <button type="button" data-raw-act="dec" data-idx="${idx}" style="width:28px; height:28px; border-radius:7px; border:1px solid #cbd5e1; background:#f8fafc; font-weight:900; cursor:pointer;">-</button>
                        <button type="button" data-raw-act="inc" data-idx="${idx}" style="width:28px; height:28px; border-radius:7px; border:1px solid #cbd5e1; background:#f8fafc; font-weight:900; cursor:pointer;">+</button>
                        <button type="button" data-raw-act="del" data-idx="${idx}" style="width:28px; height:28px; border-radius:7px; border:none; background:#fee2e2; color:#dc2626; font-weight:800; cursor:pointer;">✕</button>
                    </div>
                </div>
            `;
        }).join('');

        listBox.querySelectorAll('button[data-raw-act]').forEach(btn => {
            btn.onclick = () => {
                const idx = Number(btn.getAttribute('data-idx'));
                const act = btn.getAttribute('data-raw-act');
                const arr = [...(rawMaterialsCache24[cid] || [])];
                if (!arr[idx]) return;
                if (act === 'inc') arr[idx].qty = Math.round((Number(arr[idx].qty) + 1) * 100) / 100;
                if (act === 'dec') arr[idx].qty = Math.max(0, Math.round((Number(arr[idx].qty) - 1) * 100) / 100);
                if (act === 'del') {
                    if (!confirm(`Remove "${arr[idx].name}" from raw materials?`)) return;
                    arr.splice(idx, 1);
                }
                saveRawMaterials24(cid, arr);
            };
        });
    }

    function injectRawMaterialInventory24() {
        if (document.getElementById('dp-raw-material-section')) return;

        // Locate the "Menu & Stock Inventory" heading
        const headings = Array.from(document.querySelectorAll('h1, h2, h3'));
        const invHeading = headings.find(h => (h.textContent || '').includes('Menu & Stock Inventory'));
        if (!invHeading) return;

        const container = invHeading.parentElement;
        if (!container) return;

        const cid = getCafeId24();
        loadRawMaterials24(cid);

        const card = document.createElement('div');
        card.id = 'dp-raw-material-section';
        card.style.cssText = 'background:#ffffff; border:1px solid #e2e8f0; border-radius:18px; padding:18px 16px; margin:18px 0; box-shadow:0 4px 14px rgba(15,23,42,0.05); font-family:system-ui,-apple-system,sans-serif;';
        card.innerHTML = `
            <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:6px;">
                <h3 style="margin:0; font-size:17px; font-weight:900; color:#0f172a;">🧂 Raw Material / Kitchen Stock</h3>
                <span style="background:#eff6ff; color:#1d4ed8; font-size:11px; font-weight:800; padding:3px 9px; border-radius:999px;">Kitchen Inventory</span>
            </div>
            <p style="margin:0 0 12px; font-size:12.5px; color:#64748b;">Track Milk, Coffee Beans, Cheese, Sauces & Packaging separately from menu items.</p>

            <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px; margin-bottom:12px; background:#f8fafc; padding:10px; border-radius:12px; border:1px solid #e2e8f0;">
                <input id="dp-raw-name" type="text" placeholder="Material (e.g. Milk, Cheese)"
                    style="grid-column:span 2; padding:9px 11px; border:1px solid #cbd5e1; border-radius:9px; font-size:13px;">
                <input id="dp-raw-qty" type="number" step="0.5" placeholder="Stock Qty (e.g. 10)"
                    style="padding:9px 11px; border:1px solid #cbd5e1; border-radius:9px; font-size:13px;">
                <select id="dp-raw-unit" style="padding:9px 11px; border:1px solid #cbd5e1; border-radius:9px; font-size:13px; background:#fff;">
                    <option value="kg">kg (Kilogram)</option>
                    <option value="gm">gm (Grams)</option>
                    <option value="L">L (Litre)</option>
                    <option value="ml">ml</option>
                    <option value="pcs">pcs (Pieces)</option>
                    <option value="pkt">pkt (Packets)</option>
                </select>
                <input id="dp-raw-alert" type="number" step="0.5" placeholder="Low Alert Qty (e.g. 2)"
                    style="padding:9px 11px; border:1px solid #cbd5e1; border-radius:9px; font-size:13px;">
                <button id="dp-raw-add-btn" type="button"
                    style="background:#0f172a; color:#fff; border:none; border-radius:9px; font-size:13px; font-weight:800; cursor:pointer; padding:9px;">
                    + Add Material
                </button>
            </div>

            <div id="dp-raw-mat-list"></div>
        `;

        container.appendChild(card);
        renderRawMaterialsList24();

        card.querySelector('#dp-raw-add-btn').onclick = () => {
            const nameEl = card.querySelector('#dp-raw-name');
            const qtyEl = card.querySelector('#dp-raw-qty');
            const unitEl = card.querySelector('#dp-raw-unit');
            const alertEl = card.querySelector('#dp-raw-alert');

            const name = nameEl.value.trim();
            const qty = parseFloat(qtyEl.value);
            if (!name || isNaN(qty)) {
                alert('Please enter Material Name and Stock Quantity.');
                return;
            }
            const curCid = getCafeId24();
            const list = [...(rawMaterialsCache24[curCid] || [])];
            list.push({
                name,
                qty,
                unit: unitEl.value || 'kg',
                minAlert: parseFloat(alertEl.value) || 2
            });
            saveRawMaterials24(curCid, list);
            nameEl.value = '';
            qtyEl.value = '';
            alertEl.value = '';
        };
    }

    /* ----------------------------------------------------------------------
       2. POINT 3: ADD CLIENT PASSWORD FIELD IN KLYNTRA MASTER CONTROL
       ---------------------------------------------------------------------- */
    function enhanceKlyntraMasterModal24() {
        const createBtn = Array.from(document.querySelectorAll('button')).find(b =>
            (b.textContent || '').includes('Create & Open Client POS')
        );
        if (!createBtn || document.getElementById('dp-mc-password-wrap')) return;

        const parentBox = createBtn.parentElement;
        if (!parentBox) return;

        // Inject Password field right above "Create & Open Client POS"
        const pwdWrap = document.createElement('div');
        pwdWrap.id = 'dp-mc-password-wrap';
        pwdWrap.style.cssText = 'margin-bottom:10px;';
        pwdWrap.innerHTML = `
            <input id="dp-mc-client-pass" type="text" placeholder="Set Client Login Password (e.g. 1234)"
                style="width:100%; box-sizing:border-box; padding:10px 12px; border:1.5px solid #fdba74; border-radius:10px; font-size:13.5px; font-weight:700; background:#fff; color:#0f172a;">
        `;
        createBtn.insertAdjacentElement('beforebegin', pwdWrap);

        // Capture ID & Password on click
        createBtn.addEventListener('click', () => {
            const inputs = Array.from(parentBox.querySelectorAll('input'));
            const idInput = inputs.find(i => i.id !== 'dp-mc-client-pass' && (i.placeholder || '').toLowerCase().includes('sweetopiacafe'));
            const passInput = document.getElementById('dp-mc-client-pass');

            const newId = (idInput?.value || '').toLowerCase().replace(/[^a-z0-9]/g, '');
            const chosenPass = (passInput?.value || '').trim() || '1234';

            if (newId) {
                saveClientPassword24(newId, chosenPass);
                alert(`✅ Client Created!\n\nCafe User ID: ${newId}\nPassword: ${chosenPass}\n\nShare this ID & Password with the cafe owner.`);
            }
        }, true);

        // Also allow changing password for the currently active outlet in Section 1
        const activeCid = getCafeId24();
        if (activeCid && activeCid !== 'dinepluspos') {
            const curPass = localStorage.getItem(`dinepulse_pwd_${activeCid}`) || '';
            const resetBar = document.createElement('div');
            resetBar.style.cssText = 'margin-top:8px; display:flex; gap:6px;';
            resetBar.innerHTML = `
                <input id="dp-mc-edit-pass" type="text" value="${curPass}" placeholder="Set / Reset Password for ${activeCid}"
                    style="flex:1; padding:7px 10px; border:1px solid #cbd5e1; border-radius:8px; font-size:12px;">
                <button id="dp-mc-save-pass" type="button"
                    style="background:#0f172a; color:#fff; border:none; padding:7px 11px; border-radius:8px; font-size:11.5px; font-weight:800; cursor:pointer;">
                    Save Pass
                </button>
            `;
            pwdWrap.parentElement.parentElement.insertBefore(resetBar, pwdWrap.parentElement);

            resetBar.querySelector('#dp-mc-save-pass').onclick = () => {
                const p = resetBar.querySelector('#dp-mc-edit-pass').value.trim();
                if (!p) return alert('Enter a new password first.');
                saveClientPassword24(activeCid, p);
                alert(`✅ Password updated for "${activeCid}"!`);
            };
        }
    }

    /* ----------------------------------------------------------------------
       3. POINT 6: FORGOT PASSWORD ON LOGIN PORTAL + CLOUD PASSWORD CHECK
       ---------------------------------------------------------------------- */
    function injectForgotPassword24() {
        const unlockBtn = Array.from(document.querySelectorAll('button')).find(b =>
            (b.textContent || '').includes('Unlock POS Dashboard')
        );
        if (!unlockBtn || document.getElementById('dp-forgot-pwd-link')) return;

        const card = unlockBtn.parentElement;
        if (!card) return;

        const inputs = Array.from(card.querySelectorAll('input'));
        const idInput = inputs[0];
        const passInput = inputs[1];

        // Support logging in with Master-set / Reset password from Firebase or localStorage
        unlockBtn.addEventListener('click', async (e) => {
            const enteredId = (idInput?.value || '').toLowerCase().trim();
            const enteredPwd = (passInput?.value || '').trim();
            if (!enteredId || !enteredPwd) return;

            let savedPwd = localStorage.getItem(`dinepulse_pwd_${enteredId}`) || '';
            if (!savedPwd && typeof firebase !== 'undefined' && firebase.apps.length) {
                try {
                    const snap = await firebase.database().ref(`cafes/${enteredId}/password`).once('value');
                    if (snap.exists()) savedPwd = String(snap.val() || '');
                } catch (err) {}
            }

            if (savedPwd && savedPwd === enteredPwd) {
                e.stopImmediatePropagation();
                e.preventDefault();
                sessionStorage.setItem('dinepulse_active_cafe_id', enteredId);
                localStorage.setItem('dinepulse_last_cafe_id', enteredId);
                const url = new URL(window.location.href);
                url.searchParams.set('cafe', enteredId);
                window.location.href = url.toString();
            }
        }, true);

        const linkWrap = document.createElement('div');
        linkWrap.style.cssText = 'text-align:right; margin:6px 0 12px;';
        linkWrap.innerHTML = `
            <button id="dp-forgot-pwd-link" type="button"
                style="background:none; border:none; color:#ea580c; font-size:12.5px; font-weight:800; cursor:pointer; padding:0;">
                Forgot Password?
            </button>
        `;
        unlockBtn.insertAdjacentElement('beforebegin', linkWrap);

        linkWrap.querySelector('#dp-forgot-pwd-link').onclick = () => {
            if (document.getElementById('dp-forgot-box')) return;

            const box = document.createElement('div');
            box.id = 'dp-forgot-box';
            box.style.cssText = 'margin-top:14px; padding:14px; background:#f8fafc; border:1px solid #e2e8f0; border-radius:14px; text-align:left;';
            box.innerHTML = `
                <div style="font-size:13px; font-weight:900; color:#0f172a; margin-bottom:4px;">🔑 Reset Cafe Password</div>
                <div style="font-size:11.5px; color:#64748b; margin-bottom:10px;">Enter your Cafe User ID & registered WhatsApp number to set a new password.</div>

                <input id="dp-fp-id" type="text" value="${idInput?.value || ''}" placeholder="Cafe User ID"
                    style="width:100%; box-sizing:border-box; padding:9px 10px; border:1px solid #cbd5e1; border-radius:8px; font-size:12.5px; margin-bottom:8px;">
                <input id="dp-fp-phone" type="tel" placeholder="Registered Phone / WhatsApp No."
                    style="width:100%; box-sizing:border-box; padding:9px 10px; border:1px solid #cbd5e1; border-radius:8px; font-size:12.5px; margin-bottom:8px;">
                <input id="dp-fp-newpass" type="text" placeholder="Enter New Password"
                    style="width:100%; box-sizing:border-box; padding:9px 10px; border:1px solid #cbd5e1; border-radius:8px; font-size:12.5px; margin-bottom:10px;">

                <button id="dp-fp-submit" type="button"
                    style="width:100%; background:#0f172a; color:#fff; border:none; padding:10px; border-radius:9px; font-size:12.5px; font-weight:800; cursor:pointer; margin-bottom:8px;">
                    ✅ Verify & Update Password
                </button>

                <a id="dp-fp-wa" href="https://wa.me/919737903340?text=Hello%20Klyntra%20Support%2C%20I%20forgot%20my%20DinePlus%20POS%20password.%20Please%20help%20reset%20it." target="_blank"
                    style="display:block; text-align:center; font-size:11.5px; font-weight:800; color:#16a34a; text-decoration:none;">
                    Need Help? Reset via Klyntra WhatsApp →
                </a>
            `;
            card.appendChild(box);

            box.querySelector('#dp-fp-submit').onclick = async () => {
                const cid = box.querySelector('#dp-fp-id').value.toLowerCase().trim();
                const phone = box.querySelector('#dp-fp-phone').value.replace(/\D/g, '').slice(-10);
                const newPwd = box.querySelector('#dp-fp-newpass').value.trim();

                if (!cid || phone.length < 10 || !newPwd) {
                    alert('Please enter Cafe User ID, 10-digit Registered Phone Number, and New Password.');
                    return;
                }

                let registeredPhone = '';
                try {
                    const localSet = JSON.parse(localStorage.getItem(`dinepulse_cp_settings_${cid}`) || '{}');
                    registeredPhone = String(localSet.whatsapp || localSet.phone || '').replace(/\D/g, '').slice(-10);
                } catch (e) {}

                if (!registeredPhone && typeof firebase !== 'undefined' && firebase.apps.length) {
                    try {
                        const s1 = await firebase.database().ref(`tenants/${cid}/settings`).once('value');
                        const v1 = s1.val() || {};
                        const s2 = await firebase.database().ref(`cafes/${cid}`).once('value');
                        const v2 = s2.val() || {};
                        registeredPhone = String(v1.whatsapp || v1.phone || v2.whatsapp || v2.phone || '').replace(/\D/g, '').slice(-10);
                    } catch (e) {}
                }

                if (!registeredPhone || registeredPhone !== phone) {
                    alert('❌ Phone number did not match our records for this Cafe ID.\n\nClick "Reset via Klyntra WhatsApp" below for instant support.');
                    return;
                }

                saveClientPassword24(cid, newPwd);
                alert(`✅ Password changed successfully for "${cid}"!\nNow login with your new password.`);
                if (idInput) idInput.value = cid;
                if (passInput) passInput.value = newPwd;
                box.remove();
            };
        };
    }

    setInterval(() => {
        injectRawMaterialInventory24();
        enhanceKlyntraMasterModal24();
        injectForgotPassword24();
    }, 600);
})();

/* ==========================================================================
   PHASE 24: STALL / COUNTER PLAN ENFORCEMENT (NO TABLES MODE + PLAN SWITCHER)
   ========================================================================== */
(function () {
    let activePlanCache25 = {};
    let watchedPlanCafe25 = '';
    let savedOriginalTableOptions25 = null;

    function getCafeId25() {
        const params = new URLSearchParams(window.location.search);
        return params.get('cafe') ||
               sessionStorage.getItem('dinepulse_active_cafe_id') ||
               localStorage.getItem('dinepulse_last_cafe_id') ||
               'dinepluspos';
    }

    function detectLocalPlan25(cid) {
        if (activePlanCache25[cid]) return activePlanCache25[cid];
        try {
            const sub = JSON.parse(localStorage.getItem(`dinepulse_sub_${cid}`) || '{}');
            if (sub.plan) return sub.plan;
            const set = JSON.parse(localStorage.getItem(`dinepulse_cp_settings_${cid}`) || '{}');
            if (set.plan) return set.plan;
        } catch (e) {}
        return 'cafe';
    }

    function saveOutletPlan25(cid, planType) {
        if (!cid) return;
        const normalized = planType === 'stall' ? 'stall' : 'cafe';
        activePlanCache25[cid] = normalized;

        try {
            const sub = JSON.parse(localStorage.getItem(`dinepulse_sub_${cid}`) || '{}');
            sub.plan = normalized;
            if (normalized === 'stall') sub.tableCount = 0;
            localStorage.setItem(`dinepulse_sub_${cid}`, JSON.stringify(sub));

            const set = JSON.parse(localStorage.getItem(`dinepulse_cp_settings_${cid}`) || '{}');
            set.plan = normalized;
            if (normalized === 'stall') set.tableCount = 0;
            localStorage.setItem(`dinepulse_cp_settings_${cid}`, JSON.stringify(set));
        } catch (e) {}

        if (typeof firebase !== 'undefined' && firebase.apps.length) {
            const patch = normalized === 'stall' ? { plan: 'stall', tableCount: 0 } : { plan: 'cafe' };
            firebase.database().ref(`tenants/${cid}/subscription`).update(patch).catch(() => {});
            firebase.database().ref(`tenants/${cid}/settings`).update(patch).catch(() => {});
            firebase.database().ref(`cafes/${cid}`).update({ plan: normalized }).catch(() => {});
        }

        applyStallCounterMode25();
    }

    function watchFirebasePlan25(cid) {
        if (!cid || cid === watchedPlanCafe25) return;
        if (typeof firebase === 'undefined' || !firebase.apps.length) return;
        watchedPlanCafe25 = cid;

        firebase.database().ref(`tenants/${cid}/subscription/plan`).on('value', snap => {
            if (snap.exists()) {
                activePlanCache25[cid] = snap.val() === 'stall' ? 'stall' : 'cafe';
                applyStallCounterMode25();
            }
        });

        firebase.database().ref(`tenants/${cid}/settings/plan`).on('value', snap => {
            if (snap.exists()) {
                activePlanCache25[cid] = snap.val() === 'stall' ? 'stall' : 'cafe';
                applyStallCounterMode25();
            }
        });
    }

    // Hide Table dropdown & switch UI to Counter/Takeaway when plan === 'stall'
    function applyStallCounterMode25() {
        const cid = getCafeId25();
        const plan = detectLocalPlan25(cid);
        const isStall = plan === 'stall';

        // 1. Find the Table dropdown (#table-options or select containing "Table 1")
        const tableSelect = document.getElementById('table-options') ||
            Array.from(document.querySelectorAll('select')).find(s =>
                Array.from(s.options || []).some(o => (o.textContent || '').includes('Table 1'))
            );

        if (tableSelect) {
            if (isStall) {
                if (!savedOriginalTableOptions25 && !tableSelect.querySelector('option[value="Counter"]')) {
                    savedOriginalTableOptions25 = tableSelect.innerHTML;
                }
                // Set value to "Counter" so order tickets & WhatsApp bills show "Counter" instead of "Table 1"
                tableSelect.innerHTML = '<option value="Counter" selected>Counter Order</option>';
                tableSelect.value = 'Counter';
                tableSelect.style.display = 'none';

                // Show clean Counter Mode pill in place of Table selector
                if (!document.getElementById('dp-stall-mode-badge')) {
                    const badge = document.createElement('div');
                    badge.id = 'dp-stall-mode-badge';
                    badge.style.cssText = 'display:inline-flex; align-items:center; gap:7px; background:rgba(255,255,255,0.96); color:#0f172a; padding:8px 14px; border-radius:11px; font-size:13.5px; font-weight:800; margin:4px 0; box-shadow:0 4px 12px rgba(0,0,0,0.12);';
                    badge.innerHTML = '<span>🏪</span> <span>Counter / Self-Pickup Order</span>';
                    tableSelect.insertAdjacentElement('afterend', badge);
                }
            } else {
                const badge = document.getElementById('dp-stall-mode-badge');
                if (badge) badge.remove();
                if (savedOriginalTableOptions25 && tableSelect.querySelector('option[value="Counter"]')) {
                    tableSelect.innerHTML = savedOriginalTableOptions25;
                }
                tableSelect.style.display = '';
            }
        }

        // 2. Update "Show Table QR" -> "Show Counter QR"
        Array.from(document.querySelectorAll('button')).forEach(btn => {
            const txt = btn.textContent || '';
            if (isStall && txt.includes('Show Table QR')) {
                btn.innerHTML = btn.innerHTML.replace('Show Table QR', 'Show Counter QR');
            } else if (!isStall && txt.includes('Show Counter QR')) {
                btn.innerHTML = btn.innerHTML.replace('Show Counter QR', 'Show Table QR');
            }
        });

        // 3. Hide "Number of Tables" setting inside Owner Control Panel when in Stall mode
        const menu = document.getElementById('owner-dropdown-menu');
        if (menu) {
            Array.from(menu.querySelectorAll('label, div')).forEach(el => {
                if ((el.textContent || '').trim().toLowerCase().startsWith('number of tables')) {
                    const row = el.closest('div');
                    if (row && row !== menu) row.style.display = isStall ? 'none' : '';
                }
            });
        }
    }

    // Hook into Klyntra Master Control modal (Create Plan capture + Section 1 Live Switcher)
    function hookKlyntraMasterPlan25() {
        const createBtn = Array.from(document.querySelectorAll('button')).find(b =>
            (b.textContent || '').includes('Create & Open Client POS')
        );
        if (!createBtn) return;

        const section2Box = createBtn.parentElement;

        // A. Capture selected plan when creating a new client
        if (!createBtn.dataset.planHooked25) {
            createBtn.dataset.planHooked25 = '1';
            createBtn.addEventListener('click', () => {
                const inputs = Array.from(section2Box.querySelectorAll('input'));
                const idInput = inputs.find(i => (i.placeholder || '').toLowerCase().includes('sweetopiacafe'));
                const planSelect = section2Box.querySelector('select');

                const newId = (idInput?.value || '').toLowerCase().replace(/[^a-z0-9]/g, '');
                const selectedTxt = (planSelect?.options[planSelect.selectedIndex]?.text || planSelect?.value || '').toLowerCase();
                const chosenPlan = (selectedTxt.includes('stall') || selectedTxt.includes('no table')) ? 'stall' : 'cafe';

                if (newId) {
                    saveOutletPlan25(newId, chosenPlan);
                }
            }, true);
        }

        // B. Add 1-Click Plan Switcher inside Section 1 so existing outlets can switch Cafe <-> Stall anytime
        if (!document.getElementById('dp-mc-plan-switcher')) {
            const copyBtn = Array.from(document.querySelectorAll('button')).find(b =>
                (b.textContent || '').includes('Copy Clean Link for')
            );
            if (copyBtn && copyBtn.parentElement) {
                const cid = getCafeId25();
                const curPlan = detectLocalPlan25(cid);

                const wrap = document.createElement('div');
                wrap.id = 'dp-mc-plan-switcher';
                wrap.style.cssText = 'margin-top:8px; display:grid; grid-template-columns:1fr 1fr; gap:6px;';
                wrap.innerHTML = `
                    <button type="button" id="dp-set-plan-cafe"
                        style="padding:7px 8px; border-radius:8px; font-size:11.5px; font-weight:800; cursor:pointer; border:1.5px solid ${curPlan === 'cafe' ? '#0f172a' : '#cbd5e1'}; background:${curPlan === 'cafe' ? '#0f172a' : '#fff'}; color:${curPlan === 'cafe' ? '#fff' : '#334155'};">
                        🍽️ Cafe (Tables)
                    </button>
                    <button type="button" id="dp-set-plan-stall"
                        style="padding:7px 8px; border-radius:8px; font-size:11.5px; font-weight:800; cursor:pointer; border:1.5px solid ${curPlan === 'stall' ? '#ea580c' : '#cbd5e1'}; background:${curPlan === 'stall' ? '#ea580c' : '#fff'}; color:${curPlan === 'stall' ? '#fff' : '#334155'};">
                        🏪 Stall (No Tables)
                    </button>
                `;
                copyBtn.insertAdjacentElement('afterend', wrap);

                wrap.querySelector('#dp-set-plan-cafe').onclick = () => {
                    saveOutletPlan25(getCafeId25(), 'cafe');
                    wrap.remove();
                };
                wrap.querySelector('#dp-set-plan-stall').onclick = () => {
                    saveOutletPlan25(getCafeId25(), 'stall');
                    wrap.remove();
                };
            }
        }
    }

    setInterval(() => {
        const cid = getCafeId25();
        watchFirebasePlan25(cid);
        applyStallCounterMode25();
        hookKlyntraMasterPlan25();
    }, 500);
})();
/* ==========================================================================
   FINAL GUARD: STOP STALE URL REDIRECT & PERMANENTLY BLOCK DELETED OUTLETS
   ========================================================================== */
(function () {
    function getDeletedIdsList() {
        try {
            const list = JSON.parse(localStorage.getItem('dinepulse_deleted_ids') || '[]') || [];
            if (!list.includes('bunny2571')) list.push('bunny2571');
            return list.map(x => String(x).toLowerCase().trim());
        } catch (e) {
            return ['bunny2571'];
        }
    }

    function wipeDeletedFromStorage(deletedIds) {
        // Scan ALL localStorage & sessionStorage keys and remove any trace of deleted IDs
        [localStorage, sessionStorage].forEach(store => {
            try {
                Object.keys(store).forEach(k => {
                    if (k === 'dinepulse_deleted_ids') return;
                    const val = String(store.getItem(k) || '').toLowerCase();
                    const keyLow = k.toLowerCase();
                    if (deletedIds.some(id => id && (keyLow.includes(id) || val.includes(id)))) {
                        store.removeItem(k);
                    }
                });
            } catch (e) {}
        });
    }

    const deletedNow = getDeletedIdsList();
    localStorage.setItem('dinepulse_deleted_ids', JSON.stringify(deletedNow));
    wipeDeletedFromStorage(deletedNow);

    // 1. Clean current URL immediately if it has a deleted cafe ID
    const curUrl = new URL(window.location.href);
    const curCafe = (curUrl.searchParams.get('cafe') || '').toLowerCase().trim();
    if (curCafe && deletedNow.includes(curCafe)) {
        curUrl.searchParams.delete('cafe');
        window.history.replaceState({}, '', curUrl.toString());
    }

    // 2. Block older scripts from ever pushing a deleted ?cafe= ID back into the URL
    const origReplaceState = window.history.replaceState.bind(window.history);
    window.history.replaceState = function (state, title, url) {
        if (url) {
            try {
                const u = new URL(url, window.location.href);
                const c = (u.searchParams.get('cafe') || '').toLowerCase().trim();
                if (c && getDeletedIdsList().includes(c)) {
                    u.searchParams.delete('cafe');
                    return origReplaceState(state, title, u.toString());
                }
            } catch (e) {}
        }
        return origReplaceState(state, title, url);
    };

    // 3. Block background Firebase writes from recreating deleted IDs & hide them from Master list
    let dbCleaned = false;
    setInterval(() => {
        const delList = getDeletedIdsList();
        wipeDeletedFromStorage(delList);

        // Hide any deleted row from Master Control Section 3 immediately
        document.querySelectorAll('.dp-tenant-row').forEach(row => {
            const txt = (row.textContent || '').toLowerCase();
            if (delList.some(id => id && txt.includes(`id: ${id}`))) {
                row.remove();
            }
        });

        // Remove deleted IDs from Firebase once connected
        if (!dbCleaned && typeof firebase !== 'undefined' && firebase.apps.length) {
            dbCleaned = true;
            delList.forEach(id => {
                if (id && id !== 'dinepluspos' && id !== 'demo') {
                    firebase.database().ref(`klyntra_deleted_tenants/${id}`).set(true).catch(() => {});
                    firebase.database().ref(`tenants/${id}`).remove().catch(() => {});
                    firebase.database().ref(`cafes/${id}`).remove().catch(() => {});
                }
            });
        }
    }, 400);

    // 4. If you intentionally create a brand new client in Master Control, allow that new ID
    document.addEventListener('click', (e) => {
        const createBtn = e.target.closest('button');
        if (!createBtn || !(createBtn.textContent || '').includes('Create & Open Client POS')) return;
        const box = createBtn.parentElement;
        if (!box) return;
        const idInp = Array.from(box.querySelectorAll('input')).find(i =>
            (i.placeholder || '').toLowerCase().includes('sweetopiacafe')
        );
        const newId = (idInp?.value || '').toLowerCase().replace(/[^a-z0-9]/g, '');
        if (newId) {
            const updated = getDeletedIdsList().filter(x => x !== newId);
            localStorage.setItem('dinepulse_deleted_ids', JSON.stringify(updated));
            if (typeof firebase !== 'undefined' && firebase.apps.length) {
                firebase.database().ref(`klyntra_deleted_tenants/${newId}`).remove().catch(() => {});
            }
        }
    }, true);
})();

/* ==========================================================================
   PHASE 26 & 27 (FIXED): EXPENSES TAB + CONTROL PANEL + DAY-END PROFIT PDF
   ========================================================================== */
(function () {
    function getCafeId26() {
        const params = new URLSearchParams(window.location.search);
        const urlCafe = (params.get('cafe') || '').trim();
        if (urlCafe) return urlCafe;
        return sessionStorage.getItem('dinepulse_active_cafe_id') ||
               localStorage.getItem('dinepulse_last_cafe_id') ||
               'dinepluspos';
    }

    function getTodayISO26() {
        const d = new Date();
        const yyyy = d.getFullYear();
        const mm = String(d.getMonth() + 1).padStart(2, '0');
        const dd = String(d.getDate()).padStart(2, '0');
        return `${yyyy}-${mm}-${dd}`;
    }

    function toLocalISO26(val) {
        if (!val) return '';
        const str = String(val).trim();
        if (/^\d{4}-\d{2}-\d{2}/.test(str)) return str.slice(0, 10);
        // Handle DD-MM-YYYY format if stored by date picker
        const dmy = str.match(/^(\d{2})-(\d{2})-(\d{4})/);
        if (dmy) return `${dmy[3]}-${dmy[2]}-${dmy[1]}`;
        const d = new Date(Number(val) || val);
        if (isNaN(d.getTime())) return '';
        const yyyy = d.getFullYear();
        const mm = String(d.getMonth() + 1).padStart(2, '0');
        const dd = String(d.getDate()).padStart(2, '0');
        return `${yyyy}-${mm}-${dd}`;
    }

    /* ----------------------------------------------------------------------
       1. CONTROL PANEL OPEN/CLOSE FIX (WORKS ON ALL TABS & MOBILE)
       ---------------------------------------------------------------------- */
    function isDropdownVisible26(menu) {
        if (!menu) return false;
        const st = window.getComputedStyle(menu);
        return st.display !== 'none' && st.visibility !== 'hidden' && st.opacity !== '0';
    }

    function setupControlPanel26() {
        const menu = document.getElementById('owner-dropdown-menu');
        if (!menu) return;

        // Ensure menu is never trapped inside a hidden container
        let p = menu.parentElement;
        while (p && p !== document.body) {
            if (p.style.display === 'none') p.style.display = '';
            p = p.parentElement;
        }

        // Top-right ✕ close button inside Control Panel
        if (!menu.querySelector('#dp-cp-mobile-close')) {
            const closeBar = document.createElement('div');
            closeBar.style.cssText = 'display:flex; align-items:center; justify-content:space-between; padding-bottom:8px; margin-bottom:8px; border-bottom:1px solid #e2e8f0;';
            closeBar.innerHTML = `
                <span style="font-size:11.5px; font-weight:800; color:#64748b; text-transform:uppercase; letter-spacing:0.4px;">⚙️ Outlet Control Panel</span>
                <button type="button" id="dp-cp-mobile-close"
                    style="background:#f1f5f9; color:#0f172a; border:none; width:28px; height:28px; border-radius:8px; font-size:14px; font-weight:900; cursor:pointer; display:flex; align-items:center; justify-content:center;">
                    ✕
                </button>
            `;
            menu.insertAdjacentElement('afterbegin', closeBar);

            closeBar.querySelector('#dp-cp-mobile-close').onclick = (e) => {
                e.stopPropagation();
                menu.style.display = 'none';
                menu.classList.remove('show', 'open', 'active');
            };
        }

        // Keep clicks inside dropdown from closing it prematurely
        if (!menu.dataset.stopProp26) {
            menu.dataset.stopProp26 = '1';
            menu.addEventListener('click', (e) => {
                if (e.target.id !== 'dp-cp-mobile-close') {
                    e.stopPropagation();
                }
            }, false);
        }
    }

    // Fallback toggle if user taps Owner Pill on mobile/Expenses tab and native toggle didn't open
    document.addEventListener('click', (e) => {
        const pill = e.target.closest('header div, header button, nav div, nav button, .navbar div, .navbar button');
        if (!pill) return;
        const txt = (pill.textContent || '');
        if ((txt.includes('POS Active') || txt.includes('POS Closed') || txt.includes('Menu View')) && pill.offsetWidth <= 280) {
            const menu = document.getElementById('owner-dropdown-menu');
            if (!menu) return;
            const wasOpen = isDropdownVisible26(menu);
            setTimeout(() => {
                const nowOpen = isDropdownVisible26(menu);
                // If native handler failed to toggle state, toggle cleanly here
                if (wasOpen === nowOpen) {
                    if (wasOpen) {
                        menu.style.display = 'none';
                    } else {
                        menu.style.display = 'block';
                        menu.style.visibility = 'visible';
                        menu.style.opacity = '1';
                        menu.style.zIndex = '99999';
                    }
                }
            }, 60);
        }
    }, true);

    /* ----------------------------------------------------------------------
       2. NAVBAR "EXPENSES" SECTION & CLEAN TAB SWITCHING
       ---------------------------------------------------------------------- */
    let expensesCache26 = {};
    let watchedExpCafe26 = '';
    let activeExpFilter26 = 'today';
    let isExpensesTabOpen26 = false;
    const hiddenByExpenses26 = new Set();

    function getExpensesListSync26(cid) {
        if (expensesCache26[cid] && expensesCache26[cid].length) {
            return expensesCache26[cid];
        }
        try {
            const local = JSON.parse(localStorage.getItem(`dinepulse_expenses_${cid}`) || '[]') || [];
            expensesCache26[cid] = local;
            return local;
        } catch (e) {
            return [];
        }
    }

    function loadExpenses26(cid) {
        getExpensesListSync26(cid);
        if (cid !== watchedExpCafe26 && typeof firebase !== 'undefined' && firebase.apps.length) {
            watchedExpCafe26 = cid;
            firebase.database().ref(`tenants/${cid}/expenses`).on('value', snap => {
                if (snap.exists()) {
                    const val = snap.val();
                    const list = Array.isArray(val) ? val : Object.values(val || {});
                    expensesCache26[cid] = list.filter(Boolean);
                    localStorage.setItem(`dinepulse_expenses_${cid}`, JSON.stringify(expensesCache26[cid]));
                    renderExpensesUI26();
                }
            });
        }
    }

    function saveExpenses26(cid, list) {
        expensesCache26[cid] = list;
        localStorage.setItem(`dinepulse_expenses_${cid}`, JSON.stringify(list));
        if (typeof firebase !== 'undefined' && firebase.apps.length) {
            firebase.database().ref(`tenants/${cid}/expenses`).set(list).catch(() => {});
        }
        renderExpensesUI26();
    }

    function renderExpensesUI26() {
        const listEl = document.getElementById('dp-exp-list');
        if (!listEl) return;

        const cid = getCafeId26();
        const allItems = [...getExpensesListSync26(cid)].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));

        const todayStr = getTodayISO26();
        const monthPrefix = todayStr.slice(0, 7);

        let todayTotal = 0;
        let monthTotal = 0;
        allItems.forEach(item => {
            const amt = Number(item.amount) || 0;
            const dStr = toLocalISO26(item.date || item.createdAt) || todayStr;
            if (dStr === todayStr) todayTotal += amt;
            if (dStr.startsWith(monthPrefix)) monthTotal += amt;
        });

        const todayEl = document.getElementById('dp-exp-today-total');
        const monthEl = document.getElementById('dp-exp-month-total');
        if (todayEl) todayEl.textContent = `₹${todayTotal.toLocaleString('en-IN')}`;
        if (monthEl) monthEl.textContent = `₹${monthTotal.toLocaleString('en-IN')}`;

        document.querySelectorAll('button[data-exp-filter]').forEach(btn => {
            const f = btn.getAttribute('data-exp-filter');
            const active = f === activeExpFilter26;
            btn.style.background = active ? '#0f172a' : '#f1f5f9';
            btn.style.color = active ? '#ffffff' : '#334155';
        });

        const filtered = allItems.filter(item => {
            const dStr = toLocalISO26(item.date || item.createdAt) || todayStr;
            if (activeExpFilter26 === 'today') return dStr === todayStr;
            if (activeExpFilter26 === 'month') return dStr.startsWith(monthPrefix);
            return true;
        });

        if (!filtered.length) {
            listEl.innerHTML = `<div style="text-align:center; padding:22px 12px; color:#64748b; font-size:13px;">No expenses recorded for this period. Add Milk, Gas, Packaging, or Staff expenses above.</div>`;
            return;
        }

        listEl.innerHTML = filtered.map(item => {
            const realIdx = getExpensesListSync26(cid).findIndex(x => x.id === item.id);
            return `
                <div style="display:flex; align-items:center; justify-content:space-between; gap:10px; padding:11px 4px; border-bottom:1px solid #f1f5f9;">
                    <div style="min-width:0; flex:1;">
                        <div style="font-weight:800; color:#0f172a; font-size:14px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">
                            ${item.title}
                        </div>
                        <div style="font-size:11.5px; color:#64748b; margin-top:3px; display:flex; flex-wrap:wrap; gap:6px; align-items:center;">
                            <span style="background:#fff7ed; color:#c2410c; padding:2px 7px; border-radius:6px; font-weight:700;">${item.category}</span>
                            <span>• ${item.mode || 'Cash'}</span>
                            <span>• ${toLocalISO26(item.date || item.createdAt) || todayStr}</span>
                        </div>
                    </div>
                    <div style="display:flex; align-items:center; gap:10px; flex-shrink:0;">
                        <span style="font-weight:900; color:#dc2626; font-size:14.5px;">-₹${Number(item.amount).toLocaleString('en-IN')}</span>
                        <button type="button" data-del-exp="${realIdx}"
                            style="width:28px; height:28px; border-radius:8px; border:none; background:#fee2e2; color:#dc2626; font-weight:800; cursor:pointer;">
                            ✕
                        </button>
                    </div>
                </div>
            `;
        }).join('');

        listEl.querySelectorAll('button[data-del-exp]').forEach(btn => {
            btn.onclick = () => {
                const idx = Number(btn.getAttribute('data-del-exp'));
                if (idx < 0) return;
                const curList = [...getExpensesListSync26(cid)];
                if (!curList[idx]) return;
                if (!confirm(`Delete expense "${curList[idx].title}" (₹${curList[idx].amount})?`)) return;
                curList.splice(idx, 1);
                saveExpenses26(cid, curList);
            };
        });
    }

    function buildExpensesSection26() {
        if (document.getElementById('dp-expenses-section')) return document.getElementById('dp-expenses-section');

        const sec = document.createElement('section');
        sec.id = 'dp-expenses-section';
        sec.style.display = 'none';
        sec.innerHTML = `
            <div style="background:#ffffff; border:1px solid #e2e8f0; border-radius:20px; padding:20px 16px; box-shadow:0 6px 20px rgba(15,23,42,0.06);">
                <div style="display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:8px; margin-bottom:14px;">
                    <div>
                        <h2 style="margin:0; font-size:20px; font-weight:900; color:#0f172a;">💸 Daily & Monthly Expenses</h2>
                        <p style="margin:3px 0 0; font-size:12.5px; color:#64748b;">Log Milk, Gas, Packaging, Staff & Daily Shop Expenses in 1 tap</p>
                    </div>
                </div>

                <div id="dp-exp-stats-grid" style="display:grid; grid-template-columns:1fr 1fr; gap:12px; margin-bottom:16px;">
                    <div style="background:#fff7ed; border:1px solid #fed7aa; border-radius:14px; padding:14px;">
                        <div style="font-size:11px; font-weight:800; color:#c2410c; text-transform:uppercase;">Today's Expense</div>
                        <div id="dp-exp-today-total" style="font-size:22px; font-weight:900; color:#0f172a; margin-top:4px;">₹0</div>
                    </div>
                    <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:14px; padding:14px;">
                        <div style="font-size:11px; font-weight:800; color:#475569; text-transform:uppercase;">This Month's Expense</div>
                        <div id="dp-exp-month-total" style="font-size:22px; font-weight:900; color:#0f172a; margin-top:4px;">₹0</div>
                    </div>
                </div>

                <div id="dp-exp-form-grid" style="display:grid; grid-template-columns:2fr 1fr 1.2fr 1fr 1fr auto; gap:8px; background:#f8fafc; padding:12px; border-radius:14px; border:1px solid #e2e8f0; margin-bottom:16px;">
                    <input id="dp-exp-title" type="text" placeholder="Expense Name (e.g. Amul Milk, Gas, Cups)"
                        style="padding:10px 12px; border:1px solid #cbd5e1; border-radius:10px; font-size:13.5px; background:#fff;">
                    <input id="dp-exp-amount" type="number" step="1" placeholder="Amount (₹)"
                        style="padding:10px 12px; border:1px solid #cbd5e1; border-radius:10px; font-size:13.5px; background:#fff;">
                    <select id="dp-exp-cat" style="padding:10px 10px; border:1px solid #cbd5e1; border-radius:10px; font-size:13px; background:#fff;">
                        <option value="🥛 Raw Material">🥛 Raw Material</option>
                        <option value="🔥 Gas & Light">🔥 Gas & Light</option>
                        <option value="📦 Packaging">📦 Packaging</option>
                        <option value="👨‍🍳 Staff / Salary">👨‍🍳 Staff / Salary</option>
                        <option value="🏪 Rent & Shop">🏪 Rent & Shop</option>
                        <option value="🧾 Other">🧾 Other</option>
                    </select>
                    <select id="dp-exp-mode" style="padding:10px 10px; border:1px solid #cbd5e1; border-radius:10px; font-size:13px; background:#fff;">
                        <option value="Cash">💵 Cash</option>
                        <option value="UPI">📲 UPI</option>
                        <option value="Bank">🏦 Bank</option>
                    </select>
                    <input id="dp-exp-date" type="date" value="${getTodayISO26()}"
                        style="padding:10px 10px; border:1px solid #cbd5e1; border-radius:10px; font-size:12.5px; background:#fff;">
                    <button id="dp-exp-submit" type="button"
                        style="background:#f97316; color:#fff; border:none; padding:10px 16px; border-radius:10px; font-size:13.5px; font-weight:800; cursor:pointer; white-space:nowrap;">
                        + Add Expense
                    </button>
                </div>

                <div style="display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:8px; margin-bottom:10px;">
                    <span style="font-size:13px; font-weight:800; color:#0f172a;">Expense History</span>
                    <div style="display:flex; gap:6px;">
                        <button type="button" data-exp-filter="today" style="border:none; padding:6px 12px; border-radius:8px; font-size:12px; font-weight:800; cursor:pointer;">Today</button>
                        <button type="button" data-exp-filter="month" style="border:none; padding:6px 12px; border-radius:8px; font-size:12px; font-weight:800; cursor:pointer;">This Month</button>
                        <button type="button" data-exp-filter="all" style="border:none; padding:6px 12px; border-radius:8px; font-size:12px; font-weight:800; cursor:pointer;">All</button>
                    </div>
                </div>

                <div id="dp-exp-list"></div>
            </div>
        `;

        const footer = document.querySelector('footer, .dp-footer');
        if (footer && footer.parentNode) {
            footer.parentNode.insertBefore(sec, footer);
        } else {
            document.body.appendChild(sec);
        }

        sec.querySelector('#dp-exp-submit').onclick = () => {
            const titleEl = sec.querySelector('#dp-exp-title');
            const amtEl = sec.querySelector('#dp-exp-amount');
            const catEl = sec.querySelector('#dp-exp-cat');
            const modeEl = sec.querySelector('#dp-exp-mode');
            const dateEl = sec.querySelector('#dp-exp-date');

            const title = titleEl.value.trim();
            const amount = parseFloat(amtEl.value);
            if (!title || isNaN(amount) || amount <= 0) {
                alert('Please enter Expense Name and Amount (₹).');
                return;
            }

            const cid = getCafeId26();
            const list = [...getExpensesListSync26(cid)];
            list.push({
                id: 'exp_' + Date.now(),
                title,
                amount,
                category: catEl.value || '🧾 Other',
                mode: modeEl.value || 'Cash',
                date: dateEl.value || getTodayISO26(),
                createdAt: Date.now()
            });
            saveExpenses26(cid, list);
            titleEl.value = '';
            amtEl.value = '';
        };

        sec.querySelectorAll('button[data-exp-filter]').forEach(btn => {
            btn.onclick = () => {
                activeExpFilter26 = btn.getAttribute('data-exp-filter');
                renderExpensesUI26();
            };
        });

        return sec;
    }
function openExpensesTab26() {
        const expBtn = document.getElementById('dp-nav-expenses-btn');
        const sec = buildExpensesSection26();
        const cid = getCafeId26();
        loadExpenses26(cid);

        const header = document.querySelector('header, nav, .navbar');
        const footer = document.querySelector('footer, .dp-footer');
        const cpMenu = document.getElementById('owner-dropdown-menu');

        if (!isExpensesTabOpen26) {
            Array.from(document.body.children).forEach(el => {
                if (el === header || el === footer || el === sec) return;
                if (el === cpMenu || (cpMenu && el.contains(cpMenu))) return;
                if (header && el.contains(header)) return;
                if (el.id === 'dp-app-icon-modal' || el.id === 'dp-dayend-report-modal') return;
                if (el.tagName === 'SCRIPT' || el.tagName === 'STYLE') return;
                const st = window.getComputedStyle(el);
                if (st.position === 'fixed') return;
                if (st.display !== 'none') {
                    hiddenByExpenses26.add(el);
                    el.style.display = 'none';
                }
            });
        }

        // Cleanly set other nav tabs to inactive light-text style without losing their original state
        document.querySelectorAll('header button, header a, nav button, nav a').forEach(btn => {
            if (btn.id === 'dp-nav-expenses-btn') return;
            const t = (btn.textContent || '').trim();
            if (t === 'Customer Menu' || t === 'Menu' || t === 'Owner Dashboard' || t === 'Inventory') {
                if (!('prevBg26' in btn.dataset)) {
                    btn.dataset.prevBg26 = btn.style.background || '';
                    btn.dataset.prevColor26 = btn.style.color || '';
                    btn.dataset.prevBorder26 = btn.style.borderColor || '';
                }
                btn.style.background = 'rgba(255,255,255,0.06)';
                btn.style.color = '#e2e8f0';
                btn.style.borderColor = 'rgba(255,255,255,0.14)';
            }
        });

        isExpensesTabOpen26 = true;
        sec.style.display = 'block';
        renderExpensesUI26();

        if (expBtn) {
            expBtn.style.background = '#f97316';
            expBtn.style.color = '#ffffff';
            expBtn.style.borderColor = '#f97316';
        }
    }

    function closeExpensesTab26() {
        if (!isExpensesTabOpen26) return;
        isExpensesTabOpen26 = false;

        const sec = document.getElementById('dp-expenses-section');
        if (sec) sec.style.display = 'none';

        hiddenByExpenses26.forEach(el => {
            el.style.display = '';
        });
        hiddenByExpenses26.clear();

        // Restore original background, text color & border of all nav tabs
        document.querySelectorAll('header button, header a, nav button, nav a').forEach(btn => {
            if (btn.id === 'dp-nav-expenses-btn') return;
            if ('prevBg26' in btn.dataset) {
                btn.style.background = btn.dataset.prevBg26;
                btn.style.color = btn.dataset.prevColor26;
                btn.style.borderColor = btn.dataset.prevBorder26;
                delete btn.dataset.prevBg26;
                delete btn.dataset.prevColor26;
                delete btn.dataset.prevBorder26;
            }
        });

        const expBtn = document.getElementById('dp-nav-expenses-btn');
        if (expBtn) {
            expBtn.style.background = 'rgba(255,255,255,0.06)';
            expBtn.style.color = '#e2e8f0';
            expBtn.style.borderColor = 'rgba(255,255,255,0.14)';
        }
    }

    // GLOBAL CAPTURE LISTENER: Clicking Customer Menu, Owner Dashboard, or Inventory ALWAYS exits Expenses cleanly
    document.addEventListener('click', (e) => {
        if (!isExpensesTabOpen26) return;
        const clickedTab = e.target.closest('button, a');
        if (!clickedTab || clickedTab.id === 'dp-nav-expenses-btn') return;
        const txt = (clickedTab.textContent || '').trim();
        if (txt === 'Customer Menu' || txt === 'Menu' || txt === 'Owner Dashboard' || txt === 'Inventory') {
            closeExpensesTab26();
        }
    }, true);

    function injectExpensesNavbarTab26() {
        if (document.getElementById('dp-nav-expenses-btn')) return;

        const invBtn = Array.from(document.querySelectorAll('button, a')).find(el =>
            (el.textContent || '').trim() === 'Inventory' && el.offsetParent !== null
        );
        if (!invBtn || !invBtn.parentElement) return;

        const navBar = invBtn.parentElement;
        navBar.classList.add('dp-nav-tabs-scroll');

        const expBtn = document.createElement('button');
        expBtn.id = 'dp-nav-expenses-btn';
        expBtn.type = 'button';
        expBtn.className = invBtn.className;
        expBtn.style.cssText = 'background:rgba(255,255,255,0.06); color:#e2e8f0; border:1px solid rgba(255,255,255,0.14); border-radius:10px; padding:9px 14px; font-size:13.5px; font-weight:700; cursor:pointer; display:inline-flex; align-items:center; gap:6px;';
        expBtn.innerHTML = `<span>💸</span> <span>Expenses</span>`;
        expBtn.onclick = openExpensesTab26;

        invBtn.insertAdjacentElement('afterend', expBtn);
    }

    /* ----------------------------------------------------------------------
       3. DAY-END PROFIT & LOSS PDF REPORT (INCLUDES ALL EXPENSES + KAMANI)
       ---------------------------------------------------------------------- */
    async function fetchTodayOrders27(cid, todayISO) {
        let ordersMap = {};

        if (typeof firebase !== 'undefined' && firebase.apps.length) {
            try {
                const snap = await firebase.database().ref(`tenants/${cid}/orders`).once('value');
                if (snap.exists()) ordersMap = snap.val() || {};
            } catch (e) {}
        }

        if (!Object.keys(ordersMap).length) {
            try {
                const localRaw = JSON.parse(
                    localStorage.getItem(`dinepulse_orders_${cid}`) ||
                    localStorage.getItem('dinepulse_orders') ||
                    '{}'
                );
                if (Array.isArray(localRaw)) {
                    localRaw.forEach((o, i) => { if (o) ordersMap[o.id || i] = o; });
                } else {
                    ordersMap = localRaw || {};
                }
            } catch (e) {}
        }

        return Object.values(ordersMap).filter(Boolean).filter(o => {
            const st = String(o.status || '').toLowerCase();
            if (st === 'cancelled' || st === 'rejected') return false;
            const oDate = toLocalISO26(o.date || o.createdAt || o.timestamp || o.time);
            return !oDate || oDate === todayISO;
        });
    }

    async function fetchTodayExpenses27(cid, todayISO) {
        let expList = [...getExpensesListSync26(cid)];

        if (!expList.length && typeof firebase !== 'undefined' && firebase.apps.length) {
            try {
                const snap = await firebase.database().ref(`tenants/${cid}/expenses`).once('value');
                if (snap.exists()) {
                    const val = snap.val();
                    expList = Array.isArray(val) ? val : Object.values(val || {});
                }
            } catch (e) {}
        }

        return expList.filter(Boolean).filter(item => {
            const dStr = toLocalISO26(item.date || item.createdAt) || todayISO;
            return dStr === todayISO;
        });
    }

    function injectPrintStyles27() {
        if (document.getElementById('dp-dayend-print-css')) return;
        const st = document.createElement('style');
        st.id = 'dp-dayend-print-css';
        st.textContent = `
            @media print {
                body * { visibility: hidden !important; }
                #dp-dayend-report-modal, #dp-dayend-report-modal * { visibility: visible !important; }
                #dp-dayend-report-modal {
                    position: absolute !important;
                    inset: 0 !important;
                    background: #ffffff !important;
                    padding: 0 !important;
                    overflow: visible !important;
                }
                #dp-dayend-report-card {
                    box-shadow: none !important;
                    border: none !important;
                    max-width: 100% !important;
                    width: 100% !important;
                    padding: 0 !important;
                }
                .dp-no-print { display: none !important; }
            }
        `;
        document.head.appendChild(st);
    }

    async function openProfitDayEndReport27() {
        injectPrintStyles27();
        const existing = document.getElementById('dp-dayend-report-modal');
        if (existing) existing.remove();

        const cid = getCafeId26();
        const todayISO = getTodayISO26();
        let settings = {};
        try { settings = JSON.parse(localStorage.getItem(`dinepulse_cp_settings_${cid}`) || '{}') || {}; } catch (e) {}
        const cafeName = settings.cafeName || (cid === 'dinepluspos' ? 'DinePlus POS' : cid);

        const [orders, expenses] = await Promise.all([
            fetchTodayOrders27(cid, todayISO),
            fetchTodayExpenses27(cid, todayISO)
        ]);

        let totalSales = 0;
        let cashSales = 0;
        let upiSales = 0;
        const itemMap = {};

        orders.forEach(o => {
            const amt = Number(o.total || o.grandTotal || o.amount) || 0;
            totalSales += amt;

            const payMode = String(o.paymentMode || o.payment || 'Cash').toLowerCase();
            if (payMode.includes('upi') || payMode.includes('online')) {
                upiSales += amt;
            } else {
                cashSales += amt;
            }

            const items = Array.isArray(o.items) ? o.items : Object.values(o.items || {});
            items.forEach(it => {
                if (!it || !it.name) return;
                const qty = Number(it.qty || it.quantity) || 1;
                const lineTotal = (Number(it.price) || 0) * qty;
                if (!itemMap[it.name]) itemMap[it.name] = { qty: 0, total: 0 };
                itemMap[it.name].qty += qty;
                itemMap[it.name].total += lineTotal;
            });
        });

        const totalExpenses = expenses.reduce((sum, e) => sum + (Number(e.amount) || 0), 0);
        const netProfit = totalSales - totalExpenses;
        const isProfit = netProfit >= 0;

        const itemRows = Object.entries(itemMap).map(([name, info]) => `
            <tr>
                <td style="padding:7px 8px; border-bottom:1px solid #e2e8f0; font-weight:600; color:#0f172a;">${name}</td>
                <td style="padding:7px 8px; border-bottom:1px solid #e2e8f0; text-align:center; color:#334155;">${info.qty}</td>
                <td style="padding:7px 8px; border-bottom:1px solid #e2e8f0; text-align:right; font-weight:700; color:#0f172a;">₹${info.total.toLocaleString('en-IN')}</td>
            </tr>
        `).join('');

        const expenseRows = expenses.map(e => `
            <tr>
                <td style="padding:7px 8px; border-bottom:1px solid #e2e8f0; font-weight:600; color:#0f172a;">${e.title}</td>
                <td style="padding:7px 8px; border-bottom:1px solid #e2e8f0; color:#475569; font-size:12px;">${e.category || 'Other'} (${e.mode || 'Cash'})</td>
                <td style="padding:7px 8px; border-bottom:1px solid #e2e8f0; text-align:right; font-weight:700; color:#dc2626;">-₹${Number(e.amount).toLocaleString('en-IN')}</td>
            </tr>
        `).join('');

        const waSummaryText = encodeURIComponent(
            `📊 *${cafeName} — Day-End Report (${todayISO})*\n\n` +
            `💰 *Total Kamani (Sales):* ₹${totalSales}\n` +
            `💸 *Total Expenses:* -₹${totalExpenses}\n` +
            `✅ *${isProfit ? 'Net Profit (Bachat)' : 'Net Loss'}:* ${isProfit ? '' : '-'}₹${Math.abs(netProfit)}\n` +
            `🧾 *Total Orders:* ${orders.length}`
        );

        const modal = document.createElement('div');
        modal.id = 'dp-dayend-report-modal';
        modal.style.cssText = 'position:fixed; inset:0; background:rgba(15,23,42,0.86); z-index:2147483647; overflow-y:auto; padding:16px; font-family:system-ui,-apple-system,sans-serif;';

        modal.innerHTML = `
            <div id="dp-dayend-report-card" style="background:#ffffff; max-width:640px; margin:0 auto; border-radius:18px; padding:22px 20px; box-shadow:0 24px 60px rgba(0,0,0,0.45);">
                <div class="dp-no-print" style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:16px; padding-bottom:12px; border-bottom:1px solid #e2e8f0;">
                    <div style="display:flex; gap:8px; flex-wrap:wrap;">
                        <button type="button" id="dp-print-dayend-btn"
                            style="background:#f97316; color:#fff; border:none; padding:10px 15px; border-radius:10px; font-size:13px; font-weight:800; cursor:pointer;">
                            🖨️ Save / Print PDF
                        </button>
                        <a href="https://wa.me/?text=${waSummaryText}" target="_blank"
                            style="background:#16a34a; color:#fff; text-decoration:none; padding:10px 14px; border-radius:10px; font-size:13px; font-weight:800; display:inline-flex; align-items:center;">
                            📲 Send on WhatsApp
                        </a>
                    </div>
                    <button type="button" id="dp-close-dayend-btn"
                        style="background:#f1f5f9; color:#0f172a; border:none; padding:10px 14px; border-radius:10px; font-size:13px; font-weight:800; cursor:pointer;">
                        ✕ Close
                    </button>
                </div>

                <div style="display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; gap:8px; border-bottom:2px solid #0f172a; padding-bottom:12px; margin-bottom:16px;">
                    <div>
                        <div style="font-size:11px; font-weight:800; color:#f97316; text-transform:uppercase; letter-spacing:0.5px;">Day-End Profit & Loss Report</div>
                        <h2 style="margin:2px 0 0; font-size:21px; font-weight:900; color:#0f172a;">${cafeName}</h2>
                        ${settings.fssai ? `<div style="font-size:11px; color:#64748b; margin-top:2px;">FSSAI: ${settings.fssai}</div>` : ''}
                    </div>
                    <div style="text-align:right; font-size:12px; color:#334155;">
                        <div><strong>Date:</strong> ${todayISO}</div>
                        <div><strong>Total Orders:</strong> ${orders.length}</div>
                    </div>
                </div>

                <div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:10px; margin-bottom:16px;">
                    <div style="background:#f0fdf4; border:1.5px solid #86efac; border-radius:12px; padding:12px;">
                        <div style="font-size:10.5px; font-weight:800; color:#15803d; text-transform:uppercase;">Total Sales (Kamani)</div>
                        <div style="font-size:20px; font-weight:900; color:#0f172a; margin-top:4px;">₹${totalSales.toLocaleString('en-IN')}</div>
                        <div style="font-size:10.5px; color:#475569; margin-top:3px;">Cash: ₹${cashSales} • UPI: ₹${upiSales}</div>
                    </div>

                    <div style="background:#fef2f2; border:1.5px solid #fca5a5; border-radius:12px; padding:12px;">
                        <div style="font-size:10.5px; font-weight:800; color:#b91c1c; text-transform:uppercase;">Total Expenses</div>
                        <div style="font-size:20px; font-weight:900; color:#dc2626; margin-top:4px;">-₹${totalExpenses.toLocaleString('en-IN')}</div>
                        <div style="font-size:10.5px; color:#475569; margin-top:3px;">${expenses.length} expense entries</div>
                    </div>

                    <div style="background:${isProfit ? '#eff6ff' : '#fff1f2'}; border:1.5px solid ${isProfit ? '#93c5fd' : '#fda4af'}; border-radius:12px; padding:12px;">
                        <div style="font-size:10.5px; font-weight:800; color:${isProfit ? '#1d4ed8' : '#be123c'}; text-transform:uppercase;">
                            ${isProfit ? 'Net Profit (Bachat)' : 'Net Loss'}
                        </div>
                        <div style="font-size:20px; font-weight:900; color:${isProfit ? '#1e3a8a' : '#be123c'}; margin-top:4px;">
                            ${isProfit ? '' : '-'}₹${Math.abs(netProfit).toLocaleString('en-IN')}
                        </div>
                        <div style="font-size:10.5px; color:#475569; margin-top:3px;">Sales minus Expenses</div>
                    </div>
                </div>

                <div style="margin-bottom:18px;">
                    <h3 style="margin:0 0 8px; font-size:14px; font-weight:900; color:#0f172a; text-transform:uppercase;">💸 Today's Expenses Breakdown</h3>
                    ${expenses.length ? `
                        <table style="width:100%; border-collapse:collapse; font-size:13px;">
                            <thead>
                                <tr style="background:#f8fafc; text-align:left;">
                                    <th style="padding:7px 8px; border-bottom:1.5px solid #cbd5e1; color:#475569;">Expense</th>
                                    <th style="padding:7px 8px; border-bottom:1.5px solid #cbd5e1; color:#475569;">Category</th>
                                    <th style="padding:7px 8px; border-bottom:1.5px solid #cbd5e1; text-align:right; color:#475569;">Amount</th>
                                </tr>
                            </thead>
                            <tbody>${expenseRows}</tbody>
                        </table>
                    ` : `<div style="font-size:12.5px; color:#64748b; padding:8px; background:#f8fafc; border-radius:8px;">No expenses recorded today.</div>`}
                </div>

                <div style="margin-bottom:14px;">
                    <h3 style="margin:0 0 8px; font-size:14px; font-weight:900; color:#0f172a; text-transform:uppercase;">🍽️ Item-Wise Sales Summary</h3>
                    ${itemRows ? `
                        <table style="width:100%; border-collapse:collapse; font-size:13px;">
                            <thead>
                                <tr style="background:#f8fafc; text-align:left;">
                                    <th style="padding:7px 8px; border-bottom:1.5px solid #cbd5e1; color:#475569;">Item Name</th>
                                    <th style="padding:7px 8px; border-bottom:1.5px solid #cbd5e1; text-align:center; color:#475569;">Qty Sold</th>
                                    <th style="padding:7px 8px; border-bottom:1.5px solid #cbd5e1; text-align:right; color:#475569;">Total</th>
                                </tr>
                            </thead>
                            <tbody>${itemRows}</tbody>
                        </table>
                    ` : `<div style="font-size:12.5px; color:#64748b; padding:8px; background:#f8fafc; border-radius:8px;">No completed orders today.</div>`}
                </div>

                <div style="text-align:center; font-size:11px; color:#94a3b8; border-top:1px solid #e2e8f0; padding-top:10px; margin-top:12px;">
                    Generated by DinePlus POS • Powered by Klyntra Technologies
                </div>
            </div>
        `;

        document.body.appendChild(modal);
        modal.querySelector('#dp-close-dayend-btn').onclick = () => modal.remove();
        modal.querySelector('#dp-print-dayend-btn').onclick = () => window.print();
    }

    // Intercept EVERY Day-End Report / PDF button across Owner Dashboard & Control Panel
    document.addEventListener('click', function (e) {
        const target = e.target.closest('button, div, li, a');
        if (!target) return;
        const txt = (target.textContent || '').trim();
        if (/day[\s-]*end/i.test(txt) && txt.length < 55) {
            e.preventDefault();
            e.stopImmediatePropagation();
            const menu = document.getElementById('owner-dropdown-menu');
            if (menu) menu.style.display = 'none';
            openProfitDayEndReport27();
        }
    }, true);

    setInterval(() => {
        setupControlPanel26();
        injectExpensesNavbarTab26();
    }, 500);
})();

/* ==========================================================================
   PHASE 28: QR CUSTOMER SILENT ORDER + CROSS-DEVICE FIREBASE SYNC + OWNER BELL
   ========================================================================== */
(function () {
    function getCafeId28() {
        const params = new URLSearchParams(window.location.search);
        const urlCafe = (params.get('cafe') || '').trim();
        if (urlCafe) return urlCafe;
        return sessionStorage.getItem('dinepulse_active_cafe_id') ||
               localStorage.getItem('dinepulse_last_cafe_id') ||
               'dinepluspos';
    }

    function getTodayISO28() {
        const d = new Date();
        const yyyy = d.getFullYear();
        const mm = String(d.getMonth() + 1).padStart(2, '0');
        const dd = String(d.getDate()).padStart(2, '0');
        return `${yyyy}-${mm}-${dd}`;
    }

    // Detect if this phone is opened by a Customer scanning QR vs Owner POS
    function isCustomerQrView28() {
        const params = new URLSearchParams(window.location.search);
        if (params.has('admin')) return false;
        const view = (params.get('view') || params.get('mode') || '').toLowerCase();
        if (view === 'customer' || view === 'qr' || params.get('qr') === '1') return true;

        // If opened via ?table=... without active admin session
        if (params.has('table')) {
            const dashBtn = Array.from(document.querySelectorAll('button, a')).find(el =>
                (el.textContent || '').trim() === 'Owner Dashboard'
            );
            if (!dashBtn || dashBtn.offsetParent === null) return true;
        }

        // Check if header pill is switched to "Menu View"
        const header = document.querySelector('header, nav, .navbar');
        if (header && (header.textContent || '').includes('Menu View')) return true;

        return false;
    }

    /* ----------------------------------------------------------------------
       1. MUTE BELL ON CUSTOMER'S PHONE (ONLY OWNER'S PHONE SHOULD RING)
       ---------------------------------------------------------------------- */
    const origOscStart28 = OscillatorNode.prototype.start;
    OscillatorNode.prototype.start = function (...args) {
        if (isCustomerQrView28()) {
            // Keep customer's phone completely silent when they place an order
            return;
        }
        return origOscStart28.apply(this, args);
    };

    // Loud Swiggy / Zomato Partner Double-Ring Bell (Plays ONLY on Owner's Device)
    function playOwnerPartnerBell28() {
        if (isCustomerQrView28()) return;
        try {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (!AudioCtx) return;
            if (!window._dpAudioCtx) window._dpAudioCtx = new AudioCtx();
            const ctx = window._dpAudioCtx;
            if (ctx.state === 'suspended') ctx.resume().catch(() => {});

            const compressor = ctx.createDynamicsCompressor();
            compressor.threshold.setValueAtTime(-14, ctx.currentTime);
            compressor.knee.setValueAtTime(12, ctx.currentTime);
            compressor.ratio.setValueAtTime(8, ctx.currentTime);
            compressor.attack.setValueAtTime(0.003, ctx.currentTime);
            compressor.release.setValueAtTime(0.15, ctx.currentTime);
            compressor.connect(ctx.destination);

            const strikeNote = (startTime, freq, duration, vol) => {
                const osc1 = ctx.createOscillator();
                const gain1 = ctx.createGain();
                osc1.type = 'triangle';
                osc1.frequency.setValueAtTime(freq, startTime);
                gain1.gain.setValueAtTime(0.001, startTime);
                gain1.gain.exponentialRampToValueAtTime(vol, startTime + 0.012);
                gain1.gain.exponentialRampToValueAtTime(0.0008, startTime + duration);
                osc1.connect(gain1);
                gain1.connect(compressor);
                origOscStart28.call(osc1, startTime);
                osc1.stop(startTime + duration + 0.02);

                const osc2 = ctx.createOscillator();
                const gain2 = ctx.createGain();
                osc2.type = 'sine';
                osc2.frequency.setValueAtTime(freq * 2, startTime);
                gain2.gain.setValueAtTime(0.001, startTime);
                gain2.gain.exponentialRampToValueAtTime(vol * 0.55, startTime + 0.008);
                gain2.gain.exponentialRampToValueAtTime(0.0005, startTime + duration * 0.65);
                osc2.connect(gain2);
                gain2.connect(compressor);
                origOscStart28.call(osc2, startTime);
                osc2.stop(startTime + duration + 0.02);
            };

            const now = ctx.currentTime + 0.02;
            // Ring 1
            strikeNote(now + 0.00, 659.25, 0.35, 0.85);
            strikeNote(now + 0.12, 880.00, 0.35, 0.90);
            strikeNote(now + 0.24, 1108.73, 0.45, 0.95);
            strikeNote(now + 0.36, 1318.51, 0.65, 1.00);
            // Ring 2
            const r2 = now + 0.65;
            strikeNote(r2 + 0.00, 659.25, 0.35, 0.85);
            strikeNote(r2 + 0.12, 880.00, 0.35, 0.90);
            strikeNote(r2 + 0.24, 1108.73, 0.45, 0.95);
            strikeNote(r2 + 0.36, 1318.51, 0.75, 1.00);
        } catch (e) {}
    }

    // Unlock mobile AudioContext on Owner's first touch so incoming orders always ring loudly
    function unlockOwnerAudio28() {
        if (isCustomerQrView28()) return;
        try {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (!AudioCtx) return;
            if (!window._dpAudioCtx) window._dpAudioCtx = new AudioCtx();
            if (window._dpAudioCtx.state === 'suspended') {
                window._dpAudioCtx.resume().catch(() => {});
            }
        } catch (e) {}
    }
    ['touchstart', 'click'].forEach(evt => {
        document.addEventListener(evt, unlockOwnerAudio28, { passive: true });
    });

    /* ----------------------------------------------------------------------
       2. ENSURE QR CODE ALWAYS ENCODES EXACT ?cafe=...&table=...&view=customer
       ---------------------------------------------------------------------- */
    function patchQrCodeModalLinks28() {
        const cid = getCafeId28();
        const tableSel = document.getElementById('table-options');
        const tableVal = tableSel ? (tableSel.value || 'Table 1') : 'Table 1';

        const cleanQrUrl = new URL(window.location.origin + window.location.pathname);
        cleanQrUrl.searchParams.set('cafe', cid);
        cleanQrUrl.searchParams.set('table', tableVal);
        cleanQrUrl.searchParams.set('view', 'customer');
        const finalQrHref = cleanQrUrl.toString();

        // Update any QR image inside visible QR modal so scanning opens exact outlet in Customer Mode
        document.querySelectorAll('img').forEach(img => {
            if (!img.src || img.dataset.qrPatched28 === finalQrHref) return;
            if (img.src.includes('qrserver.com') || img.src.includes('chart.googleapis.com') || (img.alt || '').toLowerCase().includes('qr')) {
                img.dataset.qrPatched28 = finalQrHref;
                img.src = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(finalQrHref)}`;
            }
        });
    }

    /* ----------------------------------------------------------------------
       3. CAPTURE ORDER ON CUSTOMER PHONE & PUSH DIRECTLY TO FIREBASE
       ---------------------------------------------------------------------- */
    let lastQrPushSig28 = '';
    let lastQrPushTime28 = 0;

    function extractCartItemsFromDomOrStorage28() {
        // Try reading from common localStorage cart keys first
        const cartKeys = ['dinepulse_cart', 'cart', 'dp_cart', `dinepulse_cart_${getCafeId28()}`];
        for (const k of cartKeys) {
            try {
                const raw = JSON.parse(localStorage.getItem(k) || 'null');
                if (Array.isArray(raw) && raw.length) {
                    return raw.map(it => ({
                        name: it.name || it.title || 'Item',
                        price: Number(it.price) || 0,
                        qty: Number(it.qty || it.quantity) || 1
                    }));
                }
            } catch (e) {}
        }

        // Fallback: scrape visible cart rows inside checkout modal
        const items = [];
        const modal = Array.from(document.querySelectorAll('div')).find(d => {
            const t = d.textContent || '';
            return (t.includes('Place Order') || t.includes('Confirm Order')) && d.offsetHeight > 180 && d.offsetHeight < 900;
        });
        if (modal) {
            modal.querySelectorAll('div, li, tr').forEach(row => {
                if (row.children.length > 4) return;
                const txt = (row.textContent || '').trim();
                const m = txt.match(/^([A-Za-z0-9\s&()+-]{2,40})\s*(?:x|\*|×)?\s*(\d+)?\s*₹\s*(\d+)/);
                if (m && !txt.toLowerCase().includes('total')) {
                    const qty = Number(m[2]) || 1;
                    const rowPrice = Number(m[3]) || 0;
                    items.push({
                        name: m[1].trim(),
                        qty,
                        price: qty > 0 ? Math.round(rowPrice / qty) : rowPrice
                    });
                }
            });
        }
        return items;
    }

    document.addEventListener('click', function (e) {
        const btn = e.target.closest('button');
        if (!btn) return;
        const btnText = (btn.textContent || '').trim();
        if (!/(place\s*order|confirm\s*order|submit\s*order|send\s*order)/i.test(btnText)) return;

        const cid = getCafeId28();
        const params = new URLSearchParams(window.location.search);
        const tableSel = document.getElementById('table-options');
        const tableName = params.get('table') || (tableSel ? tableSel.value : 'Table 1') || 'Table 1';

        const items = extractCartItemsFromDomOrStorage28();
        let totalAmt = items.reduce((s, it) => s + (it.price * it.qty), 0);

        // If totalAmt is 0, read grand total ₹ number from modal text
        if (!totalAmt) {
            const box = btn.closest('div[style*="fixed"], div[class*="modal"], form') || document.body;
            const matches = Array.from((box.textContent || '').matchAll(/₹\s*(\d+(?:\.\d+)?)/g)).map(m => Number(m[1]));
            if (matches.length) totalAmt = Math.max(...matches);
        }

        if (!totalAmt && !items.length) return;

        // Read optional customer name & phone from modal inputs
        const scope = btn.closest('div[style*="fixed"], div[class*="modal"], form') || document;
        const inputs = Array.from(scope.querySelectorAll('input'));
        const nameInp = inputs.find(i => /name/i.test(i.placeholder || i.name || i.id || ''));
        const phoneInp = inputs.find(i => i.type === 'tel' || /phone|mobile|whatsapp/i.test(i.placeholder || i.name || i.id || ''));

        const sig = `${cid}|${tableName}|${totalAmt}|${items.length}`;
        if (sig === lastQrPushSig28 && Date.now() - lastQrPushTime28 < 5000) return;
        lastQrPushSig28 = sig;
        lastQrPushTime28 = Date.now();

        const orderId = 'ORD_' + Date.now();
        const orderPayload = {
            id: orderId,
            orderId: orderId,
            cafeId: cid,
            table: tableName,
            customerName: (nameInp?.value || '').trim() || 'QR Guest',
            customerPhone: (phoneInp?.value || '').trim() || '',
            items: items.length ? items : [{ name: 'QR Menu Order', qty: 1, price: totalAmt }],
            total: totalAmt,
            grandTotal: totalAmt,
            status: 'pending',
            paymentMode: 'Pending',
            source: 'QR Scan',
            date: getTodayISO28(),
            createdAt: Date.now()
        };

        if (typeof firebase !== 'undefined' && firebase.apps.length) {
            firebase.database().ref(`tenants/${cid}/orders/${orderId}`).set(orderPayload).catch(() => {});
            firebase.database().ref(`cafes/${cid}/orders/${orderId}`).set(orderPayload).catch(() => {});
        }
    }, true);

    /* ----------------------------------------------------------------------
       4. REAL-TIME INCOMING ORDER LISTENER & ALERT ON OWNER'S PHONE
       ---------------------------------------------------------------------- */
    let listeningCafe28 = '';
    const knownOrderIds28 = new Set();
    let recentAlertSigs28 = [];
    let initialSnapshotDone28 = false;

    function showOwnerNewOrderBanner28(order) {
        const old = document.getElementById('dp-owner-live-order-toast');
        if (old) old.remove();

        const toast = document.createElement('div');
        toast.id = 'dp-owner-live-order-toast';
        toast.style.cssText = 'position:fixed; top:14px; left:50%; transform:translateX(-50%); width:92%; max-width:420px; background:#0f172a; color:#fff; border:2px solid #f97316; border-radius:16px; padding:14px 16px; z-index:2147483647; box-shadow:0 20px 50px rgba(0,0,0,0.5); font-family:system-ui,-apple-system,sans-serif; display:flex; align-items:center; justify-content:space-between; gap:10px;';
        toast.innerHTML = `
            <div>
                <div style="font-size:11px; font-weight:800; color:#fb923c; text-transform:uppercase; letter-spacing:0.5px;">🔔 New QR Order Received!</div>
                <div style="font-size:15px; font-weight:900; margin-top:2px;">${order.table || 'Counter'} • ₹${Number(order.total || order.grandTotal || 0).toLocaleString('en-IN')}</div>
                <div style="font-size:11.5px; color:#cbd5e1; margin-top:1px;">Customer: ${order.customerName || 'Guest'}</div>
            </div>
            <button type="button" id="dp-view-new-order-btn"
                style="background:#f97316; color:#fff; border:none; padding:9px 13px; border-radius:10px; font-size:12.5px; font-weight:800; cursor:pointer; white-space:nowrap;">
                View Order →
            </button>
        `;
        document.body.appendChild(toast);

        toast.querySelector('#dp-view-new-order-btn').onclick = () => {
            toast.remove();
            const dashBtn = Array.from(document.querySelectorAll('button, a')).find(el =>
                (el.textContent || '').trim() === 'Owner Dashboard'
            );
            if (dashBtn) dashBtn.click();
        };

        setTimeout(() => { if (toast.parentNode) toast.remove(); }, 12000);
    }

    function syncOrderIntoLocalStorage28(cid, key, order) {
        ['dinepulse_orders', `dinepulse_orders_${cid}`].forEach(storageKey => {
            try {
                const raw = JSON.parse(localStorage.getItem(storageKey) || '{}');
                if (Array.isArray(raw)) {
                    if (!raw.some(x => x && (x.id === key || x.orderId === key))) {
                        raw.unshift({ ...order, id: key });
                        localStorage.setItem(storageKey, JSON.stringify(raw));
                    }
                } else {
                    const obj = raw || {};
                    if (!obj[key]) {
                        obj[key] = { ...order, id: key };
                        localStorage.setItem(storageKey, JSON.stringify(obj));
                    }
                }
            } catch (e) {}
        });
    }

    function handleIncomingOrderSnapshot28(cid, key, order) {
        if (!order || typeof order !== 'object') return;
        if (knownOrderIds28.has(key)) return;
        knownOrderIds28.add(key);

        syncOrderIntoLocalStorage28(cid, key, order);

        if (!initialSnapshotDone28) return;

        // Ignore old orders older than 3 minutes
        const created = Number(order.createdAt || order.timestamp || Date.now());
        if (Date.now() - created > 180000) return;

        // Deduplicate if both tenants/ and cafes/ fire for the exact same order
        const sig = `${order.table || ''}|${order.total || order.grandTotal || 0}`;
        const now = Date.now();
        recentAlertSigs28 = recentAlertSigs28.filter(x => now - x.t < 6000);
        if (recentAlertSigs28.some(x => x.sig === sig)) return;
        recentAlertSigs28.push({ sig, t: now });

        // Ring loud partner bell ONLY on Owner's phone & show alert banner
        playOwnerPartnerBell28();
        showOwnerNewOrderBanner28(order);
    }

    function startOwnerFirebaseOrderListener28() {
        if (isCustomerQrView28()) return;
        if (typeof firebase === 'undefined' || !firebase.apps.length) return;

        const cid = getCafeId28();
        if (listeningCafe28 === cid) return;
        listeningCafe28 = cid;
        initialSnapshotDone28 = false;

        const paths = [`tenants/${cid}/orders`, `cafes/${cid}/orders`];
        paths.forEach(path => {
            const ref = firebase.database().ref(path);
            ref.once('value').then(snap => {
                const val = snap.val() || {};
                Object.entries(val).forEach(([k, v]) => {
                    knownOrderIds28.add(k);
                    syncOrderIntoLocalStorage28(cid, k, v);
                });
                setTimeout(() => { initialSnapshotDone28 = true; }, 1000);
            }).catch(() => {
                initialSnapshotDone28 = true;
            });

            ref.on('child_added', snap => {
                handleIncomingOrderSnapshot28(cid, snap.key, snap.val());
            });
        });
    }

    setInterval(() => {
        patchQrCodeModalLinks28();
        startOwnerFirebaseOrderListener28();
    }, 700);
})();

// પેજ લોડ થાય ત્યારે બધી આઈટમ્સ બતાવો
renderMenu('All');