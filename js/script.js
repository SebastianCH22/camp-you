// ==================== VARIABLES GLOBALES ====================
let cart = [];
let selectedStand = null;
let selectedSizes = {};   // ahora también guarda {player, number}

// Credenciales del login
const VALID_USERNAME = 'alumno';
const VALID_PASSWORD = '2025';

// ==================== LOGIN ====================
if (document.getElementById('loginForm')) {
    document.getElementById('loginForm').addEventListener('submit', function (e) {
        e.preventDefault();
        const u = document.getElementById('username').value,
              p = document.getElementById('password').value,
              err = document.getElementById('errorMessage');

        if (u === VALID_USERNAME && p === VALID_PASSWORD) {
            window.location.href = 'main.html';
        } else {
            err.style.display = 'block';
            document.getElementById('password').value = '';
            setTimeout(() => err.style.display = 'none', 3000);
        }
    });
}

// ==================== NAVEGACIÓN ====================
if (document.querySelector('.main-content')) {

    /* ---------- 1.  LLENAR JUGADORES EN LOS SELECT  ---------- */
    const players = [
        {name:'Sin personalizar',  dorsal:''},
        {name:'Joan Garcia',        dorsal:'1'},
        {name:'Araujo',            dorsal:'4'},
        {name:'Cubarsí',             dorsal:'5'},
        {name:'A. Balde',       dorsal:'3'},
        {name:'Gavi',              dorsal:'6'},
        {name:'Ferran Torres',     dorsal:'7'},
        {name:'Pedri',             dorsal:'8'},
        {name:'Lewandowski',       dorsal:'9'},
        {name:'L. Yamal',         dorsal:'10'},
        {name:'Raphinha',          dorsal:'11'},
        {name:'Gerar Martin',           dorsal:'18'},
        {name:'Christensen',       dorsal:'15'},
        {name:'F. de Jong',        dorsal:'21'},
        {name:'Fermín',     dorsal:'16'},
        {name:'Rashford',       dorsal:'14'},
        {name:'Eric. G',       dorsal:'24'},
        {name:'Olmo',        dorsal:'20'},
        {name:'Koundé',            dorsal:'23'}
    ];

    // Llenar los select que ya existen en el HTML
    document.querySelectorAll('.player-list').forEach(select => {
        select.innerHTML = players.map(p => 
            `<option value="${p.name}" data-dorsal="${p.dorsal}">${p.name}${p.dorsal?' #'+p.dorsal:''}</option>`
        ).join('');
    });

    /* ---------- 2.  CONTROLAR CAMBIOS  ---------- */
    document.addEventListener('change', e => {
        if (e.target.classList.contains('player-list')) {
            const type = e.target.dataset.type;
            const selectedOption = e.target.selectedOptions[0];
            const playerName = selectedOption.value;
            const dorsal = selectedOption.dataset.dorsal;

            if (!selectedSizes[type]) selectedSizes[type] = {};
            selectedSizes[type].player = playerName;
            selectedSizes[type].number = dorsal;
        }
    });

    /* ---------- 3.  NAVEGACIÓN NORMAL  ---------- */
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const section = btn.dataset.section;
            document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
            document.getElementById(section).classList.add('active');
        });
    });

    /* ---------- 4.  CERRAR SESIÓN  ---------- */
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            if (confirm('¿Estás seguro que deseas cerrar sesión?')) {
                cart = []; updateCart();
                window.location.href = 'index.html';
            }
        });
    }

    /* ---------- 5.  ENTRADAS  ---------- */
    document.querySelectorAll('.stand-zone').forEach(stand => {
        stand.addEventListener('click', function () {
            document.querySelectorAll('.stand-zone').forEach(s => s.classList.remove('selected'));
            this.classList.add('selected');
            selectedStand = { name: this.dataset.stand, price: parseInt(this.dataset.price) };
            document.getElementById('ticket-info').style.display = 'block';
            document.getElementById('selected-stand').textContent =
                this.dataset.stand.charAt(0).toUpperCase() + this.dataset.stand.slice(1);
            document.getElementById('selected-price').textContent = this.dataset.price;
        });
    });

    const addTicketBtn = document.getElementById('addTicketBtn');
    if (addTicketBtn) {
        addTicketBtn.addEventListener('click', () => {
            if (!selectedStand) return;
            const qty = parseInt(document.getElementById('ticket-quantity').value);
            cart.push({ type: 'ticket',
                        name: `Entrada - Tribuna ${selectedStand.name.charAt(0).toUpperCase()+selectedStand.name.slice(1)}`,
                        price: selectedStand.price, quantity: qty, total: selectedStand.price * qty });
            updateCart();
            alert('¡Entrada añadida al carrito! ¡Visca el Barça!');
        });
    }

    /* ---------- 6.  TALLAS  ---------- */
    document.querySelectorAll('.size-selector').forEach(selector => {
        const shirtType = selector.dataset.shirt;
        const buttons   = selector.querySelectorAll('.size-btn');
        buttons.forEach(btn =>
            btn.addEventListener('click', function () {
                buttons.forEach(b => b.classList.remove('selected'));
                this.classList.add('selected');
                if (!selectedSizes[shirtType]) selectedSizes[shirtType] = {};
                selectedSizes[shirtType].size = this.textContent;
            })
        );
    });

    /* ---------- 7.  AÑADIR CAMISETA  ---------- */
    document.querySelectorAll('.add-shirt-btn').forEach(btn => {
        btn.addEventListener('click', function () {
            const name = this.dataset.name;
            const price = parseFloat(this.dataset.price);
            const type = this.dataset.type;

            const size   = selectedSizes[type]?.size;
            
            // Obtener jugador y dorsal del select
            const card = this.closest('.shirt-card');
            const playerSelect = card.querySelector('.player-list');
            const selectedOption = playerSelect.selectedOptions[0];
            const player = selectedOption.value;
            const number = selectedOption.dataset.dorsal;
            
            // Obtener la cantidad del input correcto
            const qtyInput = card.querySelector('.qty-input');
            const quantity = qtyInput ? parseInt(qtyInput.value) || 1 : 1;

            if (!size)   { alert('Por favor selecciona una talla para tu camiseta culé'); return; }

            // Crear el texto extra solo si no es "Sin personalizar"
            const extra  = (player !== 'Sin personalizar' && number) ? ` (${player} #${number})` : '';
            const item   = { type: 'shirt',
                             name: `Camiseta ${name} - Talla ${size}${extra}`,
                             price, quantity: quantity, total: price * quantity };
            cart.push(item);
            updateCart();
            alert('¡Camiseta añadida al carrito! ¡Visca Barça!');
        });
    });

    /* ---------- 8.  CARRITO  ---------- */
    window.removeFromCart = idx => { cart.splice(idx,1); updateCart(); };

    function updateCart() {
        const cartItems  = document.getElementById('cart-items');
        const cartCount  = document.getElementById('cart-count');
        const cartTotal  = document.getElementById('cart-total');

        if (!cartItems || !cartCount || !cartTotal) return;

        if (cart.length === 0) {
            cartItems.innerHTML = '<p style="text-align:center;color:rgba(255,255,255,.7)">Tu carrito está vacío</p>';
            cartCount.textContent = '0';
            cartTotal.textContent = '0.00';
            return;
        }
        let html = '', total = 0;
        cart.forEach((it, i) => {
            html += `
                <div class="cart-item">
                    <strong>${it.name}</strong><br>
                    Cantidad: ${it.quantity} × Q${it.price.toFixed(2)} = Q${it.total.toFixed(2)}
                    <button onclick="removeFromCart(${i})" style="float:right;background:#a50044;color:white;border:none;padding:5px 10px;border-radius:3px;cursor:pointer;">
                        Eliminar
                    </button>
                </div>`;
            total += it.total;
        });
        cartItems.innerHTML = html;
        cartCount.textContent = cart.length;
        cartTotal.textContent = total.toFixed(2);
    }

    /* ---------- 9.  CHECKOUT CON FORMULARIO DE REGISTRO  ---------- */
    const checkoutBtn = document.getElementById('checkoutBtn');
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', () => {
            if (cart.length === 0) { 
                alert('Tu carrito está vacío'); 
                return; 
            }
            
            // Mostrar modal de registro
            showCheckoutModal();
        });
    }

    // Función para mostrar el modal de registro
    function showCheckoutModal() {
        const total = cart.reduce((s,it)=>s+it.total,0);
        
        // Crear el modal
        const modal = document.createElement('div');
        modal.id = 'checkoutModal';
        modal.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.8);
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 1000;
            animation: fadeIn 0.3s;
        `;

        modal.innerHTML = `
            <div style="
                background: white;
                border-radius: 20px;
                padding: 40px;
                max-width: 500px;
                width: 90%;
                box-shadow: 0 10px 40px rgba(0,0,0,0.5);
                animation: slideIn 0.4s;
            ">
                <h2 style="color: #004d98; text-align: center; margin-bottom: 20px; font-size: 28px;">
                    🏆 Finalizar Compra
                </h2>
                <p style="text-align: center; color: #666; margin-bottom: 25px; font-size: 18px;">
                    Total a pagar: <strong style="color: #a50044; font-size: 24px;">Q${total.toFixed(2)}</strong>
                </p>
                
                <form id="checkoutForm">
                    <div style="margin-bottom: 20px;">
                        <label style="display: block; color: #004d98; font-weight: bold; margin-bottom: 8px;">
                            Nombre Completo *
                        </label>
                        <input 
                            type="text" 
                            id="customerName" 
                            required
                            style="width: 100%; padding: 12px; border: 2px solid #004d98; border-radius: 8px; font-size: 16px;"
                            placeholder="Ej: Lionel Messi"
                        >
                    </div>

                    <div style="margin-bottom: 20px;">
                        <label style="display: block; color: #004d98; font-weight: bold; margin-bottom: 8px;">
                            Correo Electrónico *
                        </label>
                        <input 
                            type="email" 
                            id="customerEmail" 
                            required
                            style="width: 100%; padding: 12px; border: 2px solid #004d98; border-radius: 8px; font-size: 16px;"
                            placeholder="correo@ejemplo.com"
                        >
                    </div>

                    <div style="margin-bottom: 20px;">
                        <label style="display: block; color: #004d98; font-weight: bold; margin-bottom: 8px;">
                            Teléfono *
                        </label>
                        <input 
                            type="tel" 
                            id="customerPhone" 
                            required
                            style="width: 100%; padding: 12px; border: 2px solid #004d98; border-radius: 8px; font-size: 16px;"
                            placeholder="+502 1234-5678"
                        >
                    </div>

                    <div style="margin-bottom: 25px;">
                        <label style="display: block; color: #004d98; font-weight: bold; margin-bottom: 8px;">
                            País *
                        </label>
                        <input 
                            type="text" 
                            id="customerCountry" 
                            required
                            style="width: 100%; padding: 12px; border: 2px solid #004d98; border-radius: 8px; font-size: 16px;"
                            placeholder="Ej: Guatemala"
                        >
                    </div>

                    <div style="display: flex; gap: 10px;">
                        <button 
                            type="submit"
                            style="
                                flex: 1;
                                background: linear-gradient(135deg, #004d98, #a50044);
                                color: white;
                                border: none;
                                padding: 15px;
                                font-size: 16px;
                                font-weight: bold;
                                border-radius: 8px;
                                cursor: pointer;
                                transition: all 0.3s;
                            "
                            onmouseover="this.style.transform='translateY(-2px)'"
                            onmouseout="this.style.transform='translateY(0)'"
                        >
                            Confirmar Compra
                        </button>
                        <button 
                            type="button"
                            id="cancelCheckout"
                            style="
                                background: #ccc;
                                color: #333;
                                border: none;
                                padding: 15px 25px;
                                font-size: 16px;
                                font-weight: bold;
                                border-radius: 8px;
                                cursor: pointer;
                                transition: all 0.3s;
                            "
                            onmouseover="this.style.background='#999'"
                            onmouseout="this.style.background='#ccc'"
                        >
                            Cancelar
                        </button>
                    </div>
                </form>
            </div>
        `;

        document.body.appendChild(modal);

        // Manejar el envío del formulario
        document.getElementById('checkoutForm').addEventListener('submit', function(e) {
            e.preventDefault();
            
            const customerData = {
                name: document.getElementById('customerName').value,
                email: document.getElementById('customerEmail').value,
                phone: document.getElementById('customerPhone').value,
                country: document.getElementById('customerCountry').value
            };

            // Mostrar confirmación
            alert(`🏆 ¡Compra confirmada!\n\n` +
                  `Nombre: ${customerData.name}\n` +
                  `Email: ${customerData.email}\n` +
                  `Teléfono: ${customerData.phone}\n` +
                  `País: ${customerData.country}\n\n` +
                  `Total: Q${total.toFixed(2)}\n\n` +
                  `¡Visca el Barça! ⚽`);

            // Cerrar modal y limpiar carrito
            document.body.removeChild(modal);
            cart = [];
            updateCart();
        });

        // Manejar cancelación
        document.getElementById('cancelCheckout').addEventListener('click', () => {
            document.body.removeChild(modal);
        });

        // Cerrar modal al hacer clic fuera
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                document.body.removeChild(modal);
            }
        });
    }

    updateCart();
}