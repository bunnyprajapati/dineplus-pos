/* ==========================================================================
   DINEPLUS POS — UNIFIED, CLEAN & CONFLICT-FREE CORE ENGINE
   Powered by Klyntra Technologies
   ========================================================================== */

// --- 1. Core Navigation & Tab Switching ---
function switchTab(viewId, clickedBtn) {
    document.querySelectorAll('.view').forEach(section => {
        section.classList.remove('active');
        section.style.display = '';
    });
    const targetView = document.getElementById(viewId);
    if (targetView) targetView.classList.add('active');

    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    if (clickedBtn) clickedBtn.classList.add('active');

    if (viewId === 'customer-view' && typeof window.renderCustomerLiveTracker === 'function') {
        window.renderCustomerLiveTracker();
    } else if (viewId === 'owner-view' && typeof window.renderOwnerDashboard === 'function') {
        window.renderOwnerDashboard();
    } else if (viewId === 'inventory-view' && typeof window.renderInventory === 'function') {
        window.renderInventory();
    } else if (viewId === 'expenses-view' && typeof window.renderExpensesView === 'function') {
        window.renderExpensesView();
    }
    if (typeof updateFloatingCart === 'function') updateFloatingCart();
}

// --- 2. Custom Table Dropdown Logic ---
function toggleTableDropdown() {
    const opts = document.getElementById('table-options');
    const arrow = document.getElementById('table-arrow');
    if (opts) opts.classList.toggle('show');
    if (arrow) arrow.classList.toggle('rotate');
}

function selectTable(tableName, element) {
    const label = document.getElementById('selected-table-text');
    const input = document.getElementById('table-select');
    if (label) label.innerHTML = `<i class="fa-solid fa-chair"></i> ${tableName}`;
    if (input) input.value = tableName;

    document.querySelectorAll('.custom-option').forEach(opt => opt.classList.remove('active'));
    if (element) element.classList.add('active');

    toggleTableDropdown();
}

window.addEventListener('click', function (e) {
    if (!e.target.closest('.custom-select-wrapper')) {
        const dropdown = document.getElementById('table-options');
        const arrow = document.getElementById('table-arrow');
        if (dropdown && dropdown.classList.contains('show')) {
            dropdown.classList.remove('show');
            if (arrow) arrow.classList.remove('rotate');
        }
    }
});

// --- 3. Default Menu, Cart & Orders State ---
const defaultMenuSeed = [
    { id: 1, name: "Classic Cold Coffee", category: "Coffee & Shakes", price: 110, stock: 15, desc: "Rich espresso blended with chilled milk", icon: "fa-mug-saucer" },
    { id: 2, name: "Hazelnut Frappe", category: "Coffee & Shakes", price: 140, stock: 15, desc: "Creamy roasted hazelnut shake", icon: "fa-blender" },
    { id: 3, name: "Veg Grilled Sandwich", category: "Sandwiches & Fries", price: 120, stock: 15, desc: "Freshly prepared with cheese & veggies", icon: "fa-bread-slice" },
    { id: 4, name: "Peri Peri French Fries", category: "Sandwiches & Fries", price: 95, stock: 15, desc: "Crispy golden fries with spicy seasoning", icon: "fa-utensils" },
    { id: 5, name: "Margherita Cheese Pizza", category: "Pizza", price: 180, stock: 15, desc: "Classic mozzarella & basil thin crust", icon: "fa-pizza-slice" },
    { id: 6, name: "Farmhouse Veggie Pizza", category: "Pizza", price: 220, stock: 15, desc: "Loaded with bell peppers, olives & corn", icon: "fa-pizza-slice" },
    { id: 7, name: "Classic Eggless Tiramisu", category: "Desserts", price: 150, stock: 15, desc: "Coffee-soaked layers with mascarpone cream", icon: "fa-cake-candles" }
];

const menuItems = JSON.parse(JSON.stringify(defaultMenuSeed));
let cart = {};
let currentCategory = 'All';
var orders = orders || [];
var orderCounter = orderCounter || 1;
var currentOrderFilter = 'All';

// --- 4. Customer Menu Rendering & Cart Actions ---
function renderItemIconHtml(icon, category) {
    const val = String(icon || '').trim();
    if (/^(https?:\/\/|data:image\/)/i.test(val)) {
        return `<img src="${val}" alt="" class="dp-item-img">`;
    }
    if (val.startsWith('fa-')) {
        return `<i class="fa-solid ${val}"></i>`;
    }
    if (val) {
        return `<span class="dp-item-emoji">${val}</span>`;
    }
    const cat = String(category || '').toLowerCase();
    if (cat.includes('dabeli')) return `<span class="dp-item-emoji">🍔</span>`;
    if (cat.includes('rotlo')) return `<span class="dp-item-emoji">🍲</span>`;
    if (cat.includes('maggi') || cat.includes('noodle')) return `<span class="dp-item-emoji">🍜</span>`;
    return `<i class="fa-solid fa-utensils"></i>`;
}

function syncDynamicCategoryTabs() {
    const catBar = document.querySelector('.category-tabs, .menu-categories');
    if (!catBar) return;

    const hasOffers = menuItems.some(m => m.category === 'Offers & Combos' || m.offerTag);
    const uniqueCats = [];
    menuItems.forEach(m => {
        const c = String(m.category || '').trim();
        if (c && c !== 'Offers & Combos' && !uniqueCats.includes(c)) {
            uniqueCats.push(c);
        }
    });

    const tabs = ['All'];
    if (hasOffers) tabs.push('Offers & Combos');
    tabs.push(...uniqueCats);

    // Jo active category nava outlet na menu ma na hoy to All par reset
    if (currentCategory && !tabs.some(t => t.toLowerCase() === currentCategory.toLowerCase())) {
        currentCategory = 'All';
    }

    const sig = tabs.join('|');
    if (catBar.dataset.dpCats !== sig) {
        catBar.dataset.dpCats = sig;
        catBar.innerHTML = '';
        tabs.forEach(cat => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'cat-btn';
            btn.dataset.cat = cat;
            btn.textContent = cat === 'Offers & Combos' ? '🔥 Offers & Combos' : cat;
            btn.addEventListener('click', () => filterItems(cat, btn));
            catBar.appendChild(btn);
        });
    }

    catBar.querySelectorAll('.cat-btn').forEach(btn => {
        const btnCat = btn.dataset.cat || btn.textContent.trim();
        btn.classList.toggle('active', btnCat.toLowerCase() === (currentCategory || 'All').toLowerCase());
    });
}

function renderMenu(selectedCategory = currentCategory) {
    currentCategory = selectedCategory;
    const grid = document.getElementById('menu-grid');
    if (!grid) return;

    // Ensure "Offers & Combos" filter tab appears automatically when offers exist
   syncDynamicCategoryTabs();
    selectedCategory = currentCategory;

    const filtered = (!selectedCategory || selectedCategory.toLowerCase() === 'all')
        ? menuItems
        : menuItems.filter(item =>
            (item.category || '').toLowerCase() === selectedCategory.toLowerCase() ||
            (selectedCategory === 'Offers & Combos' && item.offerTag)
        );

    grid.innerHTML = filtered.map(item => {
        const stock = item.stock !== undefined ? Number(item.stock) : 15;
        const isOut = stock <= 0;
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
            : `<span class="item-status">Available (${stock})</span>`;

        const offerBadgeHTML = item.offerTag
            ? `<div class="menu-offer-badge"><i class="fa-solid fa-tag"></i> ${item.offerTag}</div>`
            : '';

        const mrpHTML = (item.originalPrice && Number(item.originalPrice) > Number(item.price))
            ? `<span class="menu-mrp-strike">₹${item.originalPrice}</span> `
            : '';

        return `
        <div class="menu-card ${isOut ? 'sold-out' : ''}" data-item-id="${item.id}">
            <div class="card-top">
                <div class="item-icon-box">
                    ${renderItemIconHtml(item.icon, item.category)}
                </div>
                <div class="item-details">
                    ${offerBadgeHTML}
                    <div class="item-cat-row">
                        <span class="veg-badge"></span>
                        <span>${item.category}</span>
                    </div>
                    <div class="item-title">${item.name}</div>
                    <div class="item-price-row">
                        <span class="item-price">${mrpHTML}₹${item.price}</span>
                        ${statusHTML}
                    </div>
                </div>
            </div>
            <div class="card-bottom">
                <span class="item-desc">${item.desc || ''}</span>
                ${actionHTML}
            </div>
        </div>
        `;
    }).join('');

    if (typeof window.renderCustomerLiveTracker === 'function') {
        window.renderCustomerLiveTracker();
    }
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

    if (clickedBtn) clickedBtn.classList.add('active');
    renderMenu(category);
}

function refreshSingleMenuCard(id) {
    const card = document.querySelector(`.menu-card[data-item-id="${id}"]`);
    const item = menuItems.find(m => m.id == id);
    if (!card || !item) return;

    const bottom = card.querySelector('.card-bottom');
    if (!bottom) return;

    const stock = item.stock !== undefined ? Number(item.stock) : 15;
    const isOut = stock <= 0;
    const qty = cart[item.id] || 0;
    const oldCtrl = bottom.querySelector('.add-btn, .qty-control, .sold-out-btn');

    // Qty 1 -> 2 -> 3 ma khali number badal (pill flash pan nahi thay!)
    if (!isOut && qty > 0 && oldCtrl && oldCtrl.classList.contains('qty-control')) {
        const cnt = oldCtrl.querySelector('.qty-count');
        if (cnt) cnt.textContent = qty;
        return;
    }

    let nextHtml = '';
    if (isOut) {
        nextHtml = `<button class="sold-out-btn" disabled>Sold Out</button>`;
    } else if (qty === 0) {
        nextHtml = `<button class="add-btn" onclick="addToCart(${item.id})">+ ADD</button>`;
    } else {
        nextHtml = `<div class="qty-control">
            <button class="qty-btn" onclick="updateQty(${item.id}, -1)">-</button>
            <span class="qty-count">${qty}</span>
            <button class="qty-btn" onclick="updateQty(${item.id}, 1)">+</button>
        </div>`;
    }
    if (oldCtrl) oldCtrl.outerHTML = nextHtml;
}

function refreshSingleMenuCard(id) {
    const card = document.querySelector(`.menu-card[data-item-id="${id}"]`);
    const item = menuItems.find(m => m.id == id);
    if (!card || !item) return;

    const bottom = card.querySelector('.card-bottom');
    if (!bottom) return;

    const stock = item.stock !== undefined ? Number(item.stock) : 15;
    const isOut = stock <= 0;
    const qty = cart[item.id] || 0;
    const oldCtrl = bottom.querySelector('.add-btn, .qty-control, .sold-out-btn');

    // Qty 1 -> 2 -> 3 ma khali number badal (pill flash pan nahi thay!)
    if (!isOut && qty > 0 && oldCtrl && oldCtrl.classList.contains('qty-control')) {
        const cnt = oldCtrl.querySelector('.qty-count');
        if (cnt) cnt.textContent = qty;
        return;
    }

    let nextHtml = '';
    if (isOut) {
        nextHtml = `<button class="sold-out-btn" disabled>Sold Out</button>`;
    } else if (qty === 0) {
        nextHtml = `<button class="add-btn" onclick="addToCart(${item.id})">+ ADD</button>`;
    } else {
        nextHtml = `<div class="qty-control">
            <button class="qty-btn" onclick="updateQty(${item.id}, -1)">-</button>
            <span class="qty-count">${qty}</span>
            <button class="qty-btn" onclick="updateQty(${item.id}, 1)">+</button>
        </div>`;
    }
    if (oldCtrl) oldCtrl.outerHTML = nextHtml;
}

function addToCart(id) {
    cart[id] = 1;
    refreshSingleMenuCard(id);
    updateFloatingCart();
}

function updateQty(id, change) {
    if (!cart[id]) return;
    cart[id] += change;
    if (cart[id] <= 0) delete cart[id];
    refreshSingleMenuCard(id);
    updateFloatingCart();
}

function updateFloatingCart() {
    const bar = document.getElementById('floating-cart-bar');
    const countEl = document.getElementById('cart-bar-count');
    const totalEl = document.getElementById('cart-bar-total');
    if (!bar) return;

    let totalItems = 0;
    let totalPrice = 0;

    for (const [id, qty] of Object.entries(cart)) {
        const item = menuItems.find(m => m.id == id);
        if (item) {
            totalItems += qty;
            totalPrice += item.price * qty;
        }
    }

    const onCustomerTab = document.getElementById('customer-view')?.classList.contains('active');
    if (totalItems > 0 && onCustomerTab) {
        if (countEl) countEl.textContent = `${totalItems} ${totalItems === 1 ? 'Item' : 'Items'} Added`;
        if (totalEl) totalEl.textContent = `₹${totalPrice}`;
        bar.classList.add('show');
        document.body.classList.add('dp-cart-open');
    } else {
        bar.classList.remove('show');
        document.body.classList.remove('dp-cart-open');
    }
}

// --- 5. Cart Modal & Order Placement ---
window.renderCartItems = function () {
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

    const gst = 0;
    const grandTotal = subtotal;

    if (listEl) listEl.innerHTML = html;
    if (document.getElementById('bill-subtotal')) document.getElementById('bill-subtotal').textContent = `₹${subtotal}`;
    if (document.getElementById('bill-gst')) document.getElementById('bill-gst').textContent = `₹${gst}`;
    if (document.getElementById('bill-grand-total')) document.getElementById('bill-grand-total').textContent = `₹${grandTotal}`;
    if (document.getElementById('place-order-amount')) document.getElementById('place-order-amount').textContent = `₹${grandTotal}`;
};

window.openCartModal = function () {
    const modal = document.getElementById('cart-modal');
    if (!modal || Object.keys(cart).length === 0) return;

    const tableEl = document.getElementById('table-select');
    const labelEl = document.getElementById('modal-table-label');
    if (labelEl) labelEl.textContent = tableEl ? tableEl.value : 'Table 1';

    const bodyEl = document.getElementById('cart-modal-body');
    const successEl = document.getElementById('order-success-box');
    if (bodyEl) bodyEl.style.display = 'block';
    if (successEl) successEl.style.display = 'none';
    if (typeof window.syncStallCartField === 'function') window.syncStallCartField();

    window.renderCartItems();
    modal.classList.add('show');
    modal.style.display = 'flex';
};

window.closeCartModal = function () {
    const modal = document.getElementById('cart-modal');
    if (modal) {
        modal.classList.remove('show');
        modal.style.display = 'none';
    }
};

window.closeCartOutside = function (e) {
    if (e.target && e.target.id === 'cart-modal') window.closeCartModal();
};

window.changeCartQty = function (id, change) {
    updateQty(id, change);
    window.renderCartItems();
};

document.addEventListener('click', function (e) {
    if (
        e.target.closest('.modal-header button') ||
        e.target.closest('.close-modal-btn') ||
        e.target.closest('.done-btn')
    ) {
        window.closeCartModal();
    }
});

// --- 6. Owner Dashboard & Order Status ---
window.filterOwnerOrders = function (status, btn) {
    currentOrderFilter = status;
    document.querySelectorAll('.dash-filter-btn').forEach(b => {
        if (b.id !== 'dash-monthly-btn' && b.id !== 'dash-pdf-btn') {
            b.classList.remove('active');
        }
    });
    if (btn) btn.classList.add('active');
    window.renderOwnerDashboard(status);
};

window.renderOwnerDashboard = function (filterStatus = currentOrderFilter) {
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

    if (typeof window.syncDashboardProfitCard === 'function') {
        window.syncDashboardProfitCard(totalRevenue);
    }

    const filteredOrders = filterStatus === 'All'
        ? orders
        : orders.filter(o => (o.status || '').toLowerCase() === filterStatus.toLowerCase());

    if (filteredOrders.length === 0) {
        grid.innerHTML = `
            <div class="empty-orders-box">
                <i class="fa-solid fa-receipt"></i>
                <h4>No ${filterStatus === 'All' ? '' : filterStatus} Orders Yet</h4>
                <p>Customer Menu mathi order place karo etle ahi live dekhase.</p>
            </div>
        `;
    }

    grid.innerHTML = filteredOrders.map(order => {
        const itemsList = Array.isArray(order.items) ? order.items : [];
        const itemsHTML = itemsList.map(item => `
            <div class="kot-item-line">
                <span><strong>${item.qty || 1}x</strong> ${item.name}</span>
                <span>₹${(Number(item.price) || 0) * (Number(item.qty) || 1)}</span>
            </div>
        `).join('');

        const esc = window.escHtml || (s => String(s || ''));
        const noteHTML = order.note
            ? `<div class="kot-note"><i class="fa-regular fa-note-sticky"></i> Note: ${esc(order.note)}</div>`
            : '';

        const st = (order.status || 'Pending').trim();
        let actionBtnHTML = '';
        if (st === 'Pending') {
            actionBtnHTML = `<button class="status-action-btn btn-accept" onclick="updateOrderStatus(${order.id}, 'Preparing')">Accept & Cook</button>`;
        } else if (st === 'Preparing') {
            actionBtnHTML = `<button class="status-action-btn btn-ready" onclick="updateOrderStatus(${order.id}, 'Ready')">Mark Ready</button>`;
        } else if (st === 'Ready') {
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
                            ${(order.orderType === 'stall' || order.table === 'Counter' || order.customerName)
                                ? `<div class="order-id-badge"><span class="kot-token-pill">TOKEN ${order.tokenLabel || `#${String(order.id).padStart(2, '0')}`}</span></div>
                                   <div class="kot-cust-name"><i class="fa-solid fa-user" style="color:#ea580c;"></i> ${esc(order.customerName || 'Walk-in')}</div>`
                                : `<div class="order-id-badge">Order #${order.id} • ${esc(order.table || 'Table 1')}</div>`}
                            <div class="order-meta"><i class="fa-regular fa-clock"></i> ${order.time || ''}</div>
                        </div>
                        <span class="status-pill ${st}">${st}</span>
                    </div>
                    <div class="kot-items" style="margin-top: 10px;">
                        ${itemsHTML}
                    </div>
                    ${noteHTML ? `<div style="margin-top: 10px;">${noteHTML}</div>` : ''}
                </div>
                <div class="order-card-bottom">
                    <span class="order-total-amt">₹${order.total}</span>
                    <div class="kot-btn-group">
                        <button type="button" class="print-bill-mini-btn" onclick="openReceiptModal(${order.id})" title="Print / WhatsApp Bill">
                            <i class="fa-solid fa-print"></i> Bill
                        </button>
                        ${actionBtnHTML}
                    </div>
                </div>
            </div>
        `;
    }).join('');

    if (typeof window.savePosData === 'function') window.savePosData();
};

function findOrderByRef(ref) {
    const s = String(ref);
    return orders.find(o => o._fbKey && String(o._fbKey) === s) ||
           orders.find(o => String(o.id) === s) || null;
}

window.updateOrderStatus = function (orderRef, nextStatus) {
    const order = findOrderByRef(orderRef);
    if (!order) return;
    order.status = nextStatus;
    if (typeof window.patchOrderInCloud === 'function') {
        window.patchOrderInCloud(order, { status: nextStatus });
    }
    window.renderOwnerDashboard();
    if (typeof window.renderCustomerLiveTracker === 'function') {
        window.renderCustomerLiveTracker();
    }
};

window.completeOrderWithPayment = function (orderRef, method) {
    const order = findOrderByRef(orderRef);
    if (!order) return;
    order.status = 'Completed';
    order.paymentMethod = method;
    if (typeof window.patchOrderInCloud === 'function') {
        window.patchOrderInCloud(order, { status: 'Completed', paymentMethod: method });
    }
    window.renderOwnerDashboard();
    if (typeof window.renderCustomerLiveTracker === 'function') {
        window.renderCustomerLiveTracker();
    }
};

window.refreshDashboard = function () {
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

// --- 7. Inventory Management (Menu Stock, Price/Offer Editor & Raw Materials) ---
window.toggleAddItemForm = function () {
    const card = document.getElementById('add-item-card');
    if (card) card.style.display = card.style.display === 'none' ? 'block' : 'none';
};

window.addNewMenuItem = function () {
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
        "Desserts": "fa-cake-candles",
        "Offers & Combos": "fa-fire",
        "Dabeli": "🍔",
        "Vagharelo Rotlo": "🍲",
        "Maggi Masala": "🍜"
    };

    const newId = menuItems.length > 0 ? Math.max(...menuItems.map(i => Number(i.id) || 0)) + 1 : 1;
    menuItems.push({
        id: newId,
        name: name,
        category: category,
        price: price,
        stock: stock >= 0 ? stock : 10,
        desc: "Freshly added cafe special item",
        icon: iconMap[category] || "🍽️"
    });

    nameEl.value = '';
    priceEl.value = '';
    stockEl.value = '';
    window.toggleAddItemForm();

    if (typeof window.savePosData === 'function') window.savePosData();
    renderMenu(currentCategory);
    window.renderInventory();
};

window.adjustItemStock = function (id, change) {
    const item = menuItems.find(m => m.id === id);
    if (!item) return;
    item.stock = Math.max(0, (Number(item.stock) || 0) + change);
    if (item.stock === 0 && cart[id]) {
        delete cart[id];
        updateFloatingCart();
    }
    if (typeof window.savePosData === 'function') window.savePosData();
    renderMenu(currentCategory);
    window.renderInventory();
};

window.toggleStockStatus = function (id) {
    const item = menuItems.find(m => m.id === id);
    if (!item) return;
    item.stock = item.stock > 0 ? 0 : 15;
    if (item.stock === 0 && cart[id]) {
        delete cart[id];
        updateFloatingCart();
    }
    if (typeof window.savePosData === 'function') window.savePosData();
    renderMenu(currentCategory);
    window.renderInventory();
};

window.quickAdjustItemPrice = function (itemId, delta) {
    const item = menuItems.find(m => String(m.id) === String(itemId));
    if (!item) return;
    item.price = Math.max(5, (Number(item.price) || 0) + delta);
    if (typeof window.savePosData === 'function') window.savePosData();
    renderMenu(currentCategory);
    window.renderInventory();
};

window.renderInventory = function () {
    const tbody = document.getElementById('inventory-table-body');
    if (!tbody) return;

    const invView = document.getElementById('inventory-view');
    const table = invView ? invView.querySelector('table') : null;
    if (table && invView && !invView.querySelector('.inv-table-toolbar')) {
        const toolbar = document.createElement('div');
        toolbar.className = 'inv-table-toolbar';
        toolbar.innerHTML = `
            <button type="button" class="add-combo-top-btn" onclick="openItemEditor(null)">
                <i class="fa-solid fa-fire"></i> + New Offer / Combo
            </button>
        `;
        table.parentElement.insertBefore(toolbar, table);
    }

    const totalItems = menuItems.length;
    const inStockCount = menuItems.filter(i => i.stock > 5).length;
    const lowOrOutCount = menuItems.filter(i => i.stock <= 5).length;

    if (document.getElementById('inv-total-items')) document.getElementById('inv-total-items').textContent = totalItems;
    if (document.getElementById('inv-in-stock')) document.getElementById('inv-in-stock').textContent = inStockCount;
    if (document.getElementById('inv-low-stock')) document.getElementById('inv-low-stock').textContent = lowOrOutCount;

    const dl = document.getElementById('dynamic-cat-list');
    if (dl) {
        const cats = [...new Set(menuItems.map(m => String(m.category || '').trim()).filter(Boolean))];
        dl.innerHTML = cats.map(c => `<option value="${c}">`).join('');
    }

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
                <td>
                    <div class="inv-tbl-price-ctrl">
                        <button type="button" class="inv-tbl-step" title="-₹10" onclick="quickAdjustItemPrice('${item.id}', -10)">-</button>
                        <span class="inv-tbl-val" title="Edit price" onclick="openItemEditor('${item.id}')">₹${item.price}</span>
                        <button type="button" class="inv-tbl-step" title="+₹10" onclick="quickAdjustItemPrice('${item.id}', 10)">+</button>
                    </div>
                </td>
                <td>
                    <div class="stock-stepper">
                        <button type="button" class="stock-step-btn" onclick="adjustItemStock(${item.id}, -1)">-</button>
                        <strong>${item.stock}</strong>
                        <button type="button" class="stock-step-btn" onclick="adjustItemStock(${item.id}, 1)">+</button>
                    </div>
                </td>
                <td>${badgeHTML}</td>
                <td style="display:flex; align-items:center; gap:8px;">
                    <button type="button" class="stock-toggle-btn" onclick="toggleStockStatus(${item.id})">${toggleText}</button>
                    <button type="button" class="inv-edit-btn" onclick="openItemEditor('${item.id}')"><i class="fa-solid fa-pen"></i> Edit</button>
                </td>
            </tr>
        `;
    }).join('');

    if (typeof window.renderRawMaterialSection === 'function') {
        window.renderRawMaterialSection();
    }
};

// Item & Offer Editor Modal
window.openItemEditor = function (itemId = null) {
    let overlay = document.getElementById('item-editor-overlay');
    if (!overlay) {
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
                    <div class="ie-field">
                        <label>Dish Icon (Emoji, fa- icon, or Image URL)</label>
                        <input type="text" id="ie-icon" placeholder="e.g. 🍔 or 🍜 or https://...">
                        <div class="ie-icon-picker" id="ie-icon-picker">
                            ${['🍔','🔥','🧀','🧈','🍞','🧺','🌶️','🍲','🥣','🍜','🥗','☕','🍕','🍰','🍽️']
                                .map(em => `<button type="button" class="ie-icon-chip" onclick="pickEditorIcon('${em}')">${em}</button>`)
                                .join('')}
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
    }

    const isEdit = itemId !== null;
    const item = isEdit ? menuItems.find(m => String(m.id) === String(itemId)) : null;

    document.getElementById('ie-modal-title').textContent = isEdit ? `Edit Price: ${item ? item.name : 'Item'}` : 'Create New Offer / Combo';
    document.getElementById('ie-item-id').value = item ? item.id : '';
    document.getElementById('ie-name').value = item ? item.name : '';

    const catSelect = document.getElementById('ie-category');
    if (item && item.category && !Array.from(catSelect.options).some(o => o.value === item.category)) {
        const opt = document.createElement('option');
        opt.value = item.category;
        opt.textContent = item.category;
        catSelect.appendChild(opt);
    }
    menuItems.forEach(m => {
        if (m.category && !Array.from(catSelect.options).some(o => o.value === m.category)) {
            const opt = document.createElement('option');
            opt.value = m.category;
            opt.textContent = m.category;
            catSelect.appendChild(opt);
        }
    });

    catSelect.value = item ? item.category : 'Offers & Combos';

    document.getElementById('ie-offer-tag').value = item ? (item.offerTag || '') : 'COMBO DEAL';
    document.getElementById('ie-price').value = item ? item.price : 199;
    document.getElementById('ie-mrp').value = item && item.originalPrice ? item.originalPrice : '';
    document.getElementById('ie-stock').value = item ? item.stock : 15;
    document.getElementById('ie-desc').value = item ? (item.desc || '') : '';
    const iconInp = document.getElementById('ie-icon');
    if (iconInp) iconInp.value = item ? (item.icon || '') : '🍽️';
    if (typeof window.highlightEditorIcon === 'function') window.highlightEditorIcon();
    document.getElementById('ie-delete-btn').style.display = isEdit ? 'inline-block' : 'none';

    overlay.classList.add('open');
};

window.stepEditorPrice = function (delta) {
    const inp = document.getElementById('ie-price');
    if (inp) inp.value = Math.max(5, (Number(inp.value) || 0) + delta);
};
window.pickEditorIcon = function (em) {
    const inp = document.getElementById('ie-icon');
    if (inp) inp.value = em;
    window.highlightEditorIcon();
};

window.highlightEditorIcon = function () {
    const val = (document.getElementById('ie-icon')?.value || '').trim();
    document.querySelectorAll('#ie-icon-picker .ie-icon-chip').forEach(ch => {
        ch.classList.toggle('active', ch.textContent.trim() === val);
    });
};

window.closeItemEditor = function () {
    const overlay = document.getElementById('item-editor-overlay');
    if (overlay) overlay.classList.remove('open');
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
    const icon = (document.getElementById('ie-icon')?.value || '').trim() || '🍽️';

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
            existing.icon = icon;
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
            icon: icon
        });
    }

    if (typeof window.savePosData === 'function') window.savePosData();
    closeItemEditor();
    renderMenu(currentCategory);
    window.renderInventory();
};

window.deleteMenuItemFromEditor = function () {
    const idVal = document.getElementById('ie-item-id').value;
    if (!idVal) return;
    const idx = menuItems.findIndex(m => String(m.id) === String(idVal));
    if (idx !== -1) {
        menuItems.splice(idx, 1);
        if (typeof window.savePosData === 'function') window.savePosData();
        closeItemEditor();
        renderMenu(currentCategory);
        window.renderInventory();
    }
};

// --- 8. Unified Multi-Tenant, Firebase Cloud, QR, Expenses, Auth & Master Control ---
(function () {
    const ACCOUNTS_KEY = 'dinepulse_cafe_accounts_v1';
    const SESSION_KEY = 'dinepulse_active_cafe_id';
    const DELETED_IDS_KEY = 'dinepulse_deleted_ids';
    const LIVE_BASE_URL = 'https://bunnyprajapati.github.io/dineplus-pos/';
    const MASTER_ADMIN_KEY = 'klyntra';
    const SUPPORT_PHONE = '919737903340';
    const DAY_MS = 24 * 60 * 60 * 1000;
    const REAL_PNG_ICON = './accest/dineplus-icon-192.png?v=2';

    // Register Service Worker for standalone Home Screen icon
    if ('serviceWorker' in navigator) {
        window.addEventListener('load', () => {
            navigator.serviceWorker.register('./sw.js').catch(() => {});
        });
    }

    let deferredInstallPrompt = null;
    window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        deferredInstallPrompt = e;
    });

    // Initialize Firebase
    let db = null;
    if (typeof firebase !== 'undefined') {
        const firebaseConfig = {
            apiKey: "AIzaSyADwFAKCstErSGgcZTKr3kueHXwXF1gsZM",
            authDomain: "dineplus-pos.firebaseapp.com",
            databaseURL: "https://dineplus-pos-default-rtdb.asia-southeast1.firebasedatabase.app",
            projectId: "dineplus-pos",
            storageBucket: "dineplus-pos.firebasestorage.app",
            messagingSenderId: "787235398584",
            appId: "1:787235398584:web:8982fb66979aa210be654d"
        };
        if (!firebase.apps.length) firebase.initializeApp(firebaseConfig);
        db = firebase.database();
    }

    // Deleted IDs Guard (Prevents deleted outlets like bunny2571 from ever reappearing)
    function getDeletedIds() {
        try {
            const list = JSON.parse(localStorage.getItem(DELETED_IDS_KEY) || '[]') || [];
            if (!list.includes('bunny2571')) list.push('bunny2571');
            return list.map(x => String(x).toLowerCase().trim());
        } catch (e) {
            return ['bunny2571'];
        }
    }

    function markOutletDeleted(cid) {
        const id = (cid || '').toLowerCase().trim();
        if (!id || isMainDemo(id)) return;
        const list = getDeletedIds();
        if (!list.includes(id)) {
            list.push(id);
            localStorage.setItem(DELETED_IDS_KEY, JSON.stringify(list));
        }
        [
            `dinepulse_cp_settings_${id}`,
            `dinepulse_sub_${id}`,
            `dinepulse_pwd_${id}`,
            `dinepulse_raw_${id}`,
            `dinepulse_expenses_${id}`,
            `dinepulse_pos_data_${id}`,
            `dinepulse_sales_archive_${id}`,
            `dinepulse_biz_date_${id}`
        ].forEach(k => localStorage.removeItem(k));
    }

    // Sanitize startup URL so clean root & ?admin=klyntra never auto-inject stale ?cafe=
    const urlParams = new URLSearchParams(window.location.search);
    const rawUrlCafe = (urlParams.get('cafe') || '').toLowerCase().trim();
   if (urlParams.get('admin') === MASTER_ADMIN_KEY) {
    sessionStorage.setItem('dp_klyntra_admin_session', '1');
    if (!rawUrlCafe) {
        sessionStorage.removeItem(SESSION_KEY);
    }
} else if (!rawUrlCafe) {
    sessionStorage.removeItem('dp_klyntra_admin_session');
}
    localStorage.removeItem(SESSION_KEY);

    function isKlyntraAdmin() {
        return new URLSearchParams(window.location.search).get('admin') === MASTER_ADMIN_KEY ||
               sessionStorage.getItem('dp_klyntra_admin_session') === '1';
    }

    function isMainDemo(id) {
        const clean = (id || '').toLowerCase().trim();
        return !clean || clean === 'dinepluspos' || clean === 'demo' || clean === 'dinepulse_default';
    }

    function getCleanBaseUrl() {
        return `${window.location.origin}${window.location.pathname}`;
    }

    function slugifyCafeName(name) {
        return (name || '').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 24);
    }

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
        shopMode: 'table',
        soundEnabled: true,
        resetHour: 0,
        fssai: '',
        gstin: '',
        waApiUrl: '',
        cafeLogo: ''
    };

    const qrCafeParam = (new URLSearchParams(window.location.search).get('cafe') || '').toLowerCase().trim();
    const qrModeParam = (new URLSearchParams(window.location.search).get('mode') || '').toLowerCase().trim();
    const qrTableParam = new URLSearchParams(window.location.search).get('table') || '';
    const isQrCustomerMode = Boolean(qrTableParam) || qrModeParam === 'stall' || new URLSearchParams(window.location.search).get('view') === 'customer';

    function isStallMode() {
        return cpSettings.shopMode === 'counter' ||
               qrModeParam === 'stall' ||
               String(qrTableParam || '').toLowerCase() === 'counter';
    }

    window.escHtml = function (str) {
        return String(str || '').replace(/[&<>"']/g, ch => ({
            '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
        }[ch]));
    };

    window.syncStallCartField = function () {
        const box = document.getElementById('stall-customer-box');
        const inp = document.getElementById('customer-name-input');
        const err = document.getElementById('customer-name-error');
        const labelEl = document.getElementById('modal-table-label');
        if (err) err.style.display = 'none';
        if (isStallMode()) {
            if (box) box.style.display = 'block';
            if (labelEl) labelEl.textContent = 'Counter / Self-Pickup';
            if (inp && !inp.value) {
                inp.value = localStorage.getItem('dineplus_cust_name') || '';
            }
        } else {
            if (box) box.style.display = 'none';
        }
    };

    let activeCafeId = qrCafeParam || sessionStorage.getItem(SESSION_KEY) || '';
    let cpSettings = Object.assign({}, defaultCpSettings);
    let isPosActive = true;
    let currentViewRole = isQrCustomerMode ? 'customer' : 'owner';
    let expensesList = [];
    let rawMaterialsList = [];
    let activeExpFilter = 'today';

    function getActiveId() {
        return activeCafeId || qrCafeParam || sessionStorage.getItem(SESSION_KEY) || 'dinepluspos';
    }

    function getTodayISO(offsetDays = 0) {
        const cutoff = Number(cpSettings.resetHour) || 0;
        const d = new Date();
        d.setHours(d.getHours() - cutoff);
        d.setDate(d.getDate() + offsetDays);
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    }

    // --- Loud Swiggy/Zomato Partner Chime (Plays ONLY on Owner Device, NEVER on Customer QR Phone) ---
    function playOrderChime() {
        if (!cpSettings.soundEnabled || isQrCustomerMode || currentViewRole === 'customer') return;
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
            strikeNote(now + 0.00, 659.25, 0.35, 0.85);
            strikeNote(now + 0.12, 880.00, 0.35, 0.90);
            strikeNote(now + 0.24, 1108.73, 0.45, 0.95);
            strikeNote(now + 0.36, 1318.51, 0.65, 1.00);

            const r2 = now + 0.65;
            strikeNote(r2 + 0.00, 659.25, 0.35, 0.85);
            strikeNote(r2 + 0.12, 880.00, 0.35, 0.90);
            strikeNote(r2 + 0.24, 1108.73, 0.45, 0.95);
            strikeNote(r2 + 0.36, 1318.51, 0.75, 1.00);
        } catch (e) {}
    }

    // Unlock audio on Owner's first tap
    ['touchstart', 'click'].forEach(evt => {
        document.addEventListener(evt, () => {
            if (isQrCustomerMode) return;
            try {
                const AudioCtx = window.AudioContext || window.webkitAudioContext;
                if (AudioCtx && !window._dpAudioCtx) window._dpAudioCtx = new AudioCtx();
                if (window._dpAudioCtx && window._dpAudioCtx.state === 'suspended') {
                    window._dpAudioCtx.resume().catch(() => {});
                }
            } catch (e) {}
        }, { passive: true });
    });

    function showOwnerToast(msg) {
        let toast = document.getElementById('live-cloud-toast');
        if (!toast) {
            toast = document.createElement('div');
            toast.id = 'live-cloud-toast';
            toast.style.cssText = 'position:fixed; top:76px; right:16px; background:#0f172a; color:#fff; padding:12px 16px; border-radius:12px; font-size:0.84rem; font-weight:700; z-index:99999; box-shadow:0 12px 28px rgba(15,23,42,0.35); border-left:4px solid #22c55e; display:flex; align-items:center; gap:10px; transition:0.25s;';
            document.body.appendChild(toast);
        }
        toast.innerHTML = `<i class="fa-solid fa-bell" style="color:#f59e0b;"></i> <span>${msg}</span>`;
        toast.style.opacity = '1';
        clearTimeout(toast._timer);
        toast._timer = setTimeout(() => { toast.style.opacity = '0'; }, 4500);
    }

    // --- Accounts Helper ---
    function getCafeAccounts() {
        let saved = {};
        try { saved = JSON.parse(localStorage.getItem(ACCOUNTS_KEY) || '{}') || {}; } catch (e) {}
        const deleted = getDeletedIds();
        deleted.forEach(d => delete saved[d]);
        const merged = Object.assign({}, defaultAccounts, saved);
        localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(merged));
        return merged;
    }

    function saveAccountEverywhere(id, accountObj) {
        const cleanId = id.toLowerCase().trim();
        const accounts = getCafeAccounts();
        accounts[cleanId] = Object.assign({}, accounts[cleanId] || {}, accountObj, { cafeId: cleanId });
        localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
        localStorage.setItem(`dinepulse_pwd_${cleanId}`, accounts[cleanId].password);
        if (db) {
            db.ref(`cafeAccounts/${cleanId}`).update(accounts[cleanId]).catch(() => {});
            db.ref(`cafes/${cleanId}`).update({
                cafeName: accounts[cleanId].cafeName,
                password: accounts[cleanId].password,
                phone: accounts[cleanId].phone || ''
            }).catch(() => {});
        }
    }

    // --- Storage & Firebase Realtime Sync ---
    let activeTenantRef = null;
    let isApplyingRemote = false;
    let initialCloudLoaded = false;

    window.savePosData = function () {
        const cid = getActiveId();
        if (!cid || getDeletedIds().includes(cid)) return;

        const todayStr = getTodayISO(0);
        localStorage.setItem(`dinepulse_biz_date_${cid}`, todayStr);
        localStorage.setItem(`dinepulse_cp_settings_${cid}`, JSON.stringify(cpSettings));
        localStorage.setItem(`dinepulse_expenses_${cid}`, JSON.stringify(expensesList));
        localStorage.setItem(`dinepulse_raw_${cid}`, JSON.stringify(rawMaterialsList));

        const localPayload = {
            orders: orders,
            orderCounter: orderCounter,
            savedMenu: menuItems,
            stockMap: menuItems.reduce((acc, item) => { acc[item.id] = item.stock; return acc; }, {})
        };
        localStorage.setItem(`dinepulse_pos_data_${cid}`, JSON.stringify(localPayload));

       if (db && !isApplyingRemote && initialCloudLoaded) {
            db.ref(`tenants/${cid}`).update({
                menuItems: menuItems,
                settings: cpSettings,
                expenses: expensesList,
                rawMaterials: rawMaterialsList,
                businessDate: todayStr,
                updatedAt: Date.now()
            }).catch(() => {});
        }
    };

    function normalizeOrdersFromFirebase(rawOrders) {
        if (!rawOrders) return [];
        const entries = Array.isArray(rawOrders)
            ? rawOrders.map((v, idx) => [String(idx), v])
            : Object.entries(rawOrders);
        return entries.map(([k, v], idx) => {
            if (!v || typeof v !== 'object') return null;
            const numericId = Number(v.tokenNumber || v.id) || (idx + 1);
            const rawSt = String(v.status || 'Pending');
            const cleanSt = rawSt.charAt(0).toUpperCase() + rawSt.slice(1).toLowerCase();
            return Object.assign({}, v, {
                _fbKey: k,
                id: numericId,
                tokenNumber: numericId,
                tokenLabel: v.tokenLabel || `#${String(numericId).padStart(2, '0')}`,
                status: cleanSt === 'Paid' ? 'Completed' : cleanSt,
                paymentMethod: v.paymentMethod || (v.paymentMode && v.paymentMode !== 'Pending' ? v.paymentMode : '')
            });
        }).filter(Boolean)
          .sort((a, b) => (Number(b.createdAt) || b.id) - (Number(a.createdAt) || a.id));
    }

   window.patchOrderInCloud = function (order, fields) {
        const cid = getActiveId();
        if (db && order) {
            if (order._fbKey) {
                db.ref(`tenants/${cid}/orders/${order._fbKey}`).update(fields).catch(err => {
                    console.error('[DinePlus] Cloud order update failed:', err);
                    if (typeof window.showDpToast === 'function') {
                        window.showDpToast('Status sync error — internet check karo');
                    }
                });
            } else {
                db.ref(`tenants/${cid}/orders`).once('value').then(snap => {
                    const val = snap.val();
                    if (!val) return;
                    const match = Object.entries(val).find(([, v]) =>
                        v && Number(v.tokenNumber || v.id) === Number(order.id) &&
                        (!order.createdAt || !v.createdAt || Number(v.createdAt) === Number(order.createdAt))
                    );
                    if (match) {
                        order._fbKey = match[0];
                        db.ref(`tenants/${cid}/orders/${match[0]}`).update(fields).catch(() => {});
                    }
                }).catch(() => {});
            }
        }
        try {
            localStorage.setItem(`dinepulse_pos_data_${cid}`, JSON.stringify({
                orders: orders,
                orderCounter: orderCounter,
                savedMenu: menuItems,
                stockMap: menuItems.reduce((acc, item) => { acc[item.id] = item.stock; return acc; }, {})
            }));
        } catch (e) {}
    };

   function attachTenantListener(cid) {
    if (!db || !cid || getDeletedIds().includes(cid)) return;
    if (activeTenantRef) activeTenantRef.off();

    initialCloudLoaded = false;
    activeTenantRef = db.ref(`tenants/${cid}`);

    activeTenantRef.on('value', snap => {
        const data = snap.val();
        if (!data) {
            initialCloudLoaded = true;
            return;
        }

        isApplyingRemote = true;
        try {
            // 1. Settings
            if (data.settings) {
                cpSettings = Object.assign({}, defaultCpSettings, data.settings);
                localStorage.setItem(`dinepulse_cp_settings_${cid}`, JSON.stringify(cpSettings));
            }

            // 2. Daily Shift Rollover check
            const todayStr = getTodayISO(0);
            const storedDate = data.businessDate || localStorage.getItem(`dinepulse_biz_date_${cid}`) || '';
            const remoteOrders = normalizeOrdersFromFirebase(data.orders);

            if (storedDate && storedDate !== todayStr && remoteOrders.length > 0 && !isQrCustomerMode) {
                const prevArchive = JSON.parse(localStorage.getItem(`dinepulse_sales_archive_${cid}`) || '[]');
                const filteredArc = prevArchive.filter(x => x.date !== storedDate);
                remoteOrders.forEach(o => {
                    filteredArc.push({
                        uid: `${storedDate}_${o.id}`,
                        date: storedDate,
                        month: storedDate.slice(0, 7),
                        orderId: o.id,
                        time: o.time || '',
                        table: o.table || 'Table 1',
                        items: o.items || [],
                        total: Number(o.total) || 0,
                        paymentMode: o.paymentMethod || 'Cash',
                        status: o.status || 'Pending'
                    });
                });
                localStorage.setItem(`dinepulse_sales_archive_${cid}`, JSON.stringify(filteredArc));
                localStorage.setItem(`dinepulse_biz_date_${cid}`, todayStr);
                orders.length = 0;
                orderCounter = 1;
                db.ref(`tenants/${cid}`).update({
                    orders: [],
                    orderCounter: 1,
                    businessDate: todayStr,
                    salesArchive: filteredArc
                }).catch(() => {});
            } else {
                const prevMaxId = orders.reduce((m, o) => Math.max(m, Number(o.id) || 0), 0);
                const newMaxId = remoteOrders.reduce((m, o) => Math.max(m, Number(o.id) || 0), 0);

                orders.length = 0;
                remoteOrders.forEach(o => orders.push(o));
                orderCounter = data.orderCounter || (newMaxId + 1);
                localStorage.setItem(`dinepulse_biz_date_${cid}`, todayStr);

                if (initialCloudLoaded && newMaxId > prevMaxId && !isQrCustomerMode && currentViewRole === 'owner') {
                    const newest = orders.find(o => Number(o.id) === newMaxId);
                    playOrderChime();
                    if (newest) {
                        const toastLabel = newest.customerName
                            ? `New Token ${newest.tokenLabel} • ${newest.customerName} (₹${newest.total})`
                            : `New Order #${newest.id} • ${newest.table || 'Table 1'} (₹${newest.total})`;
                        showOwnerToast(toastLabel);
                    }
                }
            }

            // 3. Menu Items & Stock
            if (Array.isArray(data.menuItems) && data.menuItems.length > 0) {
                menuItems.length = 0;
                data.menuItems.forEach(it => menuItems.push(it));
            }

            // 4. Expenses & Raw Materials
            expensesList = data.expenses
                ? (Array.isArray(data.expenses) ? data.expenses.filter(Boolean) : Object.values(data.expenses).filter(Boolean))
                : [];
            localStorage.setItem(`dinepulse_expenses_${cid}`, JSON.stringify(expensesList));

            rawMaterialsList = data.rawMaterials
                ? (Array.isArray(data.rawMaterials) ? data.rawMaterials.filter(Boolean) : Object.values(data.rawMaterials).filter(Boolean))
                : [];
            localStorage.setItem(`dinepulse_raw_${cid}`, JSON.stringify(rawMaterialsList));

            // 5. Subscription Check
            if (data.subscription) {
                evaluateSubscription(cid, data.subscription);
            }

            // Re-render active UI
            applyOutletBrandingAndMode();
            renderMenu(currentCategory);
            window.renderInventory();
            window.renderOwnerDashboard();
            if (typeof window.renderExpensesView === 'function') window.renderExpensesView();

            initialCloudLoaded = true;
        } finally {
            isApplyingRemote = false;
        }
    });
}

   function loadTenantState(cid) {
    const accounts = getCafeAccounts();
    const acc = accounts[cid] || defaultAccounts['dinepluspos'];

    let savedSet = {};
    try { savedSet = JSON.parse(localStorage.getItem(`dinepulse_cp_settings_${cid}`) || '{}') || {}; } catch (e) {}

    cpSettings = Object.assign({}, defaultCpSettings, {
        cafeName: acc.cafeName || cid,
        address: acc.address || 'Ajarpura, Anand',
        phone: acc.phone || '',
        shopMode: savedSet.shopMode || defaultCpSettings.shopMode
    }, savedSet);

    // Pehla local data load kar, pan default settings cloud par push NA kar
    let savedData = null;
    try { savedData = JSON.parse(localStorage.getItem(`dinepulse_pos_data_${cid}`) || 'null'); } catch (e) {}

    orders.length = 0;
    if (savedData && Array.isArray(savedData.orders)) {
        savedData.orders.forEach(o => orders.push(o));
        orderCounter = savedData.orderCounter || (orders.length + 1);
    } else {
        orderCounter = 1;
    }

    menuItems.length = 0;
    const sourceMenu = (savedData && Array.isArray(savedData.savedMenu) && savedData.savedMenu.length > 0)
        ? savedData.savedMenu
        : defaultMenuSeed;
    sourceMenu.forEach(item => menuItems.push(Object.assign({}, item)));

    try { expensesList = JSON.parse(localStorage.getItem(`dinepulse_expenses_${cid}`) || '[]') || []; } catch (e) { expensesList = []; }
    try { rawMaterialsList = JSON.parse(localStorage.getItem(`dinepulse_raw_${cid}`) || '[]') || []; } catch (e) { rawMaterialsList = []; }

    cart = {};
    updateFloatingCart();

    // Cloud listener ne priority aap — Firebase mathi je mode hoy e j final apply thase
    attachTenantListener(cid);
}

    // --- Unified Order Placement (Customer QR Silent + Owner Live Sync) ---
   let isPlacingOrder = false;

    function formatTokenLabel(num) {
        return `#${String(num).padStart(2, '0')}`;
    }

    window.placeOrder = async function () {
        if (isPlacingOrder) return;
        if (!isPosActive) {
            alert('Kitchen is currently closed! Switch POS status to ACTIVE from Control Panel.');
            return;
        }
        if (Object.keys(cart).length === 0) return;

        const stall = isStallMode();
        const nameEl = document.getElementById('customer-name-input');
        const nameErrEl = document.getElementById('customer-name-error');
        let customerName = nameEl ? nameEl.value.trim().slice(0, 30) : '';

        if (stall) {
            if (isQrCustomerMode || currentViewRole === 'customer') {
                if (customerName.length < 2) {
                    if (nameErrEl) {
                        nameErrEl.textContent = 'Order token mate tamaro name lakho (min 2 letters).';
                        nameErrEl.style.display = 'block';
                    }
                    if (nameEl) nameEl.focus();
                    return;
                }
            } else if (!customerName) {
                customerName = 'Walk-in';
            }
        }
        if (nameErrEl) nameErrEl.style.display = 'none';

        const tableEl = document.getElementById('table-select');
        const noteEl = document.getElementById('order-note');
        const table = stall ? 'Counter' : (qrTableParam || (tableEl ? tableEl.value : 'Table 1'));
        const note = noteEl ? noteEl.value.trim().slice(0, 100) : '';

        const submitBtn = document.querySelector('.place-order-btn');
        const prevBtnHtml = submitBtn ? submitBtn.innerHTML : '';
        isPlacingOrder = true;
        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.innerHTML = `<span><i class="fa-solid fa-spinner fa-spin"></i> Generating Token...</span><span></span>`;
        }

        try {
            const cid = getActiveId();
            const todayStr = getTodayISO(0);

            const orderedItems = [];
            const stockChanges = [];
            let subtotal = 0;

            for (const [id, qty] of Object.entries(cart)) {
                const idx = menuItems.findIndex(m => m.id == id);
                if (idx !== -1) {
                    const item = menuItems[idx];
                    const cleanQty = Number(qty) || 1;
                    item.stock = Math.max(0, (Number(item.stock) || 0) - cleanQty);
                    orderedItems.push({ name: item.name, qty: cleanQty, price: item.price });
                    stockChanges.push({ idx, qty: cleanQty });
                    subtotal += item.price * cleanQty;
                }
            }

            const gst = 0;
            const grandTotal = subtotal;

            // Atomic daily token number (2 customers ek sathe order kare to pan #01 ane #02 alag j!)
            let tokenNum = orders.reduce((m, o) => Math.max(m, Number(o.tokenNumber || o.id) || 0), 0) + 1;
            if (db) {
                const txRes = await db.ref(`tenants/${cid}/tokenCounters/${todayStr}`).transaction(cur => (Number(cur) || 0) + 1);
                if (txRes && txRes.committed && txRes.snapshot) {
                    tokenNum = Number(txRes.snapshot.val()) || tokenNum;
                }
            }
            const tokenLabel = formatTokenLabel(tokenNum);
            orderCounter = tokenNum + 1;

            const newOrder = {
                id: tokenNum,
                tokenNumber: tokenNum,
                tokenLabel: tokenLabel,
                orderType: stall ? 'stall' : 'table',
                table: table,
                customerName: customerName,
                items: orderedItems,
                note: note,
                total: grandTotal,
                status: 'Pending',
                date: todayStr,
                time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                createdAt: Date.now()
            };

            if (db) {
                const pushRef = db.ref(`tenants/${cid}/orders`).push();
                newOrder._fbKey = pushRef.key;
                const cloudOrder = Object.assign({}, newOrder);
                delete cloudOrder._fbKey;
                await pushRef.set(cloudOrder);
                db.ref(`tenants/${cid}/businessDate`).set(todayStr).catch(() => {});

                stockChanges.forEach(({ idx, qty }) => {
                    db.ref(`tenants/${cid}/menuItems/${idx}/stock`).transaction(cur => {
                        if (cur === null || cur === undefined) return menuItems[idx].stock;
                        return Math.max(0, Number(cur) - qty);
                    }).catch(() => {});
                });
            } else {
                orders.unshift(newOrder);
                window.savePosData();
            }

            if (!orders.some(o => (newOrder._fbKey && o._fbKey === newOrder._fbKey))) {
                orders.unshift(newOrder);
            }

            try {
                if (customerName && customerName !== 'Walk-in') {
                    localStorage.setItem('dineplus_cust_name', customerName);
                }
                const myList = JSON.parse(localStorage.getItem(`dinepulse_cust_my_orders_${cid}`) || '[]');
                myList.push({
                    key: newOrder._fbKey || '',
                    id: String(tokenNum),
                    date: todayStr
                });
                localStorage.setItem(`dinepulse_cust_my_orders_${cid}`, JSON.stringify(myList.slice(-15)));
            } catch (e) {}

            cart = {};
            if (noteEl) noteEl.value = '';
            renderMenu(currentCategory);
            updateFloatingCart();
            window.renderInventory();
            window.renderOwnerDashboard();

            const bodyEl = document.getElementById('cart-modal-body');
            const successIdEl = document.getElementById('success-order-id');
            const successBoxEl = document.getElementById('order-success-box');
            const tokenCard = document.getElementById('success-token-card');
            const tokenNumEl = document.getElementById('success-token-num');
            const tokenNameEl = document.getElementById('success-token-name');
            const subtextEl = document.getElementById('success-subtext');

            if (bodyEl) bodyEl.style.display = 'none';
            if (stall && tokenCard && tokenNumEl) {
                tokenCard.style.display = 'block';
                tokenNumEl.textContent = tokenLabel;
                if (tokenNameEl) tokenNameEl.textContent = customerName ? `👤 ${customerName}` : 'Counter Pickup';
                if (successIdEl) successIdEl.textContent = `Total: ₹${grandTotal}`;
                if (subtextEl) subtextEl.textContent = 'Live status menu par dekhase. Order READY thay etle counter par aa Token batavjo.';
            } else {
                if (tokenCard) tokenCard.style.display = 'none';
                if (successIdEl) successIdEl.textContent = `Order #${tokenNum} • ${table} • ₹${grandTotal}`;
                if (subtextEl) subtextEl.textContent = 'Your food is being prepared. Track live status on menu.';
            }
            if (successBoxEl) successBoxEl.style.display = 'flex';

            if (!isQrCustomerMode && currentViewRole === 'owner') {
                playOrderChime();
            }
        } catch (err) {
            console.error('[DinePlus] Order error:', err);
            alert('Order send nathi thayo! Internet check karine fari try karo.');
        } finally {
            isPlacingOrder = false;
            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.innerHTML = prevBtnHtml;
            }
        }
    };

    // --- Dynamic Branding, Stall/Counter Mode & Head Meta ---
    function getOwnerPillElement() {
        const header = document.querySelector('header, nav, .navbar');
        if (!header) return null;
        return header.querySelector('.admin-badge') || Array.from(header.querySelectorAll('div, button')).find(el =>
            (el.textContent.includes('POS Active') || el.textContent.includes('POS Closed') || el.textContent.includes('Menu View')) &&
            el.offsetWidth >= 45 && el.offsetWidth <= 270
        ) || null;
    }

    function applyOutletBrandingAndMode() {
        const cid = getActiveId();
        const isDemo = isMainDemo(cid);
        const isStall = cpSettings.shopMode === 'counter' || qrModeParam === 'stall' || String(qrTableParam || '').toLowerCase() === 'counter';
        

        // 1. Keep URL clean (never auto-inject deleted or default IDs)
        if (!isDemo && !getDeletedIds().includes(cid)) {
            const u = new URL(window.location.href);
            if (u.searchParams.get('cafe') !== cid) {
                u.searchParams.set('cafe', cid);
                window.history.replaceState({}, '', u.toString());
            }
        }

        // 2. Top-Left Navbar Brand (DinePlus POS for main demo; Client Logo + Name for client outlets)
        const nav = document.querySelector('nav.navbar, header');
        if (nav && !isDemo) {
            const brandBox = nav.querySelector('.dp-brand-wrap, .logo, .brand') || Array.from(nav.querySelectorAll('a, div')).find(el => {
                const r = el.getBoundingClientRect();
                return r.left >= 0 && r.left < 200 && r.width > 50 && r.width < 320 && el.querySelector('img, svg, i');
            });
            if (brandBox) {
                const initials = (cpSettings.cafeName || cid).slice(0, 2).toUpperCase();
                const logoHtml = cpSettings.cafeLogo
                    ? `<img src="${cpSettings.cafeLogo}" alt="${cpSettings.cafeName}" style="width:36px; height:36px; border-radius:10px; object-fit:cover; border:1.5px solid rgba(255,255,255,0.22); flex-shrink:0;">`
                    : `<span style="display:inline-flex; width:36px; height:36px; border-radius:10px; background:linear-gradient(135deg,#f97316,#ea580c); color:#fff; align-items:center; justify-content:center; font-weight:900; font-size:14px; flex-shrink:0;">${initials}</span>`;
                brandBox.style.display = 'inline-flex';
                brandBox.style.alignItems = 'center';
                brandBox.style.gap = '10px';
                brandBox.innerHTML = `${logoHtml}<span style="color:#ffffff; font-weight:800; font-size:1.05rem; max-width:190px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${cpSettings.cafeName}</span>`;
            }
        }

        // 3. Owner Pill Text & Status Color
        const pill = getOwnerPillElement();
        if (pill) {
            pill.style.cursor = 'pointer';
            const walker = document.createTreeWalker(pill, NodeFilter.SHOW_TEXT, null, false);
            let node;
            while ((node = walker.nextNode())) {
                const txt = node.nodeValue.trim();
                if (txt === 'POS Active' || txt === 'POS Closed' || txt === 'Menu View') {
                    const label = currentViewRole === 'customer' ? 'Menu View' : (isPosActive ? 'POS Active' : 'POS Closed');
                    node.nodeValue = node.nodeValue.replace(txt, label);
                    if (node.parentElement) node.parentElement.style.color = isPosActive ? '#4ade80' : '#f87171';
                } else if (txt && txt.length > 1) {
                    node.nodeValue = cpSettings.posBrand || 'DinePlus POS';
                }
            }
        }

        // 4. Document Title & Standalone App Icon Meta
        document.title = isQrCustomerMode ? `${cpSettings.cafeName} • Digital Menu` : `${cpSettings.cafeName} | ${cpSettings.posBrand}`;
        const iconAbs = new URL(REAL_PNG_ICON, window.location.href).href;
        const manifestAbs = new URL('manifest.json', window.location.href).href;
        let iconLink = document.querySelector('link[rel="icon"]');
        if (!iconLink) { iconLink = document.createElement('link'); iconLink.rel = 'icon'; document.head.appendChild(iconLink); }
        iconLink.href = iconAbs;
        let manifestLink = document.querySelector('link[rel="manifest"]');
        if (!manifestLink) { manifestLink = document.createElement('link'); manifestLink.rel = 'manifest'; document.head.appendChild(manifestLink); }
        manifestLink.href = manifestAbs;

        // 5. Stall / Counter Mode (No Tables) vs Cafe Table Mode
        const tableWrapper = document.querySelector('.custom-select-wrapper') || document.getElementById('table-dropdown-box');
        const tableSelect = document.getElementById('table-select');
        if (tableWrapper) {
            let stallBadge = document.getElementById('dp-stall-mode-badge');
            if (isStall) {
                tableWrapper.style.display = 'none';
                if (tableSelect) tableSelect.value = 'Counter';
                if (!stallBadge) {
                    stallBadge = document.createElement('div');
                    stallBadge.id = 'dp-stall-mode-badge';
                    stallBadge.style.cssText = 'display:inline-flex; align-items:center; gap:7px; background:rgba(255,255,255,0.96); color:#0f172a; padding:8px 14px; border-radius:11px; font-size:13.5px; font-weight:800; margin:4px 0; box-shadow:0 4px 12px rgba(0,0,0,0.12);';
                    stallBadge.innerHTML = '<span>🏪</span> <span>Counter / Self-Pickup Order</span>';
                    tableWrapper.insertAdjacentElement('afterend', stallBadge);
                }
            } else {
                if (stallBadge) stallBadge.remove();
                if (!qrTableParam) tableWrapper.style.display = '';
                const optionsBox = document.getElementById('table-options');
                if (optionsBox) {
                    const total = Number(cpSettings.tableCount) || 5;
                    let html = '';
                    for (let i = 1; i <= total; i++) {
                        const tName = `Table ${i}`;
                        html += `<div class="custom-option ${i === 1 ? 'active' : ''}" onclick="selectTable('${tName}', this)"><span><i class="fa-solid fa-chair"></i> ${tName}</span><i class="fa-solid fa-check check-icon"></i></div>`;
                    }
                    html += `<div class="custom-option" data-dp-parcel="1" onclick="selectTable('Takeaway (Parcel)', this)"><span><i class="fa-solid fa-bag-shopping"></i> Takeaway / Parcel</span><i class="fa-solid fa-check check-icon"></i></div>`;
                    optionsBox.innerHTML = html;
                }
            }
        }

        // Update Show Table QR / Show Counter QR button text
        document.querySelectorAll('button').forEach(btn => {
            const txt = btn.textContent || '';
            if (isStall && txt.includes('Show Table QR')) {
                btn.innerHTML = btn.innerHTML.replace('Show Table QR', 'Show Counter QR');
            } else if (!isStall && txt.includes('Show Counter QR')) {
                btn.innerHTML = btn.innerHTML.replace('Show Counter QR', 'Show Table QR');
            }
        });

        // Kitchen Closed Banner
        const customerView = document.getElementById('customer-view');
        if (customerView) {
            let banner = document.getElementById('pos-closed-banner');
            if (!banner) {
                banner = document.createElement('div');
                banner.id = 'pos-closed-banner';
                banner.className = 'pos-closed-banner';
                banner.innerHTML = `<i class="fa-solid fa-circle-exclamation"></i> Kitchen is currently closed. Online ordering is paused.`;
                customerView.insertBefore(banner, customerView.firstChild);
            }
            banner.style.display = isPosActive ? 'none' : 'flex';
        }
    }

    // --- QR Code Modal (Always encodes exact ?cafe=...&table=...&view=customer) ---
    function getQrTargetLabel() {
       if (isStallMode()) return 'Counter';
        const selectEl = document.getElementById('table-select');
        return (selectEl && selectEl.value) ? selectEl.value : 'Table 1';
    }

    function buildTenantQrUrl() {
        const cid = getActiveId();
        const tbl = getQrTargetLabel();
        const u = new URL(getCleanBaseUrl());
        u.searchParams.set('cafe', cid);
        u.searchParams.set('table', tbl);
        u.searchParams.set('view', 'customer');
        return u.toString();
    }
    window.openQrModal = function () {
        const modal = document.getElementById('qr-modal');
        if (!modal) return;
        const tbl = getQrTargetLabel();
        const qrUrl = buildTenantQrUrl();
        const qrApi = `https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=${encodeURIComponent(qrUrl)}`;

        // 1. Show Client's Cafe Name in the top black pill badge
        const brandTag = modal.querySelector('.qr-brand-tag');
        if (brandTag) {
            brandTag.innerHTML = `<i class="fa-solid fa-mug-hot"></i> ${cpSettings.cafeName || 'DinePlus POS'}`;
        }

        // 2. Add "Powered by DinePlus POS" at the bottom of the QR stand card
        const qrImg = document.getElementById('table-qr-img');
        const tentCard = qrImg ? qrImg.parentElement : null;
        if (tentCard && !tentCard.querySelector('#dp-qr-powered-by')) {
            const powered = document.createElement('div');
            powered.id = 'dp-qr-powered-by';
            powered.style.cssText = 'margin-top:10px; padding-top:8px; border-top:1px dashed #cbd5e1; font-size:11px; font-weight:800; color:#64748b;';
            powered.innerHTML = `Powered by <span style="color:#ea580c;">DinePlus POS</span>`;
            tentCard.appendChild(powered);
        }

        if (document.getElementById('qr-modal-title')) document.getElementById('qr-modal-title').textContent = `${tbl} QR Code`;
        if (document.getElementById('qr-tent-table')) document.getElementById('qr-tent-table').textContent = tbl;
        if (qrImg) qrImg.src = qrApi;

        modal.classList.add('show');
        modal.style.display = 'flex';
    };

    window.closeQrModal = function () {
        const modal = document.getElementById('qr-modal');
        if (modal) { modal.classList.remove('show'); modal.style.display = 'none'; }
    };

    window.closeQrOutside = function (e) {
        if (e.target && e.target.id === 'qr-modal') window.closeQrModal();
    };

    window.copyTableLink = function () {
        navigator.clipboard.writeText(buildTenantQrUrl());
        const btn = document.querySelector('.copy-qr-btn');
        if (btn) {
            btn.innerHTML = `<i class="fa-solid fa-check"></i> Copied!`;
            setTimeout(() => { btn.innerHTML = `<i class="fa-regular fa-copy"></i> Copy Link`; }, 1000);
        }
    };

    document.addEventListener('click', function (e) {
        const btn = e.target.closest('button');
        if (btn && (btn.textContent.includes('Show Table QR') || btn.textContent.includes('Show Counter QR'))) {
            window.openQrModal();
        }
    });

    // --- Expenses Tab (Native .nav-btn & .view integration — zero navbar glitches!) ---
    function ensureExpensesTabAndView() {
        const invBtn = Array.from(document.querySelectorAll('.nav-btn')).find(b => b.textContent.includes('Inventory'));
        if (invBtn && !document.getElementById('dp-nav-expenses-btn')) {
            invBtn.parentElement.classList.add('dp-nav-tabs-scroll');
            const expBtn = document.createElement('button');
            expBtn.type = 'button';
            expBtn.id = 'dp-nav-expenses-btn';
            expBtn.className = 'nav-btn';
            expBtn.innerHTML = `<i class="fa-solid fa-wallet"></i> Expenses`;
            expBtn.onclick = function () { switchTab('expenses-view', this); };
            invBtn.insertAdjacentElement('afterend', expBtn);
        }

        if (!document.getElementById('expenses-view')) {
            const invView = document.getElementById('inventory-view');
            const sec = document.createElement('section');
            sec.id = 'expenses-view';
            sec.className = 'view';
            if (invView && invView.parentNode) {
                invView.insertAdjacentElement('afterend', sec);
            } else {
                document.body.appendChild(sec);
            }
        }
    }

    window.renderExpensesView = function () {
        ensureExpensesTabAndView();
        const sec = document.getElementById('expenses-view');
        if (!sec) return;

        const todayStr = getTodayISO(0);
        const monthPrefix = todayStr.slice(0, 7);
        let todayTotal = 0;
        let monthTotal = 0;

        expensesList.forEach(item => {
            const amt = Number(item.amount) || 0;
            const dStr = String(item.date || todayStr).slice(0, 10);
            if (dStr === todayStr) todayTotal += amt;
            if (dStr.startsWith(monthPrefix)) monthTotal += amt;
        });

        const filtered = [...expensesList]
            .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
            .filter(item => {
                const dStr = String(item.date || todayStr).slice(0, 10);
                if (activeExpFilter === 'today') return dStr === todayStr;
                if (activeExpFilter === 'month') return dStr.startsWith(monthPrefix);
                return true;
            });

        const rowsHtml = filtered.length ? filtered.map(item => `
            <div style="display:flex; align-items:center; justify-content:space-between; gap:10px; padding:11px 4px; border-bottom:1px solid #f1f5f9;">
                <div style="min-width:0; flex:1;">
                    <div style="font-weight:800; color:#0f172a; font-size:14px;">${item.title}</div>
                    <div style="font-size:11.5px; color:#64748b; margin-top:3px; display:flex; flex-wrap:wrap; gap:6px;">
                        <span style="background:#fff7ed; color:#c2410c; padding:2px 7px; border-radius:6px; font-weight:700;">${item.category}</span>
                        <span>• ${item.mode || 'Cash'}</span>
                        <span>• ${String(item.date || todayStr).slice(0, 10)}</span>
                    </div>
                </div>
                <div style="display:flex; align-items:center; gap:10px;">
                    <span style="font-weight:900; color:#dc2626; font-size:14.5px;">-₹${Number(item.amount).toLocaleString('en-IN')}</span>
                    <button type="button" onclick="deleteExpenseEntry('${item.id}')"
                        style="width:28px; height:28px; border-radius:8px; border:none; background:#fee2e2; color:#dc2626; font-weight:800; cursor:pointer;">✕</button>
                </div>
            </div>
        `).join('') : `<div style="text-align:center; padding:22px 12px; color:#64748b; font-size:13px;">No expenses recorded for this period.</div>`;

        sec.innerHTML = `
            <div id="dp-expenses-section">
                <div style="background:#ffffff; border:1px solid #e2e8f0; border-radius:20px; padding:20px 16px; box-shadow:0 6px 20px rgba(15,23,42,0.06);">
                    <h2 style="margin:0; font-size:20px; font-weight:900; color:#0f172a;">💸 Daily & Monthly Expenses</h2>
                    <p style="margin:3px 0 14px; font-size:12.5px; color:#64748b;">Log Milk, Gas, Packaging, Staff & Shop Expenses in 1 tap</p>

                    <div id="dp-exp-stats-grid" style="display:grid; grid-template-columns:1fr 1fr; gap:12px; margin-bottom:16px;">
                        <div style="background:#fff7ed; border:1px solid #fed7aa; border-radius:14px; padding:14px;">
                            <div style="font-size:11px; font-weight:800; color:#c2410c; text-transform:uppercase;">Today's Expense</div>
                            <div style="font-size:22px; font-weight:900; color:#0f172a; margin-top:4px;">₹${todayTotal.toLocaleString('en-IN')}</div>
                        </div>
                        <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:14px; padding:14px;">
                            <div style="font-size:11px; font-weight:800; color:#475569; text-transform:uppercase;">This Month's Expense</div>
                            <div style="font-size:22px; font-weight:900; color:#0f172a; margin-top:4px;">₹${monthTotal.toLocaleString('en-IN')}</div>
                        </div>
                    </div>

                    <div id="dp-exp-form-grid" style="display:grid; grid-template-columns:2fr 1fr 1.2fr 1fr 1fr auto; gap:8px; background:#f8fafc; padding:12px; border-radius:14px; border:1px solid #e2e8f0; margin-bottom:16px;">
                        <input id="dp-exp-title" type="text" placeholder="Expense Name (e.g. Milk, Gas, Cups)"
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
                        <input id="dp-exp-date" type="date" value="${todayStr}"
                            style="padding:10px 10px; border:1px solid #cbd5e1; border-radius:10px; font-size:12.5px; background:#fff;">
                        <button id="dp-exp-submit" type="button" onclick="addExpenseEntry()"
                            style="background:#f97316; color:#fff; border:none; padding:10px 16px; border-radius:10px; font-size:13.5px; font-weight:800; cursor:pointer; white-space:nowrap;">
                            + Add Expense
                        </button>
                    </div>

                    <div style="display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:8px; margin-bottom:10px;">
                        <span style="font-size:13px; font-weight:800; color:#0f172a;">Expense History</span>
                        <div style="display:flex; gap:6px;">
                            <button type="button" onclick="setExpenseFilter('today')" style="border:none; padding:6px 12px; border-radius:8px; font-size:12px; font-weight:800; cursor:pointer; background:${activeExpFilter === 'today' ? '#0f172a' : '#f1f5f9'}; color:${activeExpFilter === 'today' ? '#fff' : '#334155'};">Today</button>
                            <button type="button" onclick="setExpenseFilter('month')" style="border:none; padding:6px 12px; border-radius:8px; font-size:12px; font-weight:800; cursor:pointer; background:${activeExpFilter === 'month' ? '#0f172a' : '#f1f5f9'}; color:${activeExpFilter === 'month' ? '#fff' : '#334155'};">This Month</button>
                            <button type="button" onclick="setExpenseFilter('all')" style="border:none; padding:6px 12px; border-radius:8px; font-size:12px; font-weight:800; cursor:pointer; background:${activeExpFilter === 'all' ? '#0f172a' : '#f1f5f9'}; color:${activeExpFilter === 'all' ? '#fff' : '#334155'};">All</button>
                        </div>
                    </div>

                    <div>${rowsHtml}</div>
                </div>
            </div>
        `;
    };

    window.setExpenseFilter = function (f) {
        activeExpFilter = f;
        window.renderExpensesView();
    };

    window.addExpenseEntry = function () {
        const title = document.getElementById('dp-exp-title')?.value.trim();
        const amount = parseFloat(document.getElementById('dp-exp-amount')?.value);
        const category = document.getElementById('dp-exp-cat')?.value || '🧾 Other';
        const mode = document.getElementById('dp-exp-mode')?.value || 'Cash';
        const date = document.getElementById('dp-exp-date')?.value || getTodayISO(0);

        if (!title || isNaN(amount) || amount <= 0) {
            alert('Please enter Expense Name and Amount (₹).');
            return;
        }
        expensesList.push({
            id: 'exp_' + Date.now(),
            title,
            amount,
            category,
            mode,
            date,
            createdAt: Date.now()
        });
        window.savePosData();
        window.renderExpensesView();
        window.renderOwnerDashboard();
    };

    window.deleteExpenseEntry = function (expId) {
        const idx = expensesList.findIndex(x => x.id === expId);
        if (idx === -1) return;
        if (!confirm(`Delete expense "${expensesList[idx].title}" (₹${expensesList[idx].amount})?`)) return;
        expensesList.splice(idx, 1);
        window.savePosData();
        window.renderExpensesView();
        window.renderOwnerDashboard();
    };

    // Live Kamani vs Expense vs Net Profit Summary Card inside Owner Dashboard
    window.syncDashboardProfitCard = function (totalSales) {
        const statsGrid = document.querySelector('#owner-view .stats-grid');
        if (!statsGrid) return;

        const todayStr = getTodayISO(0);
        const todayExp = expensesList
            .filter(e => String(e.date || todayStr).slice(0, 10) === todayStr)
            .reduce((s, e) => s + (Number(e.amount) || 0), 0);
        const netProfit = (Number(totalSales) || 0) - todayExp;
        const isProfit = netProfit >= 0;

        let bar = document.getElementById('dp-dashboard-profit-bar');
        if (!bar) {
            bar = document.createElement('div');
            bar.id = 'dp-dashboard-profit-bar';
            bar.style.cssText = 'display:grid; grid-template-columns:repeat(3, 1fr); gap:10px; margin:12px 0 16px;';
            statsGrid.insertAdjacentElement('afterend', bar);
        }

        bar.innerHTML = `
            <div style="background:#f0fdf4; border:1px solid #bbf7d0; border-radius:12px; padding:10px 12px;">
                <div style="font-size:10.5px; font-weight:800; color:#15803d; text-transform:uppercase;">Today's Kamani</div>
                <div style="font-size:17px; font-weight:900; color:#0f172a; margin-top:2px;">₹${(Number(totalSales) || 0).toLocaleString('en-IN')}</div>
            </div>
            <div style="background:#fef2f2; border:1px solid #fecaca; border-radius:12px; padding:10px 12px;">
                <div style="font-size:10.5px; font-weight:800; color:#b91c1c; text-transform:uppercase;">Today's Expense</div>
                <div style="font-size:17px; font-weight:900; color:#dc2626; margin-top:2px;">-₹${todayExp.toLocaleString('en-IN')}</div>
            </div>
            <div style="background:${isProfit ? '#eff6ff' : '#fff1f2'}; border:1px solid ${isProfit ? '#bfdbfe' : '#fecdd3'}; border-radius:12px; padding:10px 12px;">
                <div style="font-size:10.5px; font-weight:800; color:${isProfit ? '#1d4ed8' : '#be123c'}; text-transform:uppercase;">${isProfit ? 'Net Profit' : 'Net Loss'}</div>
                <div style="font-size:17px; font-weight:900; color:${isProfit ? '#1e3a8a' : '#be123c'}; margin-top:2px;">${isProfit ? '' : '-'}₹${Math.abs(netProfit).toLocaleString('en-IN')}</div>
            </div>
        `;
    };

    // --- Raw Material / Kitchen Stock Section inside Inventory ---
    window.renderRawMaterialSection = function () {
        const invView = document.getElementById('inventory-view');
        if (!invView) return;

        let card = document.getElementById('dp-raw-material-section');
        if (!card) {
            card = document.createElement('div');
            card.id = 'dp-raw-material-section';
            card.style.cssText = 'background:#ffffff; border:1px solid #e2e8f0; border-radius:18px; padding:18px 16px; margin:20px 0; box-shadow:0 4px 14px rgba(15,23,42,0.05);';
            invView.appendChild(card);
        }

        const listHtml = rawMaterialsList.length ? rawMaterialsList.map((item, idx) => {
            const qty = Number(item.qty) || 0;
            const alertLvl = Number(item.minAlert) || 0;
            const badge = qty <= 0
                ? `<span style="background:#fee2e2; color:#dc2626; padding:2px 7px; border-radius:6px; font-size:10.5px; font-weight:800;">OUT OF STOCK</span>`
                : qty <= alertLvl
                    ? `<span style="background:#fef3c7; color:#d97706; padding:2px 7px; border-radius:6px; font-size:10.5px; font-weight:800;">LOW STOCK</span>`
                    : `<span style="background:#dcfce7; color:#15803d; padding:2px 7px; border-radius:6px; font-size:10.5px; font-weight:800;">IN STOCK</span>`;

            return `
                <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; padding:10px 0; border-bottom:1px solid #f1f5f9;">
                    <div style="min-width:0; flex:1;">
                        <div style="font-weight:800; color:#0f172a; font-size:13.5px;">${item.name}</div>
                        <div style="font-size:11.5px; color:#64748b; margin-top:2px;">Stock: <strong style="color:#0f172a;">${qty} ${item.unit}</strong> • ${badge}</div>
                    </div>
                    <div style="display:flex; align-items:center; gap:5px;">
                        <button type="button" onclick="adjustRawMaterial(${idx}, -1)" style="width:30px; height:30px; border-radius:7px; border:1px solid #cbd5e1; background:#f8fafc; font-weight:900; cursor:pointer;">-</button>
                        <button type="button" onclick="adjustRawMaterial(${idx}, 1)" style="width:30px; height:30px; border-radius:7px; border:1px solid #cbd5e1; background:#f8fafc; font-weight:900; cursor:pointer;">+</button>
                        <button type="button" onclick="deleteRawMaterial(${idx})" style="width:30px; height:30px; border-radius:7px; border:none; background:#fee2e2; color:#dc2626; font-weight:800; cursor:pointer;">✕</button>
                    </div>
                </div>
            `;
        }).join('') : `<div style="text-align:center; padding:16px; color:#64748b; font-size:12.5px;">No raw materials added yet. Add Milk, Coffee, Cheese, Cups, etc. above.</div>`;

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
                <button type="button" onclick="addRawMaterial()"
                    style="background:#0f172a; color:#fff; border:none; border-radius:9px; font-size:13px; font-weight:800; cursor:pointer; padding:9px;">
                    + Add Material
                </button>
            </div>
            <div>${listHtml}</div>
        `;
    };

    window.addRawMaterial = function () {
        const name = document.getElementById('dp-raw-name')?.value.trim();
        const qty = parseFloat(document.getElementById('dp-raw-qty')?.value);
        const unit = document.getElementById('dp-raw-unit')?.value || 'kg';
        const minAlert = parseFloat(document.getElementById('dp-raw-alert')?.value) || 2;
        if (!name || isNaN(qty)) {
            alert('Please enter Material Name and Stock Quantity.');
            return;
        }
        rawMaterialsList.push({ name, qty, unit, minAlert });
        window.savePosData();
        window.renderRawMaterialSection();
    };

    window.adjustRawMaterial = function (idx, delta) {
        if (!rawMaterialsList[idx]) return;
        rawMaterialsList[idx].qty = Math.max(0, Math.round((Number(rawMaterialsList[idx].qty) + delta) * 100) / 100);
        window.savePosData();
        window.renderRawMaterialSection();
    };

    window.deleteRawMaterial = function (idx) {
        if (!rawMaterialsList[idx]) return;
        if (!confirm(`Remove "${rawMaterialsList[idx].name}"?`)) return;
        rawMaterialsList.splice(idx, 1);
        window.savePosData();
        window.renderRawMaterialSection();
    };

    // --- Day-End Profit & Loss Report (Includes Kamani, Expenses & Net Profit) ---
    window.downloadDayEndPdfReport = function () {
        const existing = document.getElementById('dp-dayend-report-modal');
        if (existing) existing.remove();

        const todayISO = getTodayISO(0);
        let totalSales = 0, cashSales = 0, upiSales = 0, completedOrders = 0;

        orders.forEach(o => {
            const amt = Number(o.total) || 0;
            const st = (o.status || '').toLowerCase();
            if (st !== 'cancelled') {
                totalSales += amt;
                if (st === 'completed') completedOrders++;
                const pm = (o.paymentMethod || 'Cash').toLowerCase();
                if (pm.includes('upi') || pm.includes('online')) upiSales += amt;
                else cashSales += amt;
            }
        });

        const todayExpenses = expensesList.filter(e => String(e.date || todayISO).slice(0, 10) === todayISO);
        const totalExpenses = todayExpenses.reduce((s, e) => s + (Number(e.amount) || 0), 0);
        const netProfit = totalSales - totalExpenses;
        const isProfit = netProfit >= 0;

        const expenseRows = todayExpenses.map(e => `
            <tr>
                <td style="padding:7px 8px; border-bottom:1px solid #e2e8f0; font-weight:600; color:#0f172a;">${e.title}</td>
                <td style="padding:7px 8px; border-bottom:1px solid #e2e8f0; color:#475569; font-size:12px;">${e.category} (${e.mode || 'Cash'})</td>
                <td style="padding:7px 8px; border-bottom:1px solid #e2e8f0; text-align:right; font-weight:700; color:#dc2626;">-₹${Number(e.amount).toLocaleString('en-IN')}</td>
            </tr>
        `).join('');

        const orderRows = orders.map(o => {
            const itemsTxt = (Array.isArray(o.items) ? o.items : []).map(i => `${i.qty}x ${i.name}`).join(', ');
            return `
                <tr>
                    <td style="padding:7px 8px; border-bottom:1px solid #e2e8f0; font-weight:700;">#${o.id} (${o.table || 'Table 1'})</td>
                    <td style="padding:7px 8px; border-bottom:1px solid #e2e8f0; font-size:12px;">${itemsTxt}</td>
                    <td style="padding:7px 8px; border-bottom:1px solid #e2e8f0; font-size:12px;">${o.paymentMethod || o.status}</td>
                    <td style="padding:7px 8px; border-bottom:1px solid #e2e8f0; text-align:right; font-weight:700;">₹${o.total}</td>
                </tr>
            `;
        }).join('');

        const waText = encodeURIComponent(
            `📊 *${cpSettings.cafeName} — Day-End Profit & Loss (${todayISO})*\n\n` +
            `💰 *Total Sales:* ₹${totalSales}\n` +
            `💸 *Total Expenses:* -₹${totalExpenses}\n` +
            `✅ *${isProfit ? 'Net Profit (Bachat)' : 'Net Loss'}:* ${isProfit ? '' : '-'}₹${Math.abs(netProfit)}\n` +
            `🧾 *Total Orders:* ${orders.length}`
        );

        if (!document.getElementById('dp-dayend-print-css')) {
            const st = document.createElement('style');
            st.id = 'dp-dayend-print-css';
            st.textContent = `@media print { body * { visibility: hidden !important; } #dp-dayend-report-modal, #dp-dayend-report-modal * { visibility: visible !important; } #dp-dayend-report-modal { position: absolute !important; inset: 0 !important; background: #fff !important; padding: 0 !important; } .dp-no-print { display: none !important; } }`;
            document.head.appendChild(st);
        }

        const modal = document.createElement('div');
        modal.id = 'dp-dayend-report-modal';
        modal.style.cssText = 'position:fixed; inset:0; background:rgba(15,23,42,0.86); z-index:2147483647; overflow-y:auto; padding:16px;';
        modal.innerHTML = `
            <div style="background:#ffffff; max-width:660px; margin:0 auto; border-radius:18px; padding:22px 20px; box-shadow:0 24px 60px rgba(0,0,0,0.45);">
                <div class="dp-no-print" style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:16px; padding-bottom:12px; border-bottom:1px solid #e2e8f0;">
                    <div style="display:flex; gap:8px; flex-wrap:wrap;">
                        <button type="button" onclick="window.print()" style="background:#f97316; color:#fff; border:none; padding:10px 15px; border-radius:10px; font-size:13px; font-weight:800; cursor:pointer;">🖨️ Save / Print PDF</button>
                        <a href="https://wa.me/?text=${waText}" target="_blank" style="background:#16a34a; color:#fff; text-decoration:none; padding:10px 14px; border-radius:10px; font-size:13px; font-weight:800; display:inline-flex; align-items:center;">📲 Send on WhatsApp</a>
                    </div>
                    <button type="button" onclick="document.getElementById('dp-dayend-report-modal').remove()" style="background:#f1f5f9; color:#0f172a; border:none; padding:10px 14px; border-radius:10px; font-size:13px; font-weight:800; cursor:pointer;">✕ Close</button>
                </div>

                <div style="display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; gap:8px; border-bottom:2px solid #0f172a; padding-bottom:12px; margin-bottom:16px;">
                    <div>
                        <div style="font-size:11px; font-weight:800; color:#f97316; text-transform:uppercase;">Day-End Profit & Loss Report</div>
                        <h2 style="margin:2px 0 0; font-size:21px; font-weight:900; color:#0f172a;">${cpSettings.cafeName}</h2>
                        <div style="font-size:11.5px; color:#64748b;">${cpSettings.address} ${cpSettings.fssai ? `• FSSAI: ${cpSettings.fssai}` : ''}</div>
                    </div>
                    <div style="text-align:right; font-size:12px; color:#334155;">
                        <div><strong>Date:</strong> ${todayISO}</div>
                        <div><strong>Orders:</strong> ${orders.length} (${completedOrders} Paid)</div>
                    </div>
                </div>

                <div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:10px; margin-bottom:18px;">
                    <div style="background:#f0fdf4; border:1.5px solid #86efac; border-radius:12px; padding:12px;">
                        <div style="font-size:10.5px; font-weight:800; color:#15803d; text-transform:uppercase;">Total Sales (Kamani)</div>
                        <div style="font-size:20px; font-weight:900; color:#0f172a; margin-top:4px;">₹${totalSales.toLocaleString('en-IN')}</div>
                        <div style="font-size:10.5px; color:#475569; margin-top:3px;">Cash: ₹${cashSales} • UPI: ₹${upiSales}</div>
                    </div>
                    <div style="background:#fef2f2; border:1.5px solid #fca5a5; border-radius:12px; padding:12px;">
                        <div style="font-size:10.5px; font-weight:800; color:#b91c1c; text-transform:uppercase;">Total Expenses</div>
                        <div style="font-size:20px; font-weight:900; color:#dc2626; margin-top:4px;">-₹${totalExpenses.toLocaleString('en-IN')}</div>
                        <div style="font-size:10.5px; color:#475569; margin-top:3px;">${todayExpenses.length} entries</div>
                    </div>
                    <div style="background:${isProfit ? '#eff6ff' : '#fff1f2'}; border:1.5px solid ${isProfit ? '#93c5fd' : '#fda4af'}; border-radius:12px; padding:12px;">
                        <div style="font-size:10.5px; font-weight:800; color:${isProfit ? '#1d4ed8' : '#be123c'}; text-transform:uppercase;">${isProfit ? 'Net Profit (Bachat)' : 'Net Loss'}</div>
                        <div style="font-size:20px; font-weight:900; color:${isProfit ? '#1e3a8a' : '#be123c'}; margin-top:4px;">${isProfit ? '' : '-'}₹${Math.abs(netProfit).toLocaleString('en-IN')}</div>
                        <div style="font-size:10.5px; color:#475569; margin-top:3px;">Kamani minus Expenses</div>
                    </div>
                </div>

                <div style="margin-bottom:18px;">
                    <h3 style="margin:0 0 8px; font-size:14px; font-weight:900; color:#0f172a;">💸 Today's Expenses Breakdown</h3>
                    ${todayExpenses.length ? `
                        <table style="width:100%; border-collapse:collapse; font-size:13px;">
                            <thead><tr style="background:#f8fafc; text-align:left;"><th style="padding:7px 8px; border-bottom:1.5px solid #cbd5e1;">Expense</th><th style="padding:7px 8px; border-bottom:1.5px solid #cbd5e1;">Category</th><th style="padding:7px 8px; border-bottom:1.5px solid #cbd5e1; text-align:right;">Amount</th></tr></thead>
                            <tbody>${expenseRows}</tbody>
                        </table>
                    ` : `<div style="font-size:12.5px; color:#64748b; padding:8px; background:#f8fafc; border-radius:8px;">No expenses recorded today.</div>`}
                </div>

                <div>
                    <h3 style="margin:0 0 8px; font-size:14px; font-weight:900; color:#0f172a;">🍽️ Today's Orders Summary</h3>
                    ${orders.length ? `
                        <table style="width:100%; border-collapse:collapse; font-size:13px;">
                            <thead><tr style="background:#f8fafc; text-align:left;"><th style="padding:7px 8px; border-bottom:1.5px solid #cbd5e1;">Order</th><th style="padding:7px 8px; border-bottom:1.5px solid #cbd5e1;">Items</th><th style="padding:7px 8px; border-bottom:1.5px solid #cbd5e1;">Status</th><th style="padding:7px 8px; border-bottom:1.5px solid #cbd5e1; text-align:right;">Amount</th></tr></thead>
                            <tbody>${orderRows}</tbody>
                        </table>
                    ` : `<div style="font-size:12.5px; color:#64748b; padding:8px; background:#f8fafc; border-radius:8px;">No orders recorded today.</div>`}
                </div>
            </div>
        `;
        document.body.appendChild(modal);
    };

    function injectDashboardActionButtons() {
        const filterBtn = document.querySelector('.dash-filter-btn');
        if (!filterBtn || !filterBtn.parentElement) return;
        const bar = filterBtn.parentElement;

        if (!bar.querySelector('#dash-monthly-btn')) {
            const mBtn = document.createElement('button');
            mBtn.type = 'button';
            mBtn.id = 'dash-monthly-btn';
            mBtn.className = 'dash-filter-btn';
            mBtn.style.cssText = 'margin-left:auto; background:#ea580c; color:#ffffff; border-color:#ea580c;';
            mBtn.innerHTML = `<i class="fa-solid fa-chart-column"></i> Monthly Sales`;
            mBtn.onclick = () => window.openMonthlyAnalyticsModal();
            bar.appendChild(mBtn);
        }

        if (!bar.querySelector('#dash-pdf-btn')) {
            const pBtn = document.createElement('button');
            pBtn.type = 'button';
            pBtn.id = 'dash-pdf-btn';
            pBtn.className = 'dash-filter-btn';
            pBtn.style.cssText = 'margin-left:8px; background:#0f172a; color:#ffffff; border-color:#0f172a;';
            pBtn.innerHTML = `<i class="fa-solid fa-file-pdf"></i> Day-End PDF`;
            pBtn.onclick = () => window.downloadDayEndPdfReport();
            bar.appendChild(pBtn);
        }
    }

    // --- Monthly Sales Analytics Modal ---
    window.openMonthlyAnalyticsModal = function () {
        const cid = getActiveId();
        const todayStr = getTodayISO(0);
        const currentMonth = todayStr.slice(0, 7);

        let archive = [];
        try { archive = JSON.parse(localStorage.getItem(`dinepulse_sales_archive_${cid}`) || '[]') || []; } catch (e) {}
        archive = archive.filter(x => x.date !== todayStr);
        orders.forEach(o => {
            archive.push({
                date: todayStr,
                month: currentMonth,
                items: o.items || [],
                total: Number(o.total) || 0,
                paymentMode: o.paymentMethod || 'Cash',
                status: o.status || 'Pending'
            });
        });

        const monthRecords = archive.filter(r => r.month === currentMonth);
        let totalSales = 0, completedOrders = 0;
        const itemStats = {};

        monthRecords.forEach(r => {
            totalSales += Number(r.total) || 0;
            if ((r.status || '').toLowerCase() === 'completed') completedOrders++;
            (r.items || []).forEach(it => {
                if (!itemStats[it.name]) itemStats[it.name] = { name: it.name, qty: 0, rev: 0 };
                itemStats[it.name].qty += Number(it.qty) || 1;
                itemStats[it.name].rev += (Number(it.qty) || 1) * (Number(it.price) || 0);
            });
        });

        const sortedItems = Object.values(itemStats).sort((a, b) => b.qty - a.qty);
        const rowsHtml = sortedItems.map(it => `
            <tr>
                <td style="padding:8px; border-bottom:1px solid #e2e8f0; font-weight:700;">${it.name}</td>
                <td style="padding:8px; border-bottom:1px solid #e2e8f0; text-align:center;">${it.qty} sold</td>
                <td style="padding:8px; border-bottom:1px solid #e2e8f0; text-align:right; font-weight:700;">₹${it.rev}</td>
            </tr>
        `).join('');

        let modal = document.getElementById('monthly-analytics-modal');
        if (modal) modal.remove();
        modal = document.createElement('div');
        modal.id = 'monthly-analytics-modal';
        modal.style.cssText = 'position:fixed; inset:0; background:rgba(15,23,42,0.72); z-index:99998; display:flex; align-items:center; justify-content:center; padding:14px;';
        modal.onclick = e => { if (e.target === modal) modal.remove(); };
        modal.innerHTML = `
            <div style="background:#fff; width:100%; max-width:620px; max-height:86vh; overflow-y:auto; border-radius:18px; padding:20px;">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px;">
                    <h3 style="margin:0; font-size:18px; font-weight:900;">📊 Monthly Sales (${currentMonth})</h3>
                    <button onclick="document.getElementById('monthly-analytics-modal').remove()" style="border:none; background:#f1f5f9; width:32px; height:32px; border-radius:8px; font-weight:800; cursor:pointer;">✕</button>
                </div>
                <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px; margin-bottom:16px;">
                    <div style="background:#fff7ed; border:1px solid #fed7aa; padding:12px; border-radius:12px;">
                        <div style="font-size:11px; font-weight:800; color:#9a3412;">MONTHLY REVENUE</div>
                        <div style="font-size:22px; font-weight:900; color:#ea580c;">₹${totalSales.toLocaleString('en-IN')}</div>
                    </div>
                    <div style="background:#f8fafc; border:1px solid #e2e8f0; padding:12px; border-radius:12px;">
                        <div style="font-size:11px; font-weight:800; color:#475569;">TOTAL ORDERS</div>
                        <div style="font-size:22px; font-weight:900; color:#0f172a;">${monthRecords.length} (${completedOrders} Paid)</div>
                    </div>
                </div>
                <table style="width:100%; border-collapse:collapse; font-size:13px;">
                    <thead><tr style="background:#f8fafc; text-align:left;"><th style="padding:8px;">Item</th><th style="padding:8px; text-align:center;">Qty</th><th style="padding:8px; text-align:right;">Revenue</th></tr></thead>
                    <tbody>${rowsHtml || '<tr><td colspan="3" style="padding:16px; text-align:center; color:#64748b;">No sales yet.</td></tr>'}</tbody>
                </table>
            </div>
        `;
        document.body.appendChild(modal);
    };

    // --- Thermal Receipt & WhatsApp E-Invoice Modal ---
    window.openReceiptModal = function (orderId) {
        const order = orders.find(o => o.id === orderId);
        const modal = document.getElementById('receipt-modal');
        const paper = document.getElementById('receipt-paper');
        if (!order || !modal || !paper) return;

        const subtotal = order.items.reduce((sum, i) => sum + (i.price * i.qty), 0);
        const gst = Math.max(0, order.total - subtotal);
        const today = new Date().toLocaleDateString('en-IN');

        const itemsRows = order.items.map(i => `
            <div class="receipt-row">
                <span>${i.qty}x ${i.name}</span>
                <span>₹${i.price * i.qty}</span>
            </div>
        `).join('');

        if (document.getElementById('receipt-modal-title')) {
            document.getElementById('receipt-modal-title').textContent = `Bill #${order.id} • ${order.table || 'Table 1'}`;
        }

        const docBadge = document.getElementById('receipt-doc-badge');
        if (docBadge) {
            docBadge.textContent = (cpSettings.gstin && cpSettings.gstin.trim()) ? 'TAX INVOICE' : 'BILL RECEIPT';
        }

        paper.innerHTML = `
            <div class="receipt-center">
                <h4>${cpSettings.cafeName.toUpperCase()}</h4>
                <div>${cpSettings.address}</div>
                ${cpSettings.phone ? `<div>Ph: ${cpSettings.phone}</div>` : ''}
                ${cpSettings.fssai ? `<div style="font-size:0.72rem; font-weight:700;">FSSAI: ${cpSettings.fssai}</div>` : ''}
                ${cpSettings.gstin ? `<div style="font-size:0.72rem; font-weight:700;">GSTIN: ${cpSettings.gstin}</div>` : ''}
                <div style="font-size:0.75rem; margin-top:4px;">${today} • ${order.time || ''}</div>
            </div>
            <div class="receipt-divider"></div>
           <div class="receipt-row"><span>${order.orderType === 'stall' || order.table === 'Counter' ? `Token: <strong>${order.tokenLabel || `#${String(order.id).padStart(2, '0')}`}</strong>` : `Order: <strong>#${order.id}</strong>`}</span><span><strong>${window.escHtml(order.table || 'Table 1')}</strong></span></div>
            ${order.customerName ? `<div class="receipt-row"><span>Customer:</span><span><strong>${window.escHtml(order.customerName)}</strong></span></div>` : ''}
            <div class="receipt-divider"></div>
            ${itemsRows}
            <div class="receipt-divider"></div>
            <div class="receipt-row"><span>Subtotal</span><span>₹${subtotal}</span></div>
            ${gst > 0 ? `<div class="receipt-row"><span>GST (5%)</span><span>₹${gst}</span></div>` : ''}
            ${(gst === 0 && cpSettings.gstin && cpSettings.gstin.trim()) ? `<div style="font-size:0.7rem; color:#64748b; text-align:right;">(Incl. of GST)</div>` : ''}
            <div class="receipt-divider"></div>
            <div class="receipt-row bold"><span>GRAND TOTAL</span><span>₹${order.total}</span></div>
            <div class="receipt-divider"></div>
            <div class="receipt-center" style="margin-bottom:0; font-size:0.76rem;">
                <div>Status: ${order.paymentMethod ? `PAID (${order.paymentMethod})` : (order.status || 'PENDING').toUpperCase()}</div>
                <div style="margin-top:4px;">Thank you! Visit Again</div>
                <div style="font-size:0.68rem; color:#64748b; margin-top:6px;">Powered by Klyntra Technologies</div>
            </div>
        `;

        // Inject WhatsApp E-Receipt Sender once inside Receipt Modal
        const modalCard = paper.parentElement;
        if (modalCard && !modalCard.querySelector('#dp-wa-sender-wrap')) {
            const waWrap = document.createElement('div');
            waWrap.id = 'dp-wa-sender-wrap';
            waWrap.style.cssText = 'margin-top:10px; background:#f0fdf4; border:1px solid #bbf7d0; border-radius:12px; padding:10px;';
            waWrap.innerHTML = `
                <div style="font-size:11.5px; font-weight:800; color:#166534; margin-bottom:6px;">📲 Send Digital Bill on WhatsApp</div>
                <div style="display:flex; gap:6px;">
                    <input type="tel" id="dp-wa-bill-phone" maxlength="10" placeholder="10-digit WhatsApp no."
                        style="flex:1; padding:8px 10px; border:1px solid #86efac; border-radius:8px; font-size:13px;">
                    <button type="button" id="dp-wa-bill-send"
                        style="background:#16a34a; color:#fff; border:none; padding:8px 12px; border-radius:8px; font-weight:800; font-size:12.5px; cursor:pointer;">
                        Send ➔
                    </button>
                </div>
            `;
            modalCard.appendChild(waWrap);
        }

        const sendBtn = document.getElementById('dp-wa-bill-send');
        if (sendBtn) {
            sendBtn.onclick = () => {
                const digits = (document.getElementById('dp-wa-bill-phone')?.value || '').replace(/\D/g, '');
                if (digits.length !== 10) return alert('Enter 10-digit mobile number.');
                const text = [
                    `🧾 *E-Receipt | ${cpSettings.cafeName}*`,
                    order.orderType === 'stall' || order.table === 'Counter'
                        ? `Token *${order.tokenLabel || `#${String(order.id).padStart(2, '0')}`}*${order.customerName ? ` • ${order.customerName}` : ''} (Counter)`
                        : `Order *#${order.id}* (${order.table || 'Table 1'})`,
                    ``,
                    ...order.items.map(i => `• ${i.qty}x ${i.name} — ₹${i.price * i.qty}`),
                    ``,
                    `*Grand Total:* ₹${order.total}`,
                    `Thank you for visiting! ☕`,
                    `_Digital Billing by DinePlus POS_`
                ].join('\n');
                window.open(`https://wa.me/91${digits}?text=${encodeURIComponent(text)}`, '_blank');
            };
        }

        modal.classList.add('show');
        modal.style.display = 'flex';
    };

    window.closeReceiptModal = function () {
        const modal = document.getElementById('receipt-modal');
        if (modal) { modal.classList.remove('show'); modal.style.display = 'none'; }
    };

    window.closeReceiptOutside = function (e) {
        if (e.target && e.target.id === 'receipt-modal') window.closeReceiptModal();
    };

    // --- 3-Step Customer Live Order Tracker ---
    window.renderCustomerLiveTracker = function () {
        const cid = getActiveId();
        const menuGrid = document.getElementById('menu-grid');
        if (!menuGrid) return;

        let myList = [];
        try { myList = JSON.parse(localStorage.getItem(`dinepulse_cust_my_orders_${cid}`) || '[]'); } catch (e) {}

        const activeOrders = orders.filter(o => {
            if ((o.status || '').toLowerCase() === 'completed') return false;
            return myList.some(entry => {
                if (typeof entry === 'string') return entry === String(o.id);
                if (!entry || typeof entry !== 'object') return false;
                if (entry.key && o._fbKey) return entry.key === o._fbKey;
                return entry.id === String(o.id) && (!entry.date || !o.date || entry.date === o.date);
            });
        });

        let wrap = document.getElementById('cust-live-tracker-wrap');
        if (!activeOrders.length) {
            if (wrap) wrap.remove();
            return;
        }

        if (!wrap) {
            wrap = document.createElement('div');
            wrap.id = 'cust-live-tracker-wrap';
            wrap.style.cssText = 'max-width:960px; margin:10px auto 14px; padding:0 14px;';
            menuGrid.parentElement.insertBefore(wrap, menuGrid);
        }

        wrap.innerHTML = activeOrders.map(o => {
            const st = (o.status || 'Pending').toLowerCase();
            const step = st === 'ready' ? 3 : (st === 'preparing' ? 2 : 1);
            const tok = o.tokenLabel || `#${String(o.id).padStart(2, '0')}`;
            const isStallOrd = o.orderType === 'stall' || o.table === 'Counter';
            const cust = o.customerName ? ` • ${window.escHtml(o.customerName)}` : '';
            const titleTxt = isStallOrd
                ? `🎫 TOKEN ${tok}${cust}`
                : `🧾 Order #${o.id} • ${window.escHtml(o.table || 'Table 1')}`;
            const msg = step === 3
                ? (isStallOrd ? `🔔 TOKEN ${tok} READY! Counter par thi lai lo.` : '🔔 Your order is READY! Serving shortly.')
                : (step === 2 ? '👨‍🍳 Order banai rahya chiye...' : '⏳ Order mali gayo che! Kitchen accept kare che...');
            return `
                <div class="${step === 3 ? 'tracker-ready-glow' : ''}" style="background:#fff; border:1.5px solid #fed7aa; border-radius:14px; padding:12px 14px; margin-bottom:10px; box-shadow:0 6px 18px rgba(234,88,12,0.1);">
                    <div style="display:flex; justify-content:space-between; align-items:center; font-weight:800; font-size:14px; color:#0f172a; gap:8px;">
                        <span>${titleTxt}</span>
                        <span style="color:#ea580c; flex-shrink:0;">₹${o.total}</span>
                    </div>
                    <div style="display:grid; grid-template-columns:repeat(3,1fr); gap:6px; margin:8px 0;">
                        <div style="height:5px; border-radius:99px; background:${step >= 1 ? '#22c55e' : '#e2e8f0'};"></div>
                        <div style="height:5px; border-radius:99px; background:${step >= 2 ? '#22c55e' : '#e2e8f0'};"></div>
                        <div style="height:5px; border-radius:99px; background:${step >= 3 ? '#22c55e' : '#e2e8f0'};"></div>
                    </div>
                    <div style="font-size:12.5px; font-weight:700; color:${step === 3 ? '#15803d' : '#9a3412'};">${msg}</div>
                </div>
            `;
        }).join('');
    };

    // --- Owner Control Panel Dropdown (1-Tap Stable Mobile & Desktop) ---
    function renderOwnerDropdown() {
        let menu = document.getElementById('owner-dropdown-menu');
        if (!menu) {
            menu = document.createElement('div');
            menu.id = 'owner-dropdown-menu';
            menu.className = 'owner-dropdown';
            menu.onclick = e => e.stopPropagation();
            document.body.appendChild(menu);
        }

        const cid = getActiveId();
        const isDemo = isMainDemo(cid);
        const isStall = cpSettings.shopMode === 'counter';

        menu.innerHTML = `
            <div style="display:flex; align-items:center; justify-content:space-between; padding-bottom:8px; margin-bottom:8px; border-bottom:1px solid #e2e8f0;">
                <span style="font-size:11px; font-weight:800; color:#64748b; text-transform:uppercase;">⚙️ Outlet Control Panel</span>
                <button type="button" onclick="closeOwnerDropdown()" style="background:#f1f5f9; color:#0f172a; border:none; width:28px; height:28px; border-radius:8px; font-size:14px; font-weight:900; cursor:pointer;">✕</button>
            </div>

            <div class="owner-dd-header">
                <strong>${cpSettings.cafeName}</strong>
                <span>ID: ${cid} • ${cpSettings.posBrand}</span>
            </div>

            <div class="owner-dd-label">Cafe Branding & Settings</div>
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

                <div style="margin:6px 0; padding:8px; background:#f8fafc; border:1px dashed #cbd5e1; border-radius:8px; display:flex; align-items:center; gap:8px;">
                    <label style="flex:1; background:#0f172a; color:#fff; text-align:center; padding:7px; border-radius:7px; font-size:11.5px; font-weight:700; cursor:pointer;">
                        📤 Upload Cafe Logo
                        <input type="file" id="dp-cp-logo-file" accept="image/*" style="display:none;">
                    </label>
                    ${cpSettings.cafeLogo ? `<button type="button" onclick="clearCafeLogo()" style="background:#fee2e2; color:#dc2626; border:none; padding:7px 9px; border-radius:7px; font-size:11px; font-weight:800; cursor:pointer;">✕</button>` : ''}
                </div>

                <div class="cp-dd-2col">
                    <div class="cp-dd-field">
                        <label>Bill Address</label>
                        <input type="text" id="dd-cp-address" value="${cpSettings.address}">
                    </div>
                    ${!isStall ? `
                    <div class="cp-dd-field">
                        <label>Total Tables</label>
                        <select id="dd-cp-tables">
                            <option value="5" ${cpSettings.tableCount == 5 ? 'selected' : ''}>5 Tables</option>
                            <option value="8" ${cpSettings.tableCount == 8 ? 'selected' : ''}>8 Tables</option>
                            <option value="10" ${cpSettings.tableCount == 10 ? 'selected' : ''}>10 Tables</option>
                            <option value="15" ${cpSettings.tableCount == 15 ? 'selected' : ''}>15 Tables</option>
                            <option value="20" ${cpSettings.tableCount == 20 ? 'selected' : ''}>20 Tables</option>
                        </select>
                    </div>` : ''}
                </div>

                <div class="cp-dd-2col">
                    <div class="cp-dd-field">
                        <label>Outlet Phone</label>
                        <input type="text" id="dd-cp-phone" value="${cpSettings.phone}">
                    </div>
                    <div class="cp-dd-field">
                        <label>FSSAI Lic No.</label>
                        <input type="text" id="dd-cp-fssai" value="${cpSettings.fssai || ''}">
                    </div>
                </div>

                <div class="cp-dd-2col">
                    <div class="cp-dd-field">
                        <label>GSTIN (Optional)</label>
                        <input type="text" id="dd-cp-gstin" value="${cpSettings.gstin || ''}">
                    </div>
                    <div class="cp-dd-field">
                        <label>Shift Reset Time</label>
                        <select id="dd-cp-reset-hr">
                            <option value="0" ${cpSettings.resetHour == 0 ? 'selected' : ''}>12:00 AM</option>
                            <option value="2" ${cpSettings.resetHour == 2 ? 'selected' : ''}>02:00 AM</option>
                            <option value="4" ${cpSettings.resetHour == 4 ? 'selected' : ''}>04:00 AM</option>
                        </select>
                    </div>
                </div>

                <button type="button" id="dd-cp-save-btn" class="cp-dd-save" onclick="saveDropdownControlPanel()">
                    <i class="fa-solid fa-check"></i> Apply Changes
                </button>
            </div>

            <div class="owner-dd-divider"></div>
            <div class="owner-dd-label">View Mode & Controls</div>
            <button type="button" class="owner-dd-item ${currentViewRole === 'owner' ? 'active-role' : ''}" onclick="switchPosRole('owner')">
                <span><i class="fa-solid fa-store"></i> Admin POS View</span>
                ${currentViewRole === 'owner' ? '<i class="fa-solid fa-check"></i>' : ''}
            </button>
            <button type="button" class="owner-dd-item ${currentViewRole === 'customer' ? 'active-role' : ''}" onclick="switchPosRole('customer')">
                <span><i class="fa-solid fa-mobile-screen"></i> Customer QR View</span>
                ${currentViewRole === 'customer' ? '<i class="fa-solid fa-check"></i>' : ''}
            </button>
            <button type="button" class="owner-dd-item" onclick="togglePosActiveStatus()">
                <span><i class="fa-solid fa-power-off"></i> Accepting Orders</span>
                <span class="dd-status-pill ${isPosActive ? 'on' : 'off'}">${isPosActive ? 'ACTIVE' : 'CLOSED'}</span>
            </button>
            <button type="button" class="owner-dd-item" onclick="toggleDropdownSound()">
                <span><i class="fa-solid fa-bell"></i> Order Bell Sound</span>
                <span class="dd-status-pill ${cpSettings.soundEnabled ? 'on' : 'off'}">${cpSettings.soundEnabled ? 'ON' : 'MUTED'}</span>
            </button>

            <div class="owner-dd-divider"></div>
            <button type="button" class="owner-dd-item" onclick="closeOwnerDropdown(); window.openMonthlyAnalyticsModal();">
                <span><i class="fa-solid fa-chart-column" style="color:#ea580c;"></i> Monthly Sales Analytics</span>
            </button>
            <button type="button" class="owner-dd-item" onclick="closeOwnerDropdown(); window.downloadDayEndPdfReport();">
                <span><i class="fa-solid fa-file-pdf" style="color:#dc2626;"></i> Day-End Profit & Loss PDF</span>
            </button>
            <button type="button" class="owner-dd-item" onclick="closeOwnerDropdown(); openAppIconGuideModal();">
                <span><i class="fa-solid fa-mobile-button" style="color:#2563eb;"></i> Create App Icon on Phone</span>
            </button>
            <button type="button" class="owner-dd-item danger" onclick="closeOwnerDropdown(); resetDashboard();">
                <span><i class="fa-solid fa-trash-can"></i> ${isDemo ? 'Reset All Demo Data' : 'Reset All Store Data'}</span>
            </button>
           ${isKlyntraAdmin() ? `<button type="button" class="owner-dd-item" onclick="closeOwnerDropdown(); window.openKlyntraHQ && window.openKlyntraHQ();"><span><i class="fa-solid fa-bolt" style="color:#f59e0b;"></i> Klyntra Master HQ</span></button>` : ''}
            <button type="button" class="owner-dd-item danger" onclick="closeOwnerDropdown(); logoutCafeAccount();">
                <span><i class="fa-solid fa-right-from-bracket"></i> Switch Cafe / Logout</span>
            </button>
        `;

        const fileInp = menu.querySelector('#dp-cp-logo-file');
        if (fileInp) {
            fileInp.onchange = function () {
                const file = fileInp.files && fileInp.files[0];
                if (!file) return;
                const reader = new FileReader();
                reader.onload = function (ev) {
                    const img = new Image();
                    img.onload = function () {
                        const canvas = document.createElement('canvas');
                        canvas.width = 160;
                        canvas.height = 160;
                        const ctx = canvas.getContext('2d');
                        const side = Math.min(img.width, img.height);
                        ctx.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, 160, 160);
                        cpSettings.cafeLogo = canvas.toDataURL('image/png', 0.88);
                        window.savePosData();
                        applyOutletBrandingAndMode();
                        renderOwnerDropdown();
                    };
                    img.src = ev.target.result;
                };
                reader.readAsDataURL(file);
            };
        }
    }

    window.clearCafeLogo = function () {
        const cid = getActiveId();
        cpSettings.cafeLogo = base64Logo; // (tara existing code ma je value aave e)
        localStorage.setItem(`dinepulse_logo_${cid}`, base64Logo);
        if (db) db.ref(`tenants/${cid}/cpSettings/cafeLogo`).set(base64Logo);
        window.savePosData();
        applyOutletBrandingAndMode();
        renderOwnerDropdown();
    };

    let lastToggleAt = 0;
    function toggleOwnerDropdown() {
        const now = Date.now();
        if (now - lastToggleAt < 350) return; // Prevent mobile ghost double-tap
        lastToggleAt = now;

        renderOwnerDropdown();
        const menu = document.getElementById('owner-dropdown-menu');
        const pill = getOwnerPillElement();
        if (!menu || !pill) return;

        const isOpen = menu.classList.contains('open') || menu.style.display === 'block';
        if (isOpen) {
            closeOwnerDropdown();
        } else {
            const rect = pill.getBoundingClientRect();
            menu.style.top = `${rect.bottom + 8}px`;
            menu.style.right = `${Math.max(12, window.innerWidth - rect.right)}px`;
            menu.style.display = 'block';
            menu.classList.add('open');
        }
    }

    window.closeOwnerDropdown = function () {
        const menu = document.getElementById('owner-dropdown-menu');
        if (menu) {
            menu.classList.remove('open');
            menu.style.display = 'none';
        }
    };

    window.saveDropdownControlPanel = function () {
        cpSettings.cafeName = document.getElementById('dd-cp-cafe')?.value.trim() || cpSettings.cafeName;
        cpSettings.posBrand = document.getElementById('dd-cp-brand')?.value.trim() || 'DinePlus POS';
        cpSettings.address = document.getElementById('dd-cp-address')?.value.trim() || 'Ajarpura, Anand';
        cpSettings.phone = document.getElementById('dd-cp-phone')?.value.trim() || '';
        cpSettings.fssai = document.getElementById('dd-cp-fssai')?.value.trim() || '';
        cpSettings.gstin = document.getElementById('dd-cp-gstin')?.value.trim().toUpperCase() || '';
        cpSettings.resetHour = Number(document.getElementById('dd-cp-reset-hr')?.value) || 0;
        const tblSel = document.getElementById('dd-cp-tables');
        if (tblSel) cpSettings.tableCount = Number(tblSel.value) || 5;

        window.savePosData();
        applyOutletBrandingAndMode();

        const saveBtn = document.getElementById('dd-cp-save-btn');
        if (saveBtn) {
            saveBtn.innerHTML = `<i class="fa-solid fa-check"></i> Applied!`;
            setTimeout(() => { if (saveBtn) saveBtn.innerHTML = `<i class="fa-solid fa-check"></i> Apply Changes`; }, 900);
        }
    };

    window.switchPosRole = function (role) {
        currentViewRole = role;
        document.querySelectorAll('.nav-btn').forEach(btn => {
            const txt = btn.textContent.trim();
            if (txt.includes('Owner Dashboard') || txt.includes('Inventory') || txt.includes('Expenses')) {
                btn.style.display = role === 'owner' ? '' : 'none';
            }
            if (role === 'customer' && txt.includes('Customer Menu')) {
                btn.click();
            }
        });
        applyOutletBrandingAndMode();
        closeOwnerDropdown();
    };

    window.togglePosActiveStatus = function () {
        isPosActive = !isPosActive;
        applyOutletBrandingAndMode();
        renderOwnerDropdown();
    };

    window.toggleDropdownSound = function () {
        cpSettings.soundEnabled = !cpSettings.soundEnabled;
        window.savePosData();
        if (cpSettings.soundEnabled) playOrderChime();
        renderOwnerDropdown();
    };

    window.resetDashboard = async function () {
    const cid = getActiveId();
    const isDemo = isMainDemo(cid);
    const label = isDemo
        ? 'all DEMO orders, revenue, expenses & tokens'
        : `orders, revenue, expenses & tokens for "${cid}" (Menu & Logo safe rehse)`;
    if (!confirm(`Reset ${label}?\n\nRevenue ₹0 ane Token #01 thi fresh start thase.`)) return;

    const todayStr = getTodayISO(0);
    isApplyingRemote = true;
    try {
        orders.length = 0;
        orderCounter = 1;
        cart = {};
        expensesList = [];
        rawMaterialsList = [];
        // menuItems touch nathi karya — Menu safe rehse!
        isPosActive = true;

        const existingPosData = JSON.parse(localStorage.getItem(`dinepulse_pos_data_${cid}`) || '{}');
        localStorage.setItem(`dinepulse_biz_date_${cid}`, todayStr);
        localStorage.setItem(`dinepulse_pos_data_${cid}`, JSON.stringify({
            ...existingPosData,
            orders: [],
            orderCounter: 1,
            savedMenu: menuItems, // Existing menu as-is keep kar
            stockMap: menuItems.reduce((acc, item) => { acc[item.id] = item.stock; return acc; }, {})
        }));
        localStorage.setItem(`dinepulse_expenses_${cid}`, '[]');
        localStorage.setItem(`dinepulse_raw_${cid}`, '[]');
        localStorage.removeItem(`dinepulse_sales_archive_${cid}`);
        localStorage.removeItem(`dinepulse_cust_my_orders_${cid}`);

        if (db) {
            await db.ref(`tenants/${cid}`).update({
                orders: null,
                orderCounter: 1,
                // menuItems remove karyu — Firebase ma menu safe rehse!
                expenses: null,
                rawMaterials: null,
                salesArchive: null,
                tokenCounters: null,
                businessDate: todayStr,
                updatedAt: Date.now()
            });
            await db.ref(`tenants/${cid}/tokenCounters/${todayStr}`).set(0);
        }
    } catch (err) {
        console.error('[DinePlus] Reset error:', err);
        alert('Reset cloud sync ma error aavyo! Internet check karine fari try karo.');
        return;
    } finally {
        isApplyingRemote = false;
    }

    updateFloatingCart();
    renderMenu('All');
    window.renderInventory();
    window.renderOwnerDashboard('All');
    if (typeof window.renderExpensesView === 'function') window.renderExpensesView();
    if (typeof window.renderCustomerLiveTracker === 'function') window.renderCustomerLiveTracker();
    alert('Sales & Orders Reset Done! ₹0 Revenue ane Token #01 thi ready che. Menu & Logo safe che.');
};

    window.openAppIconGuideModal = function () {
        if (document.getElementById('dp-app-icon-modal')) return;
        const modal = document.createElement('div');
        modal.id = 'dp-app-icon-modal';
        modal.style.cssText = 'position:fixed; inset:0; background:rgba(15,23,42,0.85); z-index:2147483647; display:flex; align-items:center; justify-content:center; padding:16px;';
        modal.onclick = e => { if (e.target === modal) modal.remove(); };
        modal.innerHTML = `
            <div style="background:#ffffff; width:100%; max-width:360px; border-radius:20px; padding:22px 20px; text-align:center;">
                <div style="font-size:11px; font-weight:800; color:#0284c7; text-transform:uppercase; margin-bottom:10px;">Home Screen App Icon</div>
                <img src="${REAL_PNG_ICON}" alt="DinePlus POS" style="width:64px; height:64px; border-radius:16px; object-fit:cover; margin-bottom:8px; box-shadow:0 6px 16px rgba(0,0,0,0.2);">
                <div style="font-size:14px; font-weight:900; color:#0f172a; margin-bottom:12px;">DinePlus POS</div>
                <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:12px; padding:12px; text-align:left; font-size:12.5px; color:#334155; line-height:1.6; margin-bottom:14px;">
                    <div style="margin-bottom:6px;"><strong>📱 Android (Chrome):</strong><br>Upar <strong>⋮ (3 dots)</strong> dabavo → <strong>Add to Home screen</strong> → <strong>Install</strong> karo.</div>
                    <div><strong>🍏 iPhone (Safari):</strong><br>Niche <strong>Share (⬆️)</strong> dabavo → <strong>Add to Home Screen</strong> → <strong>Add</strong> karo.</div>
                </div>
                ${deferredInstallPrompt ? `<button type="button" id="dp-pwa-now" style="width:100%; background:#16a34a; color:#fff; border:none; padding:11px; border-radius:10px; font-size:13.5px; font-weight:800; cursor:pointer; margin-bottom:8px;">⚡ Install DinePlus POS App</button>` : ''}
                <button type="button" onclick="document.getElementById('dp-app-icon-modal').remove()" style="width:100%; background:#0f172a; color:#fff; border:none; padding:11px; border-radius:10px; font-size:13px; font-weight:800; cursor:pointer;">Done</button>
            </div>
        `;
        document.body.appendChild(modal);
        const pwaBtn = modal.querySelector('#dp-pwa-now');
        if (pwaBtn && deferredInstallPrompt) {
            pwaBtn.onclick = async () => {
                deferredInstallPrompt.prompt();
                await deferredInstallPrompt.userChoice;
                deferredInstallPrompt = null;
                modal.remove();
            };
        }
    };

    // --- Subscription Auto-Lock & Klyntra Master Control (👑) ---
    function evaluateSubscription(cid, sub) {
        if (isMainDemo(cid) || !sub) {
            const old = document.getElementById('dp-sub-lock-overlay');
            if (old) old.remove();
            return;
        }
        localStorage.setItem(`dinepulse_sub_${cid}`, JSON.stringify(sub));
        if (sub.unlimited) return;

        if (sub.expiresAt && Date.now() > Number(sub.expiresAt)) {
            let lock = document.getElementById('dp-sub-lock-overlay');
            if (!lock) {
                lock = document.createElement('div');
                lock.id = 'dp-sub-lock-overlay';
                lock.style.cssText = 'position:fixed; inset:0; background:rgba(15,23,42,0.97); z-index:2147483640; display:flex; align-items:center; justify-content:center; padding:18px; backdrop-filter:blur(6px);';
                document.body.appendChild(lock);
            }
            const waMsg = encodeURIComponent(`Hello Klyntra Technologies, I want to renew DinePlus POS plan for Cafe ID: *${cid}*.`);
            lock.innerHTML = `
                <div style="background:#fff; max-width:380px; width:100%; border-radius:20px; padding:26px 22px; text-align:center;">
                    <div style="font-size:28px; margin-bottom:8px;">🔒</div>
                    <h2 style="margin:0 0 8px; font-size:1.2rem; font-weight:900;">Subscription Renewal Required</h2>
                    <p style="margin:0 0 14px; font-size:0.84rem; color:#475569;">DinePlus POS trial/plan for <strong>${cid}</strong> has expired. Your menu & sales data are safely saved.</p>
                    <a href="https://wa.me/${SUPPORT_PHONE}?text=${waMsg}" target="_blank" style="display:flex; align-items:center; justify-content:center; gap:8px; width:100%; background:#16a34a; color:#fff; text-decoration:none; padding:13px; border-radius:12px; font-weight:800;">
                        <i class="fa-brands fa-whatsapp"></i> Renew via WhatsApp
                    </a>
                </div>
            `;
        } else {
            const old = document.getElementById('dp-sub-lock-overlay');
            if (old) old.remove();
        }
    }

    function closeKlyntraSuperModal() {
        const el = document.getElementById('dp-klyntra-super-modal');
        if (!el || el.classList.contains('is-closing')) return;
        el.classList.add('is-closing');
        setTimeout(() => el.remove(), 190);
    }

    function openKlyntraSuperModal(initialTab = 'active') {
        const existing = document.getElementById('dp-klyntra-super-modal');
        if (existing) {
            closeKlyntraSuperModal();
            return;
        }

        const esc = window.escHtml || (s => String(s || '').replace(/[&<>"']/g, ch => ({
            '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
        }[ch])));

        const cid = getActiveId();
        const isDemo = isMainDemo(cid);
        const curPass = localStorage.getItem(`dinepulse_pwd_${cid}`) || (getCafeAccounts()[cid]?.password) || '';
        const isStall = cpSettings.shopMode === 'counter';

        const modal = document.createElement('div');
        modal.id = 'dp-klyntra-super-modal';
        modal.className = 'dp-hq-overlay';
        modal.onclick = e => { if (e.target === modal) closeKlyntraSuperModal(); };

        modal.innerHTML = `
            <div class="dp-hq-panel" role="dialog" aria-modal="true" aria-label="Klyntra Master HQ">
                <div class="dp-hq-header">
                    <div class="dp-hq-brand">
                        <div class="dp-hq-brand-ico"><i class="fa-solid fa-bolt"></i></div>
                        <div style="min-width:0;">
                            <div class="dp-hq-title">Klyntra Master HQ</div>
                            <div class="dp-hq-sub">
                                <span style="width:6px; height:6px; border-radius:50%; background:#10b981; display:inline-block;"></span>
                                <span>Super Admin · Esc to close</span>
                            </div>
                        </div>
                    </div>
                    <button type="button" class="dp-hq-close" id="dp-hq-close-btn" aria-label="Close">
                        <i class="fa-solid fa-xmark"></i>
                    </button>
                </div>

                <div class="dp-hq-tabs">
                    <button type="button" class="dp-hq-tab" data-hq-tab="active">
                        <i class="fa-solid fa-sliders"></i> Active
                    </button>
                    <button type="button" class="dp-hq-tab" data-hq-tab="clients">
                        <i class="fa-solid fa-store"></i> Clients <span class="dp-hq-count-chip" id="dp-hq-tab-count">–</span>
                    </button>
                    <button type="button" class="dp-hq-tab" data-hq-tab="create">
                        <i class="fa-solid fa-plus"></i> New
                    </button>
                </div>

                <div class="dp-hq-body">
                    <!-- TAB 1: ACTIVE OUTLET -->
                    <div class="dp-hq-pane" data-hq-pane="active">
                        <div class="dp-hq-card">
                            <div class="dp-hq-hero">
                                <div style="min-width:0;">
                                    <div class="dp-hq-label" style="margin-bottom:3px;">Current Outlet</div>
                                    <div class="dp-hq-outlet-name">${esc(cpSettings.cafeName || cid)}</div>
                                    <div class="dp-hq-meta-row">
                                        <span class="dp-hq-pill"><i class="fa-solid fa-fingerprint"></i> ${esc(cid)}</span>
                                        <span class="dp-hq-pill amber">${isStall ? '🏪 Stall Mode' : '🍽️ Table Mode'}</span>
                                        <span class="dp-hq-pill green" id="dp-hq-active-plan">${isDemo ? 'Master Demo' : 'Checking...'}</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div class="dp-hq-card">
                            <div class="dp-hq-label">Plan Validity</div>
                            <div class="dp-hq-plan-grid">
                                <button type="button" class="dp-hq-plan-btn" data-days="15" data-plan="15-Day Free Trial">+15d<span>Trial</span></button>
                                <button type="button" class="dp-hq-plan-btn" data-days="30" data-plan="Monthly Plan">+1M<span>Monthly</span></button>
                                <button type="button" class="dp-hq-plan-btn pro" data-days="365" data-plan="1-Year Plan">+1Y<span>Annual</span></button>
                                <button type="button" class="dp-hq-plan-btn lock" data-days="-1" data-plan="Expired">Lock<span>Pause</span></button>
                            </div>
                        </div>

                        <div class="dp-hq-card">
                            <div class="dp-hq-label">Outlet Mode</div>
                            <div class="dp-hq-mode-grid">
                                <button type="button" class="dp-hq-mode-btn ${!isStall ? 'active' : ''}" id="dp-mc-mode-table">
                                    <strong><i class="fa-solid fa-chair"></i> Cafe Mode</strong>
                                    <small>Tables + QR stands</small>
                                </button>
                                <button type="button" class="dp-hq-mode-btn ${isStall ? 'active' : ''}" id="dp-mc-mode-stall">
                                    <strong><i class="fa-solid fa-ticket"></i> Stall Mode</strong>
                                    <small>Customer name + Token</small>
                                </button>
                            </div>
                        </div>

                        <div class="dp-hq-card">
                            <div class="dp-hq-label">Login Password &amp; Quick Tools</div>
                            <div class="dp-hq-input-row" style="margin-bottom:9px;">
                                <input type="text" class="dp-hq-input" id="dp-mc-cur-pass" value="${esc(curPass)}" placeholder="Set Outlet Password">
                                <button type="button" class="dp-hq-btn emerald" id="dp-mc-save-cur-pass"><i class="fa-solid fa-check"></i> Save</button>
                            </div>
                            <div class="dp-hq-action-pair">
                                <button type="button" class="dp-hq-btn" id="dp-modal-copy-link"><i class="fa-regular fa-copy"></i> Copy Clean Link</button>
                                <button type="button" class="dp-hq-btn danger" id="dp-mc-clear-orders"><i class="fa-solid fa-rotate-left"></i> Reset Token #01</button>
                            </div>
                        </div>
                    </div>

                    <!-- TAB 2: ALL CLIENTS DIRECTORY -->
                    <div class="dp-hq-pane" data-hq-pane="clients">
                        <div class="dp-hq-kpi-row">
                            <div class="dp-hq-kpi"><strong id="dp-hq-kpi-total">–</strong><span>Clients</span></div>
                            <div class="dp-hq-kpi"><strong id="dp-hq-kpi-active" style="color:#34d399;">–</strong><span>Active</span></div>
                            <div class="dp-hq-kpi"><strong id="dp-hq-kpi-alert" style="color:#fbbf24;">–</strong><span>Expiring / Lock</span></div>
                        </div>

                        <div class="dp-hq-search-wrap">
                            <i class="fa-solid fa-magnifying-glass"></i>
                            <input type="text" class="dp-hq-input" id="dp-hq-client-search" placeholder="Search cafe name or ID..." autocomplete="off">
                        </div>

                        <div id="dp-all-tenants-list">
                            <div class="dp-hq-empty"><i class="fa-solid fa-spinner fa-spin"></i> Loading outlets...</div>
                        </div>
                    </div>

                    <!-- TAB 3: CREATE NEW CLIENT -->
                    <div class="dp-hq-pane" data-hq-pane="create">
                        <div id="dp-hq-create-form-wrap">
                            <div class="dp-hq-card">
                                <div class="dp-hq-field">
                                    <label>Cafe / Stall Name</label>
                                    <input type="text" class="dp-hq-input" id="dp-nc-name" placeholder="e.g. Patel's Food">
                                </div>
                                <div class="dp-hq-field">
                                    <label>Unique Outlet ID (auto-generated)</label>
                                    <input type="text" class="dp-hq-input" id="dp-nc-id" placeholder="patelsfood" style="color:#6ee7b7;">
                                </div>
                                <div class="dp-hq-field">
                                    <label>Setup Mode</label>
                                    <div class="dp-hq-mode-grid">
                                        <button type="button" class="dp-hq-mode-btn active" data-nc-mode="counter">
                                            <strong><i class="fa-solid fa-ticket"></i> Stall / Counter</strong>
                                            <small>No tables · Tokens</small>
                                        </button>
                                        <button type="button" class="dp-hq-mode-btn" data-nc-mode="table">
                                            <strong><i class="fa-solid fa-chair"></i> Full Cafe</strong>
                                            <small>With table QR</small>
                                        </button>
                                    </div>
                                </div>
                                <div class="dp-hq-field">
                                    <label>Starting Validity</label>
                                    <div class="dp-hq-chip-row">
                                        <button type="button" class="dp-hq-chip active" data-nc-days="15" data-nc-plan="15-Day Free Trial">15d Trial</button>
                                        <button type="button" class="dp-hq-chip" data-nc-days="30" data-nc-plan="Monthly Plan">1 Month</button>
                                        <button type="button" class="dp-hq-chip" data-nc-days="365" data-nc-plan="1-Year Plan">1 Year</button>
                                    </div>
                                </div>
                                <div class="dp-hq-field" style="margin-bottom:0;">
                                    <label>Client Login Password</label>
                                    <div class="dp-hq-input-row">
                                        <input type="text" class="dp-hq-input" id="dp-nc-pass" placeholder="e.g. 4829 or custom">
                                        <button type="button" class="dp-hq-btn" id="dp-nc-gen-pass" title="Random PIN"><i class="fa-solid fa-dice"></i></button>
                                    </div>
                                </div>
                            </div>

                            <button type="button" class="dp-hq-btn primary" id="dp-nc-submit">
                                <i class="fa-solid fa-rocket"></i> Create &amp; Launch Client POS
                            </button>
                        </div>

                        <div id="dp-hq-created-wrap" class="dp-hq-card dp-hq-created-box" style="display:none;"></div>
                    </div>
                </div>

                <div class="dp-hq-toast" id="dp-hq-toast"></div>
            </div>
        `;
        document.body.appendChild(modal);

        // Inline Toast Helper (always visible on top of modal)
        let toastT = null;
        const hqToast = (msg) => {
            const t = modal.querySelector('#dp-hq-toast');
            if (!t) return;
            t.textContent = msg;
            t.classList.add('show');
            clearTimeout(toastT);
            toastT = setTimeout(() => t.classList.remove('show'), 2100);
        };

        modal.querySelector('#dp-hq-close-btn').onclick = closeKlyntraSuperModal;

        // Tab Switching
        const setTab = (tabName) => {
            modal.querySelectorAll('.dp-hq-tab').forEach(b => b.classList.toggle('active', b.dataset.hqTab === tabName));
            modal.querySelectorAll('.dp-hq-pane').forEach(p => p.classList.toggle('active', p.dataset.hqPane === tabName));
        };
        modal.querySelectorAll('.dp-hq-tab').forEach(btn => {
            btn.onclick = () => setTab(btn.dataset.hqTab);
        });
        setTab(initialTab);

        // Active Outlet Plan Buttons
        modal.querySelectorAll('button[data-days]').forEach(btn => {
            btn.onclick = async () => {
                if (isDemo) return hqToast('Demo account lock nahi thay');
                const days = Number(btn.dataset.days);
                const planName = btn.dataset.plan;
                const subPayload = {
                    planName,
                    updatedAt: Date.now(),
                    expiresAt: days < 0 ? (Date.now() - 60000) : (Date.now() + days * DAY_MS),
                    unlimited: false
                };
                if (db) await db.ref(`tenants/${cid}/subscription`).set(subPayload).catch(() => {});
                evaluateSubscription(cid, subPayload);
                const pill = modal.querySelector('#dp-hq-active-plan');
                if (pill) {
                    pill.textContent = days < 0 ? 'Locked' : `${days}d left`;
                    pill.className = `dp-hq-pill ${days < 0 ? 'red' : 'green'}`;
                }
                hqToast(days < 0 ? 'Outlet locked' : `${planName} applied`);
                loadClientsDirectory();
            };
        });

        // Mode Switch
        modal.querySelector('#dp-mc-mode-table').onclick = () => {
            cpSettings.shopMode = 'table';
            window.savePosData();
            applyOutletBrandingAndMode();
            hqToast('Switched to Cafe (Table) Mode');
            closeKlyntraSuperModal();
        };
        modal.querySelector('#dp-mc-mode-stall').onclick = () => {
            cpSettings.shopMode = 'counter';
            window.savePosData();
            applyOutletBrandingAndMode();
            hqToast('Switched to Stall (Token) Mode');
            closeKlyntraSuperModal();
        };

        // Save Current Outlet Password
        modal.querySelector('#dp-mc-save-cur-pass').onclick = () => {
            const p = modal.querySelector('#dp-mc-cur-pass').value.trim();
            if (!p) return hqToast('Password lakho pehla');
            saveAccountEverywhere(cid, { cafeName: cpSettings.cafeName, password: p });
            hqToast('Password saved');
        };

        // Copy Clean Link
        modal.querySelector('#dp-modal-copy-link').onclick = async () => {
            const link = `${getCleanBaseUrl()}?cafe=${encodeURIComponent(cid)}`;
            try { await navigator.clipboard.writeText(link); } catch (e) {}
            hqToast('Clean link copied');
        };

        // Clear Test Orders & Reset Token #01 (Keep Menu!)
        modal.querySelector('#dp-mc-clear-orders').onclick = async () => {
            if (!confirm(`Clear all active orders & reset today's token to #01 for "${cid}"?\n(Menu & settings safe rehse!)`)) return;
            const todayStr = getTodayISO(0);
            orders.length = 0;
            orderCounter = 1;
            if (db) {
                await db.ref(`tenants/${cid}/orders`).remove().catch(() => {});
                await db.ref(`tenants/${cid}/tokenCounters/${todayStr}`).set(0).catch(() => {});
                await db.ref(`tenants/${cid}/orderCounter`).set(1).catch(() => {});
            }
            localStorage.setItem(`dinepulse_pos_data_${cid}`, JSON.stringify({
                orders: [],
                orderCounter: 1,
                savedMenu: menuItems,
                stockMap: menuItems.reduce((acc, item) => { acc[item.id] = item.stock; return acc; }, {})
            }));
            window.renderOwnerDashboard('All');
            hqToast('Token reset to #01 (Menu safe)');
        };

        // Clients Directory Loader (Safe for apostrophes like "Patel's Food"!)
        let cachedClients = [];
        const renderClientCards = (query = '') => {
            const listEl = modal.querySelector('#dp-all-tenants-list');
            if (!listEl) return;
            const q = query.trim().toLowerCase();
            const filtered = cachedClients.filter(c =>
                !q || c.name.toLowerCase().includes(q) || c.id.toLowerCase().includes(q)
            );

            if (!filtered.length) {
                listEl.innerHTML = `<div class="dp-hq-empty">${q ? 'No matching outlets found.' : 'No client outlets created yet.'}</div>`;
                return;
            }

            listEl.innerHTML = filtered.map(c => {
                const badgeCls = c.isLocked ? 'red' : (c.daysLeft <= 5 ? 'amber' : 'green');
                const badgeTxt = c.isLocked ? 'Locked' : `${c.daysLeft}d left`;
                return `
                    <div class="dp-hq-client-card dp-tenant-row">
                        <div class="dp-hq-client-top">
                            <div style="min-width:0;">
                                <div class="dp-hq-client-name">${esc(c.name)}</div>
                                <div class="dp-hq-client-sub">ID: ${esc(c.id)} · ${c.isStall ? 'Stall' : 'Cafe'} · ${c.orderCount} orders (₹${c.revenue.toLocaleString('en-IN')})</div>
                            </div>
                            <span class="dp-hq-pill ${badgeCls}">${badgeTxt}</span>
                        </div>
                        <div class="dp-hq-client-acts">
                            <a href="${getCleanBaseUrl()}?cafe=${encodeURIComponent(c.id)}" class="dp-hq-btn emerald"><i class="fa-solid fa-arrow-up-right-from-square"></i> Open</a>
                            <button type="button" class="dp-hq-btn" data-hq-renew="${esc(c.id)}">+30d</button>
                            <button type="button" class="dp-hq-btn" data-hq-copy="${esc(c.id)}"><i class="fa-regular fa-copy"></i></button>
                            <button type="button" class="dp-hq-btn danger" data-hq-del="${esc(c.id)}" data-hq-del-name="${esc(c.name)}"><i class="fa-solid fa-trash-can"></i></button>
                        </div>
                    </div>
                `;
            }).join('');

            listEl.querySelectorAll('[data-hq-renew]').forEach(btn => {
                btn.onclick = async () => {
                    const targetId = btn.dataset.hqRenew;
                    const subPayload = {
                        planName: 'Monthly Plan',
                        updatedAt: Date.now(),
                        expiresAt: Date.now() + 30 * DAY_MS,
                        unlimited: false
                    };
                    if (db) await db.ref(`tenants/${targetId}/subscription`).set(subPayload).catch(() => {});
                    hqToast(`${targetId}: +30 days added`);
                    loadClientsDirectory();
                };
            });

            listEl.querySelectorAll('[data-hq-copy]').forEach(btn => {
                btn.onclick = async () => {
                    const link = `${getCleanBaseUrl()}?cafe=${encodeURIComponent(btn.dataset.hqCopy)}`;
                    try { await navigator.clipboard.writeText(link); } catch (e) {}
                    hqToast(`Copied link for ${btn.dataset.hqCopy}`);
                };
            });

            listEl.querySelectorAll('[data-hq-del]').forEach(btn => {
                btn.onclick = () => {
                    window.permanentlyDeleteOutlet(btn.dataset.hqDel, btn.dataset.hqDelName, btn);
                };
            });
        };

        const loadClientsDirectory = () => {
            if (!db) {
                modal.querySelector('#dp-all-tenants-list').innerHTML = `<div class="dp-hq-empty">Firebase offline</div>`;
                return;
            }
            db.ref('tenants').once('value').then(snap => {
                const data = snap.val() || {};
                const deleted = getDeletedIds();
                const keys = Object.keys(data).filter(k => !isMainDemo(k) && !deleted.includes(k.toLowerCase()));

                let activeCount = 0;
                let alertCount = 0;

                cachedClients = keys.map(k => {
                    const t = data[k] || {};
                    const exp = t.subscription?.expiresAt ? Number(t.subscription.expiresAt) : 0;
                    const isLocked = Boolean(exp && Date.now() > exp);
                    const daysLeft = exp ? Math.ceil((exp - Date.now()) / DAY_MS) : 15;
                    if (isLocked || daysLeft <= 5) alertCount++;
                    if (!isLocked) activeCount++;

                    const rawOrds = t.orders ? (Array.isArray(t.orders) ? t.orders : Object.values(t.orders)) : [];
                    const validOrds = rawOrds.filter(o => o && typeof o === 'object');
                    const revenue = validOrds.reduce((s, o) => s + (Number(o.total) || 0), 0);

                    return {
                        id: k,
                        name: t.settings?.cafeName || k,
                        isStall: t.settings?.shopMode === 'counter',
                        isLocked,
                        daysLeft,
                        orderCount: validOrds.length,
                        revenue
                    };
                }).sort((a, b) => a.name.localeCompare(b.name));

                const tabChip = modal.querySelector('#dp-hq-tab-count');
                if (tabChip) tabChip.textContent = cachedClients.length;
                modal.querySelector('#dp-hq-kpi-total').textContent = cachedClients.length;
                modal.querySelector('#dp-hq-kpi-active').textContent = activeCount;
                modal.querySelector('#dp-hq-kpi-alert').textContent = alertCount;

                // Update active outlet status badge live
                const curSub = data[cid]?.subscription;
                const activePill = modal.querySelector('#dp-hq-active-plan');
                if (activePill && !isDemo) {
                    if (curSub?.expiresAt) {
                        const dLeft = Math.ceil((Number(curSub.expiresAt) - Date.now()) / DAY_MS);
                        activePill.textContent = dLeft < 0 ? 'Locked' : `${dLeft}d left`;
                        activePill.className = `dp-hq-pill ${dLeft < 0 ? 'red' : (dLeft <= 5 ? 'amber' : 'green')}`;
                    } else {
                        activePill.textContent = 'Active';
                    }
                }

                renderClientCards(modal.querySelector('#dp-hq-client-search')?.value || '');
            }).catch(() => {
                modal.querySelector('#dp-all-tenants-list').innerHTML = `<div class="dp-hq-empty">Could not load outlets.</div>`;
            });
        };

        modal.querySelector('#dp-hq-client-search').oninput = e => renderClientCards(e.target.value);
        loadClientsDirectory();

        // Create New Client Wizard
        let ncMode = 'counter';
        let ncDays = 15;
        let ncPlan = '15-Day Free Trial';

        modal.querySelectorAll('[data-nc-mode]').forEach(btn => {
            btn.onclick = () => {
                ncMode = btn.dataset.ncMode;
                modal.querySelectorAll('[data-nc-mode]').forEach(b => b.classList.toggle('active', b === btn));
            };
        });
        modal.querySelectorAll('[data-nc-days]').forEach(btn => {
            btn.onclick = () => {
                ncDays = Number(btn.dataset.ncDays);
                ncPlan = btn.dataset.ncPlan;
                modal.querySelectorAll('[data-nc-days]').forEach(b => b.classList.toggle('active', b === btn));
            };
        });

        const nameInp = modal.querySelector('#dp-nc-name');
        const idInp = modal.querySelector('#dp-nc-id');
        nameInp.oninput = () => { idInp.value = slugifyCafeName(nameInp.value); };

        modal.querySelector('#dp-nc-gen-pass').onclick = () => {
            const pin = String(Math.floor(100000 + Math.random() * 900000));
            modal.querySelector('#dp-nc-pass').value = pin;
            hqToast('Random PIN generated');
        };

        modal.querySelector('#dp-nc-submit').onclick = async () => {
            const shopName = nameInp.value.trim();
            const cleanId = slugifyCafeName(idInp.value || shopName);
            const chosenPass = modal.querySelector('#dp-nc-pass').value.trim() || '1234';

            if (!shopName || !cleanId || isMainDemo(cleanId)) {
                return hqToast('Valid Cafe Name & ID nakho');
            }

            const submitBtn = modal.querySelector('#dp-nc-submit');
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Launching...';

            const delUpdated = getDeletedIds().filter(x => x !== cleanId);
            localStorage.setItem(DELETED_IDS_KEY, JSON.stringify(delUpdated));
            if (db) await db.ref(`klyntra_deleted_tenants/${cleanId}`).remove().catch(() => {});

            const settingsPayload = Object.assign({}, defaultCpSettings, {
                cafeName: shopName,
                shopMode: ncMode
            });
            const subPayload = {
                planName: ncPlan,
                startedAt: Date.now(),
                expiresAt: Date.now() + (ncDays * DAY_MS),
                unlimited: false
            };

            saveAccountEverywhere(cleanId, { cafeName: shopName, password: chosenPass });
            localStorage.setItem(`dinepulse_cp_settings_${cleanId}`, JSON.stringify(settingsPayload));
            localStorage.setItem(`dinepulse_sub_${cleanId}`, JSON.stringify(subPayload));

            if (db) {
                await db.ref(`tenants/${cleanId}/settings`).set(settingsPayload).catch(() => {});
                await db.ref(`tenants/${cleanId}/subscription`).set(subPayload).catch(() => {});
            }

            const cleanPortalUrl = getCleanBaseUrl();
            const credsMsg = [
                `Welcome to DinePlus POS - ${shopName}`,
                `Login URL: ${cleanPortalUrl}`,
                `User ID: ${cleanId}`,
                `Password: ${chosenPass}`,
                `Mode: ${ncMode === 'counter' ? 'Stall (Token)' : 'Cafe (Tables)'} | Plan: ${ncPlan}`
            ].join('\n');

            modal.querySelector('#dp-hq-create-form-wrap').style.display = 'none';
            const createdWrap = modal.querySelector('#dp-hq-created-wrap');
            createdWrap.style.display = 'block';
            createdWrap.innerHTML = `
                <div class="dp-hq-created-ico"><i class="fa-solid fa-check"></i></div>
                <div style="font-size:1.05rem; font-weight:800; color:#fff;">${esc(shopName)} is Live!</div>
                <div style="font-size:0.75rem; color:#86b3a9; margin-top:2px;">Send these login details to client (admin key vagar):</div>
                <pre class="dp-hq-cred-pre">${esc(credsMsg)}</pre>
                <div class="dp-hq-action-pair">
                    <button type="button" class="dp-hq-btn" id="dp-hq-copy-creds"><i class="fa-regular fa-copy"></i> Copy Details</button>
                    <button type="button" class="dp-hq-btn emerald" id="dp-hq-open-new"><i class="fa-solid fa-arrow-right"></i> Open Outlet</button>
                </div>
            `;

            createdWrap.querySelector('#dp-hq-copy-creds').onclick = async () => {
                try { await navigator.clipboard.writeText(credsMsg); } catch (e) {}
                hqToast('Client credentials copied!');
            };
            createdWrap.querySelector('#dp-hq-open-new').onclick = () => {
                sessionStorage.setItem(SESSION_KEY, cleanId);
                window.location.href = `${cleanPortalUrl}?cafe=${encodeURIComponent(cleanId)}`;
            };

            loadClientsDirectory();
        };
    }

    window.permanentlyDeleteOutlet = async function (targetId, targetName, btnEl) {
        if (!confirm(`Delete "${targetName}" (${targetId}) permanently?\n\nAa ID, password ane badho data kayam mate delete thai jase.`)) return;
        if (btnEl) { btnEl.disabled = true; btnEl.textContent = '⏳'; }

        markOutletDeleted(targetId);
        if (db) {
            await db.ref(`klyntra_deleted_tenants/${targetId}`).set(true).catch(() => {});
            await db.ref(`tenants/${targetId}`).remove().catch(() => {});
            await db.ref(`cafes/${targetId}`).remove().catch(() => {});
            await db.ref(`cafeAccounts/${targetId}`).remove().catch(() => {});
        }

        if (getActiveId().toLowerCase() === targetId.toLowerCase()) {
            window.location.href = `${getCleanBaseUrl()}?admin=klyntra`;
            return;
        }
        btnEl?.closest('.dp-tenant-row')?.remove();
    };

    // --- Password-Locked Login Screen + Forgot Password ---
    function renderAuthOverlay() {
        if (!document.getElementById('dineplus-auth-style')) {
            const style = document.createElement('style');
            style.id = 'dineplus-auth-style';
            style.textContent = `
                .auth-overlay { position: fixed; inset: 0; background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%); z-index: 9999; display: flex; align-items: center; justify-content: center; padding: 16px; }
                .auth-overlay.hidden { display: none !important; }
                .auth-card { width: 100%; max-width: 390px; background: #ffffff; border-radius: 20px; padding: 26px 22px; box-shadow: 0 24px 48px rgba(0,0,0,0.4); }
                .auth-brand { text-align: center; margin-bottom: 16px; }
                .auth-brand-icon { width: 52px; height: 52px; background: linear-gradient(135deg, #f59e0b, #ea580c); color: #fff; border-radius: 14px; display: inline-flex; align-items: center; justify-content: center; font-size: 1.4rem; margin-bottom: 8px; }
                .auth-tab { border: none; background: transparent; padding: 8px; border-radius: 8px; font-size: 0.82rem; font-weight: 700; color: #64748b; cursor: pointer; }
                .auth-tab.active { background: #fff; color: #0f172a; box-shadow: 0 2px 6px rgba(15,23,42,0.08); }
                .auth-field { margin-bottom: 11px; }
                .auth-field label { display: block; font-size: 0.75rem; font-weight: 700; color: #334155; margin-bottom: 4px; }
                .auth-field input { width: 100%; padding: 10px 12px; border: 1px solid #cbd5e1; border-radius: 10px; font-size: 0.88rem; font-weight: 600; color: #0f172a; background: #f8fafc; box-sizing: border-box; }
                .auth-submit-btn { width: 100%; background: linear-gradient(135deg, #f59e0b, #ea580c); color: #fff; border: none; padding: 11px; border-radius: 11px; font-size: 0.9rem; font-weight: 700; cursor: pointer; margin-top: 4px; }
                .auth-error { background: #fef2f2; color: #dc2626; font-size: 0.78rem; font-weight: 600; padding: 8px 10px; border-radius: 8px; margin-bottom: 10px; display: none; }
            `;
            document.head.appendChild(style);
        }

        let overlay = document.getElementById('cafe-auth-overlay');
        if (!overlay) {
            overlay = document.createElement('div');
            overlay.id = 'cafe-auth-overlay';
            overlay.className = 'auth-overlay';
            document.body.appendChild(overlay);
        }
        overlay.classList.remove('hidden');

        overlay.classList.remove('hidden', 'is-unlocking');

        overlay.innerHTML = `
            <div class="dp-auth-bg" aria-hidden="true">
                <div class="dp-auth-orb dp-orb-1"></div>
                <div class="dp-auth-orb dp-orb-2"></div>
                <div class="dp-auth-orb dp-orb-3"></div>
                <div class="dp-auth-grid"></div>
                <div class="dp-auth-sparks">
                    <span></span><span></span><span></span><span></span>
                    <span></span><span></span><span></span><span></span>
                </div>
            </div>

            <div class="auth-card" id="dp-auth-card">
                <div class="auth-brand">
    <img src="./accest/dineplus-icon.svg?v=2" alt="DinePlus POS" class="auth-brand-icon dp-login-icon">
    <h2>DinePlus POS</h2>
    <p>Authorized Outlet Login Portal</p>
</div>

                <div id="auth-error-box" class="auth-error"></div>

                <form id="cafe-login-form" onsubmit="handleCafeLogin(event)">
                    <div class="auth-field">
                        <label>Cafe User ID</label>
                        <input type="text" id="login-cafe-id" value="${qrCafeParam || ''}" placeholder="Enter Cafe User ID" autocomplete="off" required>
                    </div>
                    <div class="auth-field">
                        <label>Password</label>
                        <input type="password" id="login-cafe-pass" placeholder="Enter Password" required>
                    </div>
                    <div style="text-align:right; margin-bottom:10px;">
                        <button type="button" onclick="toggleForgotBox()" style="background:none; border:none; color:#c2410c; font-size:12px; font-weight:800; cursor:pointer; padding:0;">Forgot Password?</button>
                    </div>
                    <button type="submit" id="dp-login-submit-btn" class="auth-submit-btn"><i class="fa-solid fa-lock"></i> Unlock POS Dashboard</button>
                </form>

                <div id="dp-auth-welcome" class="dp-auth-welcome" aria-live="polite">
                    <div class="dp-welcome-ring-wrap">
                        <span class="dp-welcome-ripple"></span>
                        <svg class="dp-welcome-svg" viewBox="0 0 80 80">
                            <circle class="dp-w-circle" cx="40" cy="40" r="34"></circle>
                            <path class="dp-w-check" d="M25 41 L35 51 L55 30"></path>
                        </svg>
                    </div>
                    <div class="dp-welcome-kicker">Access Granted</div>
                    <div class="dp-welcome-name" id="dp-welcome-name">DinePlus POS</div>
                    <div class="dp-welcome-sub">Launching live kitchen &amp; billing...</div>
                    <div class="dp-welcome-bar"><span></span></div>
                </div>

                <div id="dp-forgot-box" style="display:none; margin-top:12px; padding:12px; background:#f3f6f4; border:1px solid #d5e1db; border-radius:12px;">
                    <div style="font-size:12.5px; font-weight:900; color:#0f2420; margin-bottom:6px;">🔑 Reset Password</div>
                    <input type="text" id="dp-fp-id" placeholder="Cafe User ID" style="width:100%; box-sizing:border-box; padding:8px 10px; border:1px solid #d5e1db; border-radius:8px; font-size:12.5px; margin-bottom:7px;">
                    <input type="tel" id="dp-fp-phone" placeholder="Registered Phone / WhatsApp No." style="width:100%; box-sizing:border-box; padding:8px 10px; border:1px solid #d5e1db; border-radius:8px; font-size:12.5px; margin-bottom:7px;">
                    <input type="text" id="dp-fp-newpass" placeholder="Enter New Password" style="width:100%; box-sizing:border-box; padding:8px 10px; border:1px solid #d5e1db; border-radius:8px; font-size:12.5px; margin-bottom:8px;">
                    <button type="button" onclick="submitForgotPassword()" style="width:100%; background:#0b1f1c; color:#fff; border:none; padding:9px; border-radius:8px; font-size:12.5px; font-weight:800; cursor:pointer; margin-bottom:6px;">Verify &amp; Update Password</button>
                    <a href="https://wa.me/${SUPPORT_PHONE}?text=Hello%20Klyntra%20Support%2C%20please%20reset%20my%20DinePlus%20POS%20password." target="_blank" style="display:block; text-align:center; font-size:11.5px; font-weight:800; color:#059669; text-decoration:none;">Reset via Klyntra WhatsApp →</a>
                </div>
                ${new URLSearchParams(window.location.search).get('admin') === MASTER_ADMIN_KEY ? `<button type="button" class="dp-login-hq-link" onclick="window.openKlyntraHQ && window.openKlyntraHQ()"><i class="fa-solid fa-bolt"></i> Open Master HQ <span class="dp-hq-mini-kbd">Ctrl K</span></button>` : ''}
            </div>
        `;
    }

    window.toggleForgotBox = function () {
        const box = document.getElementById('dp-forgot-box');
        if (box) box.style.display = box.style.display === 'none' ? 'block' : 'none';
    };

    window.submitForgotPassword = async function () {
        const cid = document.getElementById('dp-fp-id')?.value.trim().toLowerCase();
        const phone = (document.getElementById('dp-fp-phone')?.value || '').replace(/\D/g, '').slice(-10);
        const newPass = document.getElementById('dp-fp-newpass')?.value.trim();

        if (!cid || phone.length < 10 || !newPass) {
            return alert('Enter Cafe User ID, 10-digit Registered Phone, and New Password.');
        }

        let regPhone = (getCafeAccounts()[cid]?.phone || '').replace(/\D/g, '').slice(-10);
        if (!regPhone && db) {
            try {
                const s = await db.ref(`tenants/${cid}/settings/phone`).once('value');
                if (s.exists()) regPhone = String(s.val() || '').replace(/\D/g, '').slice(-10);
            } catch (e) {}
        }

        if (!regPhone || regPhone !== phone) {
            return alert('❌ Phone number did not match our records. Contact Klyntra WhatsApp support below.');
        }

        saveAccountEverywhere(cid, { password: newPass });
        alert(`✅ Password updated for "${cid}"! Login with your new password.`);
        document.getElementById('login-cafe-id').value = cid;
        document.getElementById('login-cafe-pass').value = newPass;
        document.getElementById('dp-forgot-box').style.display = 'none';
    };

    window.switchAuthTab = function (tab) {
        const isLogin = tab === 'login';
        document.getElementById('tab-login').classList.toggle('active', isLogin);
        document.getElementById('tab-register').classList.toggle('active', !isLogin);
        document.getElementById('cafe-login-form').style.display = isLogin ? 'block' : 'none';
        document.getElementById('cafe-register-form').style.display = isLogin ? 'none' : 'block';
        document.getElementById('auth-error-box').style.display = 'none';
    };

    window.handleCafeLogin = async function (e) {
        e.preventDefault();
        const id = document.getElementById('login-cafe-id').value.trim().toLowerCase();
        const pass = document.getElementById('login-cafe-pass').value.trim();
        const errBox = document.getElementById('auth-error-box');
        const card = document.getElementById('dp-auth-card');
        const submitBtn = document.getElementById('dp-login-submit-btn');
        const prevBtnHtml = submitBtn ? submitBtn.innerHTML : '';

        const triggerError = (msg) => {
            if (errBox) {
                errBox.textContent = msg;
                errBox.style.display = 'block';
            }
            if (card) {
                card.classList.remove('dp-shake');
                void card.offsetWidth;
                card.classList.add('dp-shake');
            }
            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.innerHTML = prevBtnHtml;
            }
        };

        if (errBox) errBox.style.display = 'none';
        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<span class="dp-btn-spinner"></span> Verifying...';
        }

        if (getDeletedIds().includes(id)) {
            triggerError('This Cafe ID has been deactivated.');
            return;
        }

        let accounts = getCafeAccounts();
        if ((!accounts[id] || accounts[id].password !== pass) && db) {
            try {
                const snap = await db.ref(`cafeAccounts/${id}`).once('value');
                if (snap.exists()) {
                    accounts[id] = snap.val();
                    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
                }
            } catch (err) {}
        }

        if ((!accounts[id] || accounts[id].password !== pass) && db) {
    try {
        const [accSnap, cafeSnap] = await Promise.all([
            db.ref(`cafeAccounts/${id}`).once('value'),
            db.ref(`cafes/${id}`).once('value')
        ]);
        if (accSnap.exists()) accounts[id] = accSnap.val();
        else if (cafeSnap.exists()) accounts[id] = cafeSnap.val();
        if (accounts[id]) localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
    } catch (err) {}
}

        if (!accounts[id] || accounts[id].password !== pass) {
            triggerError('Invalid Cafe ID or Password! Access Denied.');
            return;
        }

        activeCafeId = id;
        sessionStorage.setItem(SESSION_KEY, id);
        localStorage.removeItem(`dinepulse_cp_settings_${id}`);
        loadTenantState(id);

        // Play Welcome Unlock Transition before dissolving into POS Dashboard
        const form = document.getElementById('cafe-login-form');
        const forgot = document.getElementById('dp-forgot-box');
        const welcome = document.getElementById('dp-auth-welcome');
        const welcomeName = document.getElementById('dp-welcome-name');
        const overlay = document.getElementById('cafe-auth-overlay');

        if (welcomeName) welcomeName.textContent = accounts[id].cafeName || cpSettings.cafeName || id;
        if (form) form.style.display = 'none';
        if (forgot) forgot.style.display = 'none';
        if (welcome) welcome.classList.add('show');

        const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        const holdMs = reduceMotion ? 180 : 1120;
        const exitMs = reduceMotion ? 120 : 540;

        setTimeout(() => {
            document.body.classList.add('dp-dashboard-enter');
            overlay?.classList.add('is-unlocking');
            setTimeout(() => {
                overlay?.classList.add('hidden');
                overlay?.classList.remove('is-unlocking');
            }, exitMs);
            setTimeout(() => {
                document.body.classList.remove('dp-dashboard-enter');
            }, exitMs + 680);
        }, holdMs);
    };

    window.handleCafeRegister = function (e) {
        if (e && e.preventDefault) e.preventDefault();
        alert('Public registration bandh che. New Outlet ID mate Klyntra Technologies no contact karo.');
    };

    window.logoutCafeAccount = function () {
        sessionStorage.removeItem(SESSION_KEY);
        sessionStorage.removeItem('dp_klyntra_admin_session');
        activeCafeId = '';
        renderAuthOverlay();
    };

    // --- Global Click Listeners & Boot Sequence ---
    document.addEventListener('click', function (e) {
        const pill = getOwnerPillElement();
        if (pill && pill.contains(e.target)) {
            e.stopPropagation();
            toggleOwnerDropdown();
            return;
        }
        if (!e.target.closest('#owner-dropdown-menu')) {
            closeOwnerDropdown();
        }
    });

    function bootDinePlusSystem() {
        ensureExpensesTabAndView();
        injectDashboardActionButtons();

        // Sync accounts & deleted list from Firebase in background
        if (db) {
            db.ref('klyntra_deleted_tenants').once('value').then(snap => {
                if (snap.exists()) {
                    const cloudDel = Object.keys(snap.val() || {});
                    const allDel = Array.from(new Set([...getDeletedIds(), ...cloudDel]));
                    localStorage.setItem(DELETED_IDS_KEY, JSON.stringify(allDel));
                }
            }).catch(() => {});
        }

        // Mount Klyntra Master Control Crown Icon if ?admin=klyntra
        // Corner floating crown completely removed — clean triggers only (Admin session)
        document.getElementById('dp-klyntra-corner-btn')?.remove();
        if (new URLSearchParams(window.location.search).get('admin') === MASTER_ADMIN_KEY && !window._dpHqKeysBound) {
            window._dpHqKeysBound = true;
            window.openKlyntraHQ = () => openKlyntraSuperModal('active');

            // 1. Laptop shortcut: Ctrl + K (open/toggle) & Esc (close)
            document.addEventListener('keydown', (e) => {
                if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
                    e.preventDefault();
                    openKlyntraSuperModal('active');
                } else if (e.key === 'Escape') {
                    const m = document.getElementById('dp-klyntra-super-modal');
                    if (!m) return;
                    if (typeof closeKlyntraSuperModal === 'function') closeKlyntraSuperModal();
                    else m.remove();
                }
            });

            // 2. Phone & Desktop: 3 quick taps on DinePlus logo or login orange icon
            let logoTapCount = 0;
            let logoTapTimer = null;
            document.addEventListener('click', (e) => {
                if (!e.target.closest('.dp-brand-wrap, .auth-brand-icon, .logo')) return;
                logoTapCount++;
                clearTimeout(logoTapTimer);
                if (logoTapCount >= 3) {
                    logoTapCount = 0;
                    openKlyntraSuperModal('active');
                    return;
                }
                logoTapTimer = setTimeout(() => { logoTapCount = 0; }, 900);
            });
        }

        // Mode A: Customer scanned Table / Counter QR Code (No password required)x
        if (isQrCustomerMode) {
            activeCafeId = qrCafeParam || 'dinepluspos';
            loadTenantState(activeCafeId);

            document.querySelectorAll('.nav-btn').forEach(btn => {
                const txt = btn.textContent.trim();
                if (txt.includes('Owner Dashboard') || txt.includes('Inventory') || txt.includes('Expenses')) {
                    btn.style.setProperty('display', 'none', 'important');
                }
            });

            const pill = getOwnerPillElement();
            if (pill) pill.style.setProperty('display', 'none', 'important');

            document.querySelectorAll('button').forEach(btn => {
                if (btn.textContent.includes('Show Table QR') || btn.textContent.includes('Show Counter QR')) {
                    btn.style.setProperty('display', 'none', 'important');
                }
            });

            if (isStallMode()) {
                const selectEl = document.getElementById('table-select');
                if (selectEl) selectEl.value = 'Counter';
            } else if (qrTableParam) {
                const selectEl = document.getElementById('table-select');
                const triggerSpan = document.getElementById('selected-table-text');
                if (selectEl) selectEl.value = qrTableParam;
                if (triggerSpan) triggerSpan.innerHTML = `<i class="fa-solid fa-chair"></i> ${qrTableParam}`;
            }
            return;
        }

        // Mode B: Owner POS Portal (Requires Cafe Login)
        if (activeCafeId && getCafeAccounts()[activeCafeId]) {
            loadTenantState(activeCafeId);
        } else {
            renderAuthOverlay();
        }
    }

    // --- Micro Toasts, Menu Search, Now Serving Board, KOT Timer & Token Burst ---
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', '#0b1f1c');

    let dpToastTimer = null;
    window.showDpToast = function (msg, tone = '') {
        let el = document.getElementById('dp-quick-toast');
        if (!el) {
            el = document.createElement('div');
            el.id = 'dp-quick-toast';
            el.className = 'dp-quick-toast';
            document.body.appendChild(el);
        }
        el.textContent = msg;
        el.className = `dp-quick-toast show${tone ? ' ' + tone : ''}`;
        clearTimeout(dpToastTimer);
        dpToastTimer = setTimeout(() => { el.classList.remove('show'); }, 2200);
    };

    function pulseCartFeedback(msg) {
        const bar = document.getElementById('floating-cart-bar');
        if (bar) {
            bar.classList.remove('dp-cart-bump');
            void bar.offsetWidth;
            bar.classList.add('dp-cart-bump');
        }
        if (navigator.vibrate) navigator.vibrate(20);
        if (msg) window.showDpToast(msg);
    }

    const _baseAddToCart = window.addToCart;
    if (typeof _baseAddToCart === 'function') {
        window.addToCart = function (id) {
            _baseAddToCart(id);
            const item = menuItems.find(m => m.id == id);
            pulseCartFeedback(item ? `Added: ${item.name}` : 'Added to cart');
        };
    }

    const _baseUpdateQty = window.updateQty;
    if (typeof _baseUpdateQty === 'function') {
        window.updateQty = function (id, change) {
            _baseUpdateQty(id, change);
            if (change > 0) pulseCartFeedback('');
        };
    }

    // CSS Sparkle Burst whenever Order Success / Token Card pops up
    const successBox = document.getElementById('order-success-box');
    if (successBox && 'MutationObserver' in window) {
        const fireBurst = () => {
            const old = successBox.querySelector('.dp-burst-layer');
            if (old) old.remove();
            const layer = document.createElement('div');
            layer.className = 'dp-burst-layer';
            const colors = ['#10b981', '#f59e0b', '#f26419', '#34d399', '#fbbf24'];
            for (let i = 0; i < 16; i++) {
                const dot = document.createElement('span');
                dot.className = 'dp-burst-dot';
                const ang = (Math.PI * 2 * i) / 16 + (Math.random() - 0.5) * 0.25;
                const dist = 70 + Math.random() * 85;
                dot.style.setProperty('--tx', `${Math.round(Math.cos(ang) * dist)}px`);
                dot.style.setProperty('--ty', `${Math.round(Math.sin(ang) * dist)}px`);
                dot.style.background = colors[i % colors.length];
                dot.style.animationDelay = `${Math.random() * 0.08}s`;
                layer.appendChild(dot);
            }
            successBox.appendChild(layer);
            setTimeout(() => layer.remove(), 1100);
        };

        let wasShown = false;
        const obs = new MutationObserver(() => {
            const isShown = successBox.style.display === 'flex';
            if (isShown && !wasShown) fireBurst();
            wasShown = isShown;
        });
        obs.observe(successBox, { attributes: true, attributeFilter: ['style'] });
    }

    // Customer Menu Search Bar
    let menuSearchQuery = '';
    function ensureMenuSearchBar() {
        const catTabs = document.querySelector('#customer-view .category-tabs');
        if (!catTabs || document.getElementById('dp-menu-search-wrap')) return;
        const wrap = document.createElement('div');
        wrap.id = 'dp-menu-search-wrap';
        wrap.className = 'dp-menu-search-wrap';
        wrap.innerHTML = `
            <i class="fa-solid fa-magnifying-glass dp-search-ico"></i>
            <input type="text" id="dp-menu-search-input" class="dp-menu-search-input" placeholder="Search dishes, coffee, fries..." autocomplete="off">
            <button type="button" id="dp-search-clear" class="dp-search-clear" aria-label="Clear search">✕</button>
        `;
        catTabs.insertAdjacentElement('afterend', wrap);

        const inp = wrap.querySelector('#dp-menu-search-input');
        const clr = wrap.querySelector('#dp-search-clear');
        inp.addEventListener('input', () => {
            menuSearchQuery = inp.value.trim().toLowerCase();
            clr.classList.toggle('visible', menuSearchQuery.length > 0);
            applyMenuSearchFilter();
        });
        clr.addEventListener('click', () => {
            inp.value = '';
            menuSearchQuery = '';
            clr.classList.remove('visible');
            applyMenuSearchFilter();
            inp.focus();
        });
    }

    function applyMenuSearchFilter() {
        const grid = document.getElementById('menu-grid');
        if (!grid) return;
        const oldEmpty = grid.querySelector('.dp-search-empty');
        if (oldEmpty) oldEmpty.remove();

        const cards = grid.querySelectorAll('.menu-card');
        let visibleCount = 0;
        cards.forEach(card => {
            if (!menuSearchQuery) {
                card.classList.remove('dp-menu-card-hidden');
                visibleCount++;
                return;
            }
            const title = (card.querySelector('.item-title')?.textContent || '').toLowerCase();
            const desc = (card.querySelector('.item-desc')?.textContent || '').toLowerCase();
            const match = title.includes(menuSearchQuery) || desc.includes(menuSearchQuery);
            card.classList.toggle('dp-menu-card-hidden', !match);
            if (match) visibleCount++;
        });

        if (menuSearchQuery && visibleCount === 0) {
            const emptyDiv = document.createElement('div');
            emptyDiv.className = 'dp-search-empty';
            emptyDiv.textContent = `No dishes matching "${menuSearchQuery}". Try another search or tap All.`;
            grid.appendChild(emptyDiv);
        }
    }

    const _baseRenderMenu = window.renderMenu;
    if (typeof _baseRenderMenu === 'function') {
        window.renderMenu = function (cat) {
            ensureMenuSearchBar();
            _baseRenderMenu(cat);
            applyMenuSearchFilter();
        };
    }

    // Stall "Now Ready at Counter" Board + Haptic Alert
    const notifiedReadyKeys = new Set();
    let trackerInitialized = false;

    const _baseTracker = window.renderCustomerLiveTracker;
    if (typeof _baseTracker === 'function') {
        window.renderCustomerLiveTracker = function () {
            _baseTracker();
            const menuGrid = document.getElementById('menu-grid');
            if (!menuGrid) return;

            const esc = window.escHtml || (s => String(s || ''));
            const readyStallOrders = orders
                .filter(o => (o.status || '').toLowerCase() === 'ready' && (o.orderType === 'stall' || o.table === 'Counter'))
                .slice(0, 8);

            let board = document.getElementById('dp-now-serving-board');
            if (!readyStallOrders.length || !isStallMode()) {
                if (board) board.remove();
            } else {
                if (!board) {
                    board = document.createElement('div');
                    board.id = 'dp-now-serving-board';
                    board.className = 'dp-now-serving';
                    const anchor = document.getElementById('cust-live-tracker-wrap') || menuGrid;
                    anchor.parentElement.insertBefore(board, anchor);
                }
                board.innerHTML = `
                    <div class="dp-ns-head">
                        <span class="dp-ns-dot"></span>
                        <span>Now Ready at Counter</span>
                    </div>
                    <div class="dp-ns-chips">
                        ${readyStallOrders.map(o => {
                            const tok = o.tokenLabel || `#${String(o.id).padStart(2, '0')}`;
                            const namePart = o.customerName ? ` · ${esc(o.customerName)}` : '';
                            return `<span class="dp-ns-chip">🎫 ${tok}${namePart}</span>`;
                        }).join('')}
                    </div>
                `;
            }

            const cid = getActiveId();
            let myList = [];
            try { myList = JSON.parse(localStorage.getItem(`dinepulse_cust_my_orders_${cid}`) || '[]'); } catch (e) {}

            orders.forEach(o => {
                if ((o.status || '').toLowerCase() !== 'ready') return;
                const isMine = myList.some(entry => {
                    if (typeof entry === 'string') return entry === String(o.id);
                    if (!entry || typeof entry !== 'object') return false;
                    if (entry.key && o._fbKey) return entry.key === o._fbKey;
                    return entry.id === String(o.id) && (!entry.date || !o.date || entry.date === o.date);
                });
                const uniqueKey = o._fbKey || `${o.date || ''}_${o.id}`;
                if (isMine && !notifiedReadyKeys.has(uniqueKey)) {
                    notifiedReadyKeys.add(uniqueKey);
                    if (trackerInitialized) {
                        const tok = o.tokenLabel || `#${String(o.id).padStart(2, '0')}`;
                        if (navigator.vibrate) navigator.vibrate([120, 60, 120]);
                        window.showDpToast(`🔔 Token ${tok} READY! Counter par thi lai lo.`, 'ready');
                    }
                }
            });
            trackerInitialized = true;
        };
    }

    // Live KOT Wait-Time Badges
    function refreshKotWaitBadges() {
        const grid = document.getElementById('owner-orders-grid');
        if (!grid) return;
        const cards = grid.querySelectorAll('.order-card');
        if (!cards.length) return;

        const filteredOrders = currentOrderFilter === 'All'
            ? orders
            : orders.filter(o => (o.status || '').toLowerCase() === currentOrderFilter.toLowerCase());

        cards.forEach((card, idx) => {
            const ord = filteredOrders[idx];
            if (!ord || (ord.status || '').toLowerCase() === 'completed' || !ord.createdAt) return;
            const meta = card.querySelector('.order-meta');
            if (!meta) return;

            const mins = Math.max(0, Math.floor((Date.now() - Number(ord.createdAt)) / 60000));
            const cls = mins >= 10 ? 'wait-late' : mins >= 5 ? 'wait-warn' : 'wait-ok';
            const label = mins < 1 ? 'Just now' : `${mins}m wait`;

            let pill = meta.querySelector('.kot-wait-pill');
            if (!pill) {
                pill = document.createElement('span');
                meta.appendChild(pill);
            }
            pill.className = `kot-wait-pill ${cls}`;
            pill.textContent = `⏱ ${label}`;
        });
    }

    const _baseRenderOwner = window.renderOwnerDashboard;
    if (typeof _baseRenderOwner === 'function') {
        window.renderOwnerDashboard = function (filterStatus) {
            _baseRenderOwner(filterStatus);
            refreshKotWaitBadges();
        };
    }
    setInterval(refreshKotWaitBadges, 30000);

    const _floatBar = document.getElementById('floating-cart-bar');
    if (_floatBar && _floatBar.parentElement !== document.body) {
        document.body.appendChild(_floatBar);
    }

    async function loadSavedLogo() {
    const cid = getActiveId();
    let savedLogo = localStorage.getItem(`dinepulse_logo_${cid}`);

    if (!savedLogo && db) {
        const snap = await db.ref(`tenants/${cid}/cpSettings/cafeLogo`).once('value');
        savedLogo = snap.val();
        if (savedLogo) localStorage.setItem(`dinepulse_logo_${cid}`, savedLogo);
    }

    if (savedLogo) {
        cpSettings.cafeLogo = savedLogo;
        applyOutletBrandingAndMode();
        renderOwnerDropdown();
    }
    }

    if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        bootDinePlusSystem();
        loadSavedLogo();
        });
    }
    else {
    bootDinePlusSystem();
    loadSavedLogo();
    }

})();