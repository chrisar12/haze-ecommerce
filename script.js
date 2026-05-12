document.addEventListener('DOMContentLoaded', () => {
    /* ==========================================================================
       Estado del Carrito
       ========================================================================== */
    let cart = [];

    // Elementos del DOM
    const body = document.body;
    const globalOverlay = document.getElementById('global-overlay');

    // Navbar y Scroll
    const navbar = document.getElementById('navbar');

    // Menú Móvil
    const btnMenu = document.getElementById('btn-menu');
    const navLinks = document.getElementById('nav-links');

    // Carrito
    const btnCart = document.getElementById('btn-cart');
    const closeCart = document.getElementById('close-cart');
    const cartSidebar = document.getElementById('cart-sidebar');
    const cartItemsContainer = document.getElementById('cart-items');
    const cartCountElement = document.querySelector('.cart-count');
    const cartTotalPrice = document.getElementById('cart-total-price');

    // Modal Producto
    const productModal = document.getElementById('product-modal');
    const closeProductModal = document.getElementById('close-product-modal');
    const productCards = document.querySelectorAll('.product-card');
    const btnAddModal = document.querySelector('.btn-add-modal');

    // Modal Registro
    const registerModal = document.getElementById('register-modal');
    const btnRegister = document.getElementById('btn-register');
    const closeRegisterModal = document.getElementById('close-register-modal');
    const googleSheetForm = document.getElementById('google-sheet-form');

    // Variable para el producto seleccionado en el modal
    let currentProduct = null;

    /* ==========================================================================
       1. Navbar y Menú Móvil
       ========================================================================== */
    window.addEventListener('scroll', () => {
        // No aplicar efecto scrolled si tiene la clase solid (para paginas internas)
        if (navbar.classList.contains('solid')) return;

        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    btnMenu.addEventListener('click', () => {
        navLinks.classList.toggle('active');
        btnMenu.classList.toggle('active');
        // Prevenir scroll en body si el menú está abierto
        if (navLinks.classList.contains('active')) {
            body.style.overflow = 'hidden';
            if (!navbar.classList.contains('solid')) navbar.classList.add('scrolled');
        } else {
            body.style.overflow = '';
            if (!navbar.classList.contains('solid') && window.scrollY <= 50) navbar.classList.remove('scrolled');
        }
    });

    /* ==========================================================================
       2. Lógica del Carrito (Sidebar)
       ========================================================================== */
    // Abrir Carrito
    btnCart.addEventListener('click', (e) => {
        e.preventDefault();
        cartSidebar.classList.add('active');
        globalOverlay.classList.add('active');
        body.classList.add('modal-open');
    });

    // Cerrar Carrito
    const closeCartSidebar = () => {
        cartSidebar.classList.remove('active');
        globalOverlay.classList.remove('active');
        body.classList.remove('modal-open');
    };

    closeCart.addEventListener('click', closeCartSidebar);
    globalOverlay.addEventListener('click', closeCartSidebar);

    // Actualizar UI del Carrito
    function updateCartUI() {
        // Actualizar contador
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        cartCountElement.textContent = totalItems;

        // Efecto pop en el contador
        cartCountElement.style.transform = 'scale(1.5)';
        setTimeout(() => cartCountElement.style.transform = 'scale(1)', 300);

        // Renderizar items
        if (cart.length === 0) {
            cartItemsContainer.innerHTML = '<p class="empty-cart-msg">Tu carrito está vacío.</p>';
            cartTotalPrice.textContent = '$0.00';
            return;
        }

        cartItemsContainer.innerHTML = '';
        let total = 0;

        cart.forEach((item, index) => {
            const itemTotal = item.price * item.quantity;
            total += itemTotal;

            const cartItemHTML = `
                <div class="cart-item">
                    <img src="${item.img}" alt="${item.title}" class="cart-item-img">
                    <div class="cart-item-info">
                        <h4 class="cart-item-title">${item.title}</h4>
                        <p class="cart-item-price">$${item.price.toFixed(2)}</p>
                        <div class="cart-item-actions">
                            <button class="qty-btn minus" data-index="${index}">-</button>
                            <span>${item.quantity}</span>
                            <button class="qty-btn plus" data-index="${index}">+</button>
                            <button class="remove-item" data-index="${index}">Eliminar</button>
                        </div>
                    </div>
                </div>
            `;
            cartItemsContainer.insertAdjacentHTML('beforeend', cartItemHTML);
        });

        cartTotalPrice.textContent = `$${total.toFixed(2)}`;

        // Asignar eventos a los nuevos botones del carrito
        document.querySelectorAll('.qty-btn.plus').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const idx = e.target.getAttribute('data-index');
                cart[idx].quantity++;
                updateCartUI();
            });
        });

        document.querySelectorAll('.qty-btn.minus').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const idx = e.target.getAttribute('data-index');
                if (cart[idx].quantity > 1) {
                    cart[idx].quantity--;
                } else {
                    cart.splice(idx, 1);
                }
                updateCartUI();
            });
        });

        document.querySelectorAll('.remove-item').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const idx = e.target.getAttribute('data-index');
                cart.splice(idx, 1);
                updateCartUI();
            });
        });
    }

    // Añadir al carrito desde la tarjeta de producto (botón directo)
    document.querySelectorAll('.btn-add-cart').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation(); // Evitar que se abra el modal del producto

            const card = e.target.closest('.product-card');
            const id = card.getAttribute('data-id');
            const title = card.getAttribute('data-title');
            const price = parseFloat(card.getAttribute('data-price'));
            const img = card.getAttribute('data-img');

            addToCart({ id, title, price, img });

            // Feedback visual en el botón
            const originalText = btn.textContent;
            btn.textContent = '¡Añadido!';
            btn.style.backgroundColor = 'var(--color-accent)';
            btn.style.color = 'white';

            setTimeout(() => {
                btn.textContent = originalText;
                btn.style.backgroundColor = '';
                btn.style.color = '';
            }, 1500);
        });
    });

    function addToCart(product) {
        const existingItem = cart.find(item => item.id === product.id);
        if (existingItem) {
            existingItem.quantity++;
        } else {
            cart.push({ ...product, quantity: 1 });
        }
        updateCartUI();

        // Abrir el sidebar del carrito automáticamente
        cartSidebar.classList.add('active');
        globalOverlay.classList.add('active');
        body.classList.add('modal-open');
    }

    /* ==========================================================================
       3. Modal de Producto (Detalles)
       ========================================================================== */
    const openProductModal = (product) => {
        currentProduct = product;
        document.getElementById('modal-img').src = product.img;
        document.getElementById('modal-title').textContent = product.title;
        document.getElementById('modal-price').textContent = `$${product.price.toFixed(2)}`;

        productModal.classList.add('active');
        body.classList.add('modal-open');
    };

    const closeModal = () => {
        productModal.classList.remove('active');
        registerModal.classList.remove('active');
        if (!cartSidebar.classList.contains('active')) {
            body.classList.remove('modal-open');
        }
    };

    productCards.forEach(card => {
        card.addEventListener('click', () => {
            const id = card.getAttribute('data-id');
            const title = card.getAttribute('data-title');
            const price = parseFloat(card.getAttribute('data-price'));
            const img = card.getAttribute('data-img');

            openProductModal({ id, title, price, img });
        });
    });

    closeProductModal.addEventListener('click', closeModal);

    // Cerrar modal al hacer clic fuera del contenido
    window.addEventListener('click', (e) => {
        if (e.target === productModal) closeModal();
        if (e.target === registerModal) closeModal();
    });

    // Añadir al carrito desde el modal
    btnAddModal.addEventListener('click', () => {
        if (currentProduct) {
            addToCart(currentProduct);
            closeModal();
        }
    });

    // Selector de tallas en el modal
    document.querySelectorAll('.size-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            document.querySelectorAll('.size-btn').forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
        });
    });

    /* ==========================================================================
       4. Modal de Registro y Google Sheets
       ========================================================================== */
    btnRegister.addEventListener('click', (e) => {
        e.preventDefault();
        registerModal.classList.add('active');
        body.classList.add('modal-open');
    });

    closeRegisterModal.addEventListener('click', closeModal);

    // Aquí colocaremos la URL de tu Google Apps Script Web App.
    // Por ahora es un placeholder. Reemplázalo con tu URL generada.
    const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbzrn0mBEIXKqVgq6HLKBpDyLLjUGLECK--ukisV4DsGC8vcYysQf6Qj4Y_p6Stab-zq/exec';

    if (googleSheetForm) {
        googleSheetForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const btnSubmit = document.getElementById('btn-submit-reg');
            const formMessage = document.getElementById('form-message');
            const formData = new FormData(googleSheetForm);

            btnSubmit.textContent = 'Enviando...';
            btnSubmit.disabled = true;

            // Enviar datos usando fetch a Google Apps Script
            fetch(SCRIPT_URL, {
                method: 'POST',
                body: new URLSearchParams(formData),
                mode: 'no-cors' // Google Script no soporta CORS directamente en la respuesta, pero guarda los datos
            })
                .then(() => {
                    formMessage.textContent = '¡Registro exitoso! Gracias por unirte a Haze.';
                    formMessage.className = 'form-message success';
                    googleSheetForm.reset();

                    setTimeout(() => {
                        closeModal();
                        formMessage.style.display = 'none';
                    }, 3000);
                })
                .catch(error => {
                    console.error('Error!', error.message);
                    formMessage.textContent = 'Hubo un error. Por favor intenta de nuevo.';
                    formMessage.className = 'form-message error';
                })
                .finally(() => {
                    btnSubmit.textContent = 'Registrarme';
                    btnSubmit.disabled = false;
                });
        });
    }

    // Newsletter (Footer)
    const newsletterForm = document.getElementById('newsletter-form');
    if (newsletterForm) {
        newsletterForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const input = newsletterForm.querySelector('input');
            const email = input.value;

            if (email) {
                const btn = newsletterForm.querySelector('button');
                btn.textContent = '¡Gracias!';
                input.value = '';
                setTimeout(() => { btn.textContent = 'Suscribir'; }, 3000);
            }
        });
    }
});
