document.addEventListener('DOMContentLoaded', function() {
  // 1. Хранение информации о товарах
  const productsInventory = { // количество, название
    '1': { stock: 0, name: 'толстовка черная Знамя победы' }, 
    '2': { stock: 15, name: 'футболка красная угроза серая' },
    '3': { stock: 15, name: 'футболка красная угроза зеленая' },
    '4': { stock: 15, name: 'толстовка серая Знамя победы' },
    '5': { stock: 15, name: 'лонгслив красная угроза зеленая' },
    '6': { stock: 15, name: 'лонгслив красная угроза черный' },
    '7': { stock: 15, name: 'лонгслив красная угроза голубой' },
    '8': { stock: 15, name: 'футболка красная угроза красная' },
    '9': { stock: 18, name: 'футболка красная угроза черная'}

  };

  // 2. Основные функции
  function isProductAvailable(productId, quantity) {
    if (!productsInventory[productId]) return false;
    return productsInventory[productId].stock >= quantity;
  }

  function updateProductStock(productId, quantity) {
    if (productsInventory[productId]) {
      productsInventory[productId].stock -= quantity;
      return true;
    }
    return false;
  }

  // 3. количество товаров
  function setupQuantityControls() {
    document.querySelectorAll('.quantity-controls').forEach(controls => {
      const decrement = controls.querySelector('.decrement');
      const increment = controls.querySelector('.increment');
      const quantityDisplay = controls.querySelector('.quantity');
      const productId = controls.closest('.product').dataset.id;

      decrement.addEventListener('click', () => {
        let currentQty = parseInt(quantityDisplay.textContent);
        if (currentQty > 1) {
          quantityDisplay.textContent = currentQty - 1;
        }
      });

      increment.addEventListener('click', () => {
        let currentQty = parseInt(quantityDisplay.textContent);
        quantityDisplay.textContent = currentQty + 1;
        
        // Дополнительная проверка при увеличении
        if (!isProductAvailable(productId, currentQty + 1)) {
          alert(`Доступно только ${productsInventory[productId].stock} шт.`);
          quantityDisplay.textContent = productsInventory[productId].stock;
        }
      });
    });
  } 

  // 4. Добавление в корзину
  function setupAddToCartButtons() {
    document.querySelectorAll('.add-to-cart').forEach(button => {
      button.addEventListener('click', function() {
        const product = this.closest('.product');
        const productId = product.dataset.id;
        const quantity = parseInt(product.querySelector('.quantity').textContent);

        // Проверки
        if (!productId || !productsInventory[productId]) {
          alert('Ошибка: товар не найден');
          return;
        }

        if (quantity < 1) {
          alert('Количество должно быть больше 0');
          return;
        }

        if (!isProductAvailable(productId, quantity)) {
          alert(`Извините, доступно только ${productsInventory[productId].stock} шт.`);
          return;
        }

        // Подготовка данных
        const productData = {
          id: productId,
          name: productsInventory[productId].name,
          price: product.querySelector('.price').textContent,
          quantity: quantity,
          image: product.querySelector('img').src || '',
          addedAt: new Date().toISOString()
        };

        // Добавление в корзину
        if (addToCart(productData)) {
          // Обновление остатков
          updateProductStock(productId, quantity);
          
          // Визуальный фидбек
          showAddToCartFeedback(this);
          
          // Обновление интерфейса
          updateProductUI(productId);
        } else {
          alert('Ошибка при добавлении в корзину');
        }
      });
    });
  }

  // 5. Вспомогательные функции
  function showAddToCartFeedback(button) {
    const originalText = button.textContent;
    button.textContent = '✓ Добавлено';
    button.style.backgroundColor = '#4CAF50';
    
    setTimeout(() => {
      button.textContent = originalText;
      button.style.backgroundColor = '';
    }, 2000);
  }

  function updateProductUI(productId) {
    const productElement = document.querySelector(`.product[data-id="${productId}"]`);
    if (!productElement) return;
    
    const addButton = productElement.querySelector('.add-to-cart');
    if (productsInventory[productId].stock <= 0) {
      addButton.disabled = true;
      addButton.textContent = 'Нет в наличии';
    }
  }

  // 6. Функция работы с корзиной (заглушка)
  function addToCart(product) {
    console.log('Добавление в корзину:', product);
    // Реальная реализация должна:
    // 1. Сохранять в localStorage
    // 2. Обновлять счетчик корзины
    // 3. Возвращать true/false при успехе/ошибке
    return true; // Временная заглушка
  }

  // Инициализация
  setupQuantityControls();
  setupAddToCartButtons();
});


//меню
//подсветка
document.querySelectorAll('.menu a').forEach(link => {
    link.addEventListener('mouseenter', () => {
        link.style.transform = 'scale(1.05)';
    });
    link.addEventListener('mouseleave', () => {
        link.style.transform = 'scale(1)';
    });
});


document.addEventListener('DOMContentLoaded', function() {
    // Проверяем, на какой странице находимся
    const isCartPage = document.querySelector('main .cart') !== null;
    
    // Инициализация корзины
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    updateCartCount();

    if (isCartPage) {
        // страницa корзины
        const cartItemsContainer = document.getElementById('cart-items');
        const totalPriceElement = document.getElementById('total-price');
        const cartEmpty = document.getElementById('cart-empty');
        const checkoutForm = document.getElementById('checkout-form');

        // Обновление отображения корзины
        function updateCartDisplay() {
            cartItemsContainer.innerHTML = '';
            
            if (cart.length === 0) {
                cartEmpty.style.display = 'block';
                totalPriceElement.textContent = '0';
                return;
            }
            
            cartEmpty.style.display = 'none';
            let totalPrice = 0;
            
            cart.forEach((item, index) => {
                const price = parseInt(item.price.replace(/\D/g, '')) || 0;
                totalPrice += price * item.quantity;
                
                const cartItem = document.createElement('div');
                cartItem.className = 'cart-item';
                cartItem.innerHTML = `
                    <img src="${item.image || 'https://via.placeholder.com/80'}" alt="${item.name}">
                    <div class="cart-item-info">
                        <h3>${item.name}</h3>
                        <p>${item.price}</p>
                        <div class="quantity-controls">
                            <button class="decrement" data-index="${index}">−</button>
                            <span class="quantity">${item.quantity}</span>
                            <button class="increment" data-index="${index}">+</button>
                        </div>
                        <button class="remove-item" data-index="${index}">Удалить</button>
                    </div>
                `;
                cartItemsContainer.appendChild(cartItem);
            });
            
            totalPriceElement.textContent = totalPrice;
            
            // Добавляем обработчики событий
            document.querySelectorAll('.decrement').forEach(btn => {
                btn.addEventListener('click', function() {
                    const index = this.getAttribute('data-index');
                    if (cart[index].quantity > 1) {
                        cart[index].quantity--;
                        saveCart();
                    }
                });
            });
            
            document.querySelectorAll('.increment').forEach(btn => {
                btn.addEventListener('click', function() {
                    const index = this.getAttribute('data-index');
                    cart[index].quantity++;
                    saveCart();
                });
            });
            
            document.querySelectorAll('.remove-item').forEach(btn => {
                btn.addEventListener('click', function() {
                    const index = this.getAttribute('data-index');
                    cart.splice(index, 1);
                    saveCart();
                });
            });
        }
        
        // Сохранение корзины
        function saveCart() {
            localStorage.setItem('cart', JSON.stringify(cart));
            updateCartDisplay();
            updateCartCount();
        }
        
        // Обработка формы
        checkoutForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            if (cart.length === 0) {
                alert('Корзина пуста!');
                return;
            }
            
            const formData = new FormData(this);
            const order = {
                customer: Object.fromEntries(formData),
                items: cart,
                total: document.getElementById('total-price').textContent,
                date: new Date().toISOString()
            };
            
            // Здесь можно отправить заказ на сервер
            //console.log('Заказ:', order);
            
            // Очищение корзины после заказа
            cart = [];
            saveCart();
            
            alert('Заказ оформлен! Мы свяжемся с вами для подтверждения.');
            this.reset();
        });
        
        updateCartDisplay();
    } else {
        // страница с товарами
        document.querySelectorAll('.add-to-cart').forEach(button => {
            button.addEventListener('click', function() {
                const product = this.closest('.product');
                const id = product.getAttribute('data-id');
                const name = product.querySelector('h3').textContent;
                const price = product.querySelector('.price').textContent;
                const quantity = parseInt(product.querySelector('.quantity').textContent);
                const image = product.querySelector('img').src;
                
                // есть ли уже такой товар в корзине
                const existingItem = cart.find(item => item.id === id);
                if (existingItem) {
                    existingItem.quantity += quantity;
                } else {
                    cart.push({
                        id,
                        name,
                        price,
                        quantity,
                        image
                    });
                }
                
                // Сохраняем корзину
                localStorage.setItem('cart', JSON.stringify(cart));
                updateCartCount();
                
                // Анимация кнопки
                this.textContent = 'Добавлено!';
                setTimeout(() => {
                    this.textContent = 'Купить';
                }, 2000);
            });
        });
        
        // Обработчики для изменения количества
        document.querySelectorAll('.quantity-controls').forEach(controls => {
            const decrement = controls.querySelector('.decrement');
            const increment = controls.querySelector('.increment');
            const quantity = controls.querySelector('.quantity');
            
            decrement.addEventListener('click', () => {
                let qty = parseInt(quantity.textContent);
                if (qty > 1) {
                    quantity.textContent = qty - 1;
                }
            });
            
            increment.addEventListener('click', () => {
                let qty = parseInt(quantity.textContent);
                quantity.textContent = qty + 1;
            });
        });
    }
    
    // Обновление счетчика товаров
    function updateCartCount() {
        const count = cart.reduce((total, item) => total + item.quantity, 0);
        document.querySelectorAll('#cart-count').forEach(el => {
            el.textContent = count;
        });
    }
});