/**
 * ROYAL SIPS ENGINE v2.2 - FINAL PRODUCTION BUILD
 * Features: Itemized WhatsApp Invoice, Delivery Calculation, & Persistent Cart
 */

const RoyalSips = {
    // 1. DATABASE (The Source of Truth)
    inventory: {
        "Defense Shot": { price: 800, stock: 15 },
        "Classic Zobo": { price: 1000, stock: 20 },
        "Ginger Blast": { price: 1500, stock: 12 }
    },

    deliveryFees: {
        "Ajah / Sangotedo": 1500,
        "Lekki / VI / Ikoyi": 2500,
        "Mainland": 4000
    },

    cart: JSON.parse(localStorage.getItem('royal_cart')) || {},

    // 2. INITIALIZATION
    init() {
        console.log("Royal Engine: Production Mode Active");
        try {
            this.loadUser();
            this.renderProducts();
            this.updateUI();
            this.checkBatchStatus();
        } catch (error) {
            console.error("System initialization failed:", error);
        }
    },

    // 3. CART LOGIC
    changeQty(name, delta) {
        const item = this.inventory[name];
        const current = this.cart[name] || 0;
        
        if (delta > 0 && current >= item.stock) {
            return alert("Your Majesty, we only have " + item.stock + " bottles of " + name + " left in this batch.");
        }
        
        this.cart[name] = Math.max(0, current + delta);
        localStorage.setItem('royal_cart', JSON.stringify(this.cart));
        this.renderProducts();
        this.updateUI();
    },

    // 4. UI RENDERING
    renderProducts() {
        const grid = document.getElementById('product-grid');
        if (!grid) return;

        grid.innerHTML = Object.entries(this.inventory).map(([name, data]) => {
            const qty = this.cart[name] || 0;
            const isOut = data.stock <= 0;
            return `
                <div class="bg-white p-6 rounded-[2.5rem] flex justify-between items-center border border-gray-100 shadow-sm transition-all hover:border-yellow-600/30">
                    <div>
                        <h4 class="font-black text-lg uppercase tracking-tight">${name}</h4>
                        <p class="font-black text-yellow-700 italic">₦${data.price.toLocaleString()}</p>
                    </div>
                    <div class="flex items-center gap-4 bg-gray-50 p-2 rounded-2xl">
                        <button onclick="RoyalSips.changeQty('${name}', -1)" class="w-10 h-10 rounded-xl bg-white shadow-sm font-black hover:bg-gray-100 transition-colors">-</button>
                        <span class="font-black text-sm w-4 text-center">${qty}</span>
                        <button onclick="RoyalSips.changeQty('${name}', 1)" class="w-10 h-10 rounded-xl bg-black text-white shadow-lg font-black active:scale-90 transition-transform" ${isOut ? 'disabled' : ''}>+</button>
                    </div>
                </div>
            `;
        }).join('');
    },

    updateUI() {
        const cartEl = document.getElementById('cart-items');
        const totalEl = document.getElementById('grand-total');
        const zoneEl = document.getElementById('cust-zone');
        if (!cartEl || !totalEl) return;

        let subtotal = 0;
        const activeItems = Object.entries(this.cart).filter(([_, q]) => q > 0);
        
        // Update Cart Sidebar
        cartEl.innerHTML = activeItems.length 
            ? activeItems.map(([name, qty]) => {
                const itemTotal = qty * this.inventory[name].price;
                subtotal += itemTotal;
                return `
                <div class="flex justify-between font-bold text-sm uppercase group">
                    <span>${name} <span class="text-gray-400 font-normal">x${qty}</span></span>
                    <span>₦${itemTotal.toLocaleString()}</span>
                </div>`;
            }).join('') 
            : `<p class="text-gray-300 font-bold uppercase text-[10px] tracking-widest text-center py-4">Your selection is empty...</p>`;

        // Update Grand Total
        const fee = (zoneEl && this.deliveryFees[zoneEl.value]) || 0;
        const grandTotal = subtotal + fee;
        totalEl.innerText = `₦${grandTotal.toLocaleString()}`;
    },

    // 5. THE UPDATED DISPATCH LOGIC
    dispatch() {
        const name = document.getElementById('cust-name').value.trim();
        const zone = document.getElementById('cust-zone').value;
        const addr = document.getElementById('cust-addr').value.trim();
        
        let itemDetails = "";
        let subtotal = 0;
        const activeItems = Object.entries(this.cart).filter(([_, q]) => q > 0);

        if (!name || !zone || !addr || activeItems.length === 0) {
            return alert("Your Majesty, please complete your selection and provide full delivery details.");
        }

        // Loop through cart for the invoice
        activeItems.forEach(([itemName, qty]) => {
            const price = this.inventory[itemName].price;
            const lineTotal = price * qty;
            subtotal += lineTotal;
            itemDetails += `• ${itemName} (x${qty}) — ₦${lineTotal.toLocaleString()}\n`;
        });

        const deliveryFee = this.deliveryFees[zone] || 0;
        const totalAmount = subtotal + deliveryFee;

        // Save User info for future visits
        localStorage.setItem('royal_user', JSON.stringify({ name, zone, addr }));

        // Format the Royal Invoice
        const orderTxt = 
`👑 *ROYAL SIPS INVOICE* 👑

*CUSTOMER DETAILS*
👤 Name: ${name}
📍 Area: ${zone}
🏠 Address: ${addr}

*ITEMS ORDERED*
${itemDetails}
--------------------------
*SUBTOTAL:* ₦${subtotal.toLocaleString()}
*DELIVERY FEE:* ₦${deliveryFee.toLocaleString()}
*TOTAL AMOUNT: ₦${totalAmount.toLocaleString()}*

_Please confirm this order to proceed with dispatch._`;

        // Redirect to WhatsApp
        const waUrl = `https://wa.me/2347068574650?text=${encodeURIComponent(orderTxt)}`;
        window.open(waUrl, '_blank');
        
        // Optional: Reset for next order
        this.cart = {};
        localStorage.removeItem('royal_cart');
        this.renderProducts();
        this.updateUI();
    },

    // 6. UTILITIES
    loadUser() {
        const saved = JSON.parse(localStorage.getItem('royal_user'));
        const nameInput = document.getElementById('cust-name');
        if (saved && nameInput) {
            nameInput.value = saved.name || "";
            document.getElementById('cust-zone').value = saved.zone || "";
            document.getElementById('cust-addr').value = saved.addr || "";
        }
    },

    checkBatchStatus() {
        const indicator = document.getElementById('batch-indicator');
        if (!indicator) return;
        const totalStock = Object.values(this.inventory).reduce((acc, curr) => acc + curr.stock, 0);
        
        indicator.innerText = totalStock > 0 ? "Fresh Batch Available" : "Sold Out - Brewing Now";
        indicator.className = "text-[10px] font-black uppercase tracking-widest py-2 px-4 border rounded-full " + 
                              (totalStock > 0 ? 'text-green-400 border-green-400/20' : 'text-red-400 border-red-400/20');
    }
};

// Start the engine
document.addEventListener('DOMContentLoaded', () => RoyalSips.init());