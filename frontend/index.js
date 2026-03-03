let cart = [];
let currentUser = null;
let selectedPayment = 'visa';

const SHOE_SIZES = [6, 6.5, 7, 7.5, 8, 8.5, 9, 9.5, 10, 10.5, 11, 12];

document.addEventListener('DOMContentLoaded', function() {
    console.log('RUN ERA website loaded');
    
    initThemeToggle();
    initModalHandling();
    initPaymentMethods();
    initCheckout();
    initContactForm();
    initCartToggle();
    
    new ProductManager();
    
    setTimeout(() => {
        const defaultPayment = document.querySelector('[data-method="visa"]');
        if (defaultPayment) {
            defaultPayment.click();
        }
    }, 100);
});

class ProductManager {
    constructor() {
        console.log('ProductManager initialized');
        this.init();
    }

    init() {
        document.querySelectorAll('.card').forEach(card => {
            const addToCartBtn = card.querySelector('.add-to-cart');
            if (!addToCartBtn) return;
            
            const productName = addToCartBtn.dataset.name;
            const productPrice = parseInt(addToCartBtn.dataset.price);
            const productImage = card.querySelector('img').src;
            
            const productData = {
                name: productName,
                price: productPrice,
                image: productImage
            };
            
            this.createSizeSliderQuantity(card, productData);
        });
    }

    createSizeSliderQuantity(productCard, productData) {
        const originalButton = productCard.querySelector('.add-to-cart');
        if (originalButton) {
            originalButton.style.display = 'none';
        }
        
        const container = document.createElement('div');
        container.className = 'size-quantity-container';
        
        const sizeSliderContainer = document.createElement('div');
        
        const sizeLabel = document.createElement('span');
        sizeLabel.textContent = 'SIZE:';
        
        const sizeControls = document.createElement('div');
        sizeControls.style.cssText = 'display: flex; align-items: center; gap: 15px;';
        
        const leftArrow = document.createElement('button');
        leftArrow.innerHTML = '←';
        leftArrow.setAttribute('aria-label', 'Decrease size');
        
        const sizeDisplay = document.createElement('span');
        let currentSizeIndex = 4;
        sizeDisplay.textContent = SHOE_SIZES[currentSizeIndex];
        productCard.dataset.selectedSize = SHOE_SIZES[currentSizeIndex];
        
        const rightArrow = document.createElement('button');
        rightArrow.innerHTML = '→';
        rightArrow.setAttribute('aria-label', 'Increase size');
        
        sizeControls.appendChild(leftArrow);
        sizeControls.appendChild(sizeDisplay);
        sizeControls.appendChild(rightArrow);
        
        sizeSliderContainer.appendChild(sizeLabel);
        sizeSliderContainer.appendChild(sizeControls);
        
        const quantityContainer = document.createElement('div');
        
        const qtyLabel = document.createElement('span');
        qtyLabel.textContent = 'QTY:';
        
        const qtyControls = document.createElement('div');
        qtyControls.style.cssText = 'display: flex; align-items: center; gap: 15px;';
        
        const minusBtn = document.createElement('button');
        minusBtn.textContent = '−';
        minusBtn.setAttribute('aria-label', 'Decrease quantity');
        
        const quantitySpan = document.createElement('span');
        
        const existingItem = cart.find(item => 
            item.name === productData.name && item.size == SHOE_SIZES[currentSizeIndex]
        );
        quantitySpan.textContent = existingItem ? existingItem.quantity : '0';
        
        const plusBtn = document.createElement('button');
        plusBtn.textContent = '+';
        plusBtn.setAttribute('aria-label', 'Increase quantity');
        
        qtyControls.appendChild(minusBtn);
        qtyControls.appendChild(quantitySpan);
        qtyControls.appendChild(plusBtn);
        
        quantityContainer.appendChild(qtyLabel);
        quantityContainer.appendChild(qtyControls);
        
        container.appendChild(sizeSliderContainer);
        container.appendChild(quantityContainer);
        productCard.appendChild(container);
        
        leftArrow.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            
            if (currentSizeIndex > 0) {
                currentSizeIndex--;
                sizeDisplay.textContent = SHOE_SIZES[currentSizeIndex];
                productCard.dataset.selectedSize = SHOE_SIZES[currentSizeIndex];
                this.animateElement(sizeDisplay);
                this.updateQuantityFromCart(productCard, productData);
            }
        });
        
        rightArrow.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            
            if (currentSizeIndex < SHOE_SIZES.length - 1) {
                currentSizeIndex++;
                sizeDisplay.textContent = SHOE_SIZES[currentSizeIndex];
                productCard.dataset.selectedSize = SHOE_SIZES[currentSizeIndex];
                this.animateElement(sizeDisplay);
                this.updateQuantityFromCart(productCard, productData);
            }
        });
        
        minusBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            
            const selectedSize = productCard.dataset.selectedSize;
            let currentQty = parseInt(quantitySpan.textContent);
            
            if (currentQty > 0) {
                currentQty--;
                quantitySpan.textContent = currentQty;
                this.animateElement(quantitySpan);
                this.updateCart(productData, selectedSize, currentQty);
                
                if (currentQty === 0) {
                    showToast(`👟 ${productData.name} (Size ${selectedSize}) removed`, 2000);
                }
            }
        });
        
        plusBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            
            const selectedSize = productCard.dataset.selectedSize;
            let currentQty = parseInt(quantitySpan.textContent);
            currentQty++;
            quantitySpan.textContent = currentQty;
            this.animateElement(quantitySpan);
            this.updateCart(productData, selectedSize, currentQty);
            
            if (currentQty === 1) {
                showToast(`✨ ${productData.name} (Size ${selectedSize}) added to cart`, 2000);
            } else {
                showToast(`📦 Quantity: ${currentQty} (Size ${selectedSize})`, 1500);
            }
        });
        
        [leftArrow, rightArrow, minusBtn, plusBtn].forEach(btn => {
            btn.addEventListener('mouseenter', () => {
                btn.style.background = '#c5a059';
                btn.style.color = '#fff';
                btn.style.borderColor = '#c5a059';
            });
            btn.addEventListener('mouseleave', () => {
                btn.style.background = 'transparent';
                btn.style.color = '#333';
                btn.style.borderColor = 'rgba(197, 160, 89, 0.3)';
            });
        });
    }

    animateElement(element) {
        element.style.transform = 'scale(1.1)';
        element.style.transition = 'transform 0.1s ease';
        setTimeout(() => {
            element.style.transform = 'scale(1)';
        }, 100);
    }

    updateQuantityFromCart(productCard, productData) {
        const selectedSize = productCard.dataset.selectedSize;
        const quantitySpan = productCard.querySelector('.size-quantity-container div:last-child span:nth-child(2)');
        
        if (quantitySpan) {
            const cartItem = cart.find(item => 
                item.name === productData.name && item.size == selectedSize
            );
            quantitySpan.textContent = cartItem ? cartItem.quantity : '0';
        }
    }

    updateCart(productData, size, newQuantity) {
        const cartItemIndex = cart.findIndex(item => 
            item.name === productData.name && item.size == size
        );
        
        if (newQuantity === 0) {
            if (cartItemIndex !== -1) {
                cart.splice(cartItemIndex, 1);
            }
        } else {
            if (cartItemIndex !== -1) {
                cart[cartItemIndex].quantity = newQuantity;
            } else {
                cart.push({
                    ...productData,
                    size: size,
                    quantity: newQuantity,
                    id: `${productData.name}-${size}`
                });
            }
        }
        
        updateCartDisplay();
        this.animateCartIcon();
    }

    animateCartIcon() {
        const cartBtn = document.getElementById('cartToggle');
        if (cartBtn) {
            cartBtn.style.transform = 'scale(1.1)';
            cartBtn.style.backgroundColor = '#ffd700';
            cartBtn.style.transition = 'all 0.2s';
            setTimeout(() => {
                cartBtn.style.transform = 'scale(1)';
                cartBtn.style.backgroundColor = '';
            }, 200);
        }
    }
}

function updateCartDisplay() {
    const cartList = document.getElementById('cartItems');
    const totalElement = document.getElementById('total');
    
    if (!cartList || !totalElement) return;
    
    if (cart.length === 0) {
        cartList.innerHTML = '<li style="list-style: none; text-align: center; padding: 30px; opacity: 0.6;">Your cart is empty 🛒</li>';
        totalElement.textContent = 'Total: $0';
        return;
    }
    
    let cartHTML = '';
    let total = 0;
    let totalPairs = 0;
    
    cart.forEach((item, index) => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;
        totalPairs += item.quantity;
        
        cartHTML += `
            <li style="display: flex; justify-content: space-between; align-items: center; padding: 12px; border-bottom: 1px solid rgba(197, 160, 89, 0.2);">
                <div style="display: flex; align-items: center; gap: 12px;">
                    <img src="${item.image}" alt="${item.name}" style="width: 60px; height: 60px; object-fit: cover; border-radius: 8px; border: 1px solid rgba(197, 160, 89, 0.3);">
                    <div>
                        <strong style="font-size: 1rem;">${item.name}</strong><br>
                        <span style="color: #c5a059; font-weight: 600;">Size: ${item.size}</span><br>
                        <span style="font-size: 0.9rem;">$${item.price} × ${item.quantity}</span>
                    </div>
                </div>
                <div style="display: flex; align-items: center; gap: 15px;">
                    <span style="font-weight: 700; color: #c5a059;">$${itemTotal}</span>
                    <button class="remove-item" data-index="${index}" style="background: none; border: none; color: #ff4444; cursor: pointer; font-size: 24px; font-weight: bold; padding: 5px 10px; border-radius: 4px;">&times;</button>
                </div>
            </li>
        `;
    });
    
    cartHTML += `
        <li style="list-style: none; padding: 20px 0 10px; border-top: 2px solid #c5a059; margin-top: 10px;">
            <div style="display: flex; justify-content: space-between; font-weight: bold; font-size: 1.2rem;">
                <span>Total Pairs:</span>
                <span style="color: #c5a059;">${totalPairs}</span>
            </div>
            <div style="display: flex; justify-content: space-between; font-weight: bold; font-size: 1.2rem; margin-top: 8px;">
                <span>Total Amount:</span>
                <span style="color: #c5a059;">$${total}</span>
            </div>
        </li>
    `;
    
    cartList.innerHTML = cartHTML;
    totalElement.textContent = `Total: $${total}`;
    
    document.querySelectorAll('.remove-item').forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.stopPropagation();
            const index = this.dataset.index;
            const removedItem = cart[index];
            cart.splice(index, 1);
            
            updateAllQuantitySelectors();
            updateCartDisplay();
            showToast(`🗑️ ${removedItem.name} (Size ${removedItem.size}) removed`, 2000);
        });
    });
}

function updateAllQuantitySelectors() {
    document.querySelectorAll('.card').forEach(card => {
        const productName = card.querySelector('h3')?.textContent;
        const selectedSize = card.dataset.selectedSize;
        const quantitySpan = card.querySelector('.size-quantity-container div:last-child span:nth-child(2)');
        
        if (selectedSize && quantitySpan && productName) {
            const cartItem = cart.find(item => 
                item.name === productName && item.size == selectedSize
            );
            quantitySpan.textContent = cartItem ? cartItem.quantity : '0';
        }
    });
}

function showToast(message, duration = 3000) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    
    toast.textContent = message;
    toast.classList.add('show');
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, duration);
}

function initThemeToggle() {
    const themeToggle = document.getElementById('themeToggle');
    if (!themeToggle) return;
    
    let isDark = false;
    
    themeToggle.addEventListener('click', () => {
        isDark = !isDark;
        if (isDark) {
            document.body.classList.add('dark');
            themeToggle.textContent = '☀️';
        } else {
            document.body.classList.remove('dark');
            themeToggle.textContent = '🌙';
        }
    });
}

function initCartToggle() {
    const cartToggle = document.getElementById('cartToggle');
    const cartPanel = document.getElementById('cartPanel');
    
    if (cartToggle && cartPanel) {
        cartToggle.addEventListener('click', () => {
            cartPanel.classList.toggle('active');
        });
    }
}

function initModalHandling() {
    const loginModal = document.getElementById('loginModal');
    const signupModal = document.getElementById('signupModal');
    const welcomeModal = document.getElementById('welcomeModal');
    const loginBtn = document.getElementById('loginBtn');
    const signupBtn = document.getElementById('signupBtn');
    const switchToSignup = document.getElementById('switchToSignup');
    const switchToLogin = document.getElementById('switchToLogin');
    const closeLogin = document.getElementById('closeLogin');
    const closeSignup = document.getElementById('closeSignup');
    const closeWelcome = document.getElementById('closeWelcome');
    const loginSubmit = document.getElementById('loginSubmitBtn');
    const signupSubmit = document.getElementById('signupSubmitBtn');
    const welcomeMessage = document.getElementById('welcomeMessage');

    if (loginBtn && loginModal) {
        loginBtn.addEventListener('click', () => {
            loginModal.style.display = 'flex';
        });
    }

    if (signupBtn && signupModal) {
        signupBtn.addEventListener('click', () => {
            signupModal.style.display = 'flex';
        });
    }

    if (switchToSignup && loginModal && signupModal) {
        switchToSignup.addEventListener('click', () => {
            loginModal.style.display = 'none';
            signupModal.style.display = 'flex';
        });
    }

    if (switchToLogin && signupModal && loginModal) {
        switchToLogin.addEventListener('click', () => {
            signupModal.style.display = 'none';
            loginModal.style.display = 'flex';
        });
    }

    if (closeLogin && loginModal) {
        closeLogin.addEventListener('click', () => {
            loginModal.style.display = 'none';
        });
    }

    if (closeSignup && signupModal) {
        closeSignup.addEventListener('click', () => {
            signupModal.style.display = 'none';
        });
    }

    if (closeWelcome && welcomeModal) {
        closeWelcome.addEventListener('click', () => {
            welcomeModal.style.display = 'none';
        });
    }

    if (loginSubmit && loginModal && welcomeModal && welcomeMessage) {
        loginSubmit.addEventListener('click', () => {
            const email = document.getElementById('loginEmail')?.value;
            const password = document.getElementById('loginPassword')?.value;
            
            if (email && password) {
                currentUser = { email };
                loginModal.style.display = 'none';
                welcomeMessage.textContent = `Welcome back, ${email.split('@')[0]}! 👟`;
                welcomeModal.style.display = 'flex';
                showToast(`✅ Successfully logged in as ${email}`, 2000);
            } else {
                showToast('❌ Please enter email and password', 2000);
            }
        });
    }

    if (signupSubmit && signupModal && welcomeModal && welcomeMessage) {
        signupSubmit.addEventListener('click', () => {
            const name = document.getElementById('signupName')?.value;
            const email = document.getElementById('signupEmail')?.value;
            const password = document.getElementById('signupPassword')?.value;
            const confirm = document.getElementById('signupConfirm')?.value;
            
            if (name && email && password && password === confirm) {
                currentUser = { name, email };
                signupModal.style.display = 'none';
                welcomeMessage.textContent = `Welcome to RUN ERA, ${name}! 🏃‍♂️`;
                welcomeModal.style.display = 'flex';
                showToast(`🎉 Account created successfully!`, 2000);
                
                document.getElementById('signupName').value = '';
                document.getElementById('signupEmail').value = '';
                document.getElementById('signupPassword').value = '';
                document.getElementById('signupConfirm').value = '';
            } else if (!name || !email || !password || !confirm) {
                showToast('❌ Please fill all fields', 2000);
            } else if (password !== confirm) {
                showToast('❌ Passwords do not match', 2000);
            }
        });
    }

    window.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal-overlay')) {
            e.target.style.display = 'none';
        }
    });
}

function initPaymentMethods() {
    document.querySelectorAll('.payment-card').forEach(card => {
        card.addEventListener('click', function() {
            document.querySelectorAll('.payment-card').forEach(c => {
                c.classList.remove('selected');
            });
            
            this.classList.add('selected');
            selectedPayment = this.dataset.method;
            showToast(`💳 Payment: ${this.dataset.method}`, 1500);
        });
    });
}

function initCheckout() {
    const checkoutBtn = document.getElementById('fakeCheckout');
    const loginModal = document.getElementById('loginModal');
    const cartPanel = document.getElementById('cartPanel');
    
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', () => {
            if (cart.length === 0) {
                showToast('🛒 Your cart is empty!', 2000);
                return;
            }
            
            if (!currentUser) {
                showToast('🔐 Please login first!', 2000);
                if (loginModal) loginModal.style.display = 'flex';
                return;
            }
            
            const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
            const totalPairs = cart.reduce((sum, item) => sum + item.quantity, 0);
            
            showToast(`✨ Order placed! ${totalPairs} pairs, Total: $${total} via ${selectedPayment}`, 4000);
            
            cart = [];
            updateAllQuantitySelectors();
            updateCartDisplay();
            
            if (cartPanel) cartPanel.classList.remove('active');
        });
    }
}

function initContactForm() {
    const contactForm = document.getElementById('contactForm');
    
    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('contactName')?.value;
            const email = document.getElementById('contactEmail')?.value;
            const message = document.getElementById('contactMessage')?.value;
            
            if (name && email && message) {
                showToast(`📬 Thanks ${name}! We'll respond within 24h`, 3000);
                contactForm.reset();
            }
        });
    }
}