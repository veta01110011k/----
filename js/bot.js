// Функция для получения товаров из корзины
function getCartItems() {
  const cartItems = [];
  const itemElements = document.querySelectorAll('.cart-item');
  
  itemElements.forEach(item => {
    cartItems.push({
      name: item.querySelector('h3').textContent.trim(),
      price: parseFloat(item.querySelector('.price').textContent.replace(/\D/g, '')),
      quantity: parseInt(item.querySelector('.quantity').textContent)
    });
  });
  
  return cartItems;
}

// Функция отправки в Telegram
async function sendToTelegram(orderData) {
  const botToken = '7657246893:AAGpLdtrgaLto17weDGz0DR2BiJvF5uhg0c';
  const chatId = '862435945';

  // Форматирование сообщения с экранированием спецсимволов
  const escapeMarkdown = (text) => text.toString().replace(/[_*[\]()~`>#+-=|{}.!]/g, '\\$&');
  
  const message = `
   *Новый заказ Красная Угроза*
━━━━━━━━━━━━━
*ФИО*: ${escapeMarkdown(orderData.name)}
*Телефон*: ${escapeMarkdown(orderData.phone)}
*Контакт*: ${escapeMarkdown(orderData.contact)}
*Город*: ${escapeMarkdown(orderData.city)}
*Индекс*: ${orderData.postcode ? escapeMarkdown(orderData.postcode) : 'не указан'}
*Адрес*: ${escapeMarkdown(orderData.address)}
━━━━━━━━━━━━━
*Товары*:
${orderData.items.map((item, i) => 
  `${i+1}\\. ${escapeMarkdown(item.name)} \\- ${item.quantity} × ${item.price} ₽`
).join('\n')}
━━━━━━━━━━━━━
*Итого*: ${orderData.total} ₽
*Примечания*: ${orderData.notes ? escapeMarkdown(orderData.notes) : 'нет'}
*Дата*: ${new Date().toLocaleString('ru-RU')}
`.trim();

  try {
    const response = await fetch(`https://api.telegram.org/bot$7657246893:AAGpLdtrgaLto17weDGz0DR2BiJvF5uhg0c/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: message,
        parse_mode: 'MarkdownV2'
      })
    });
    
    return response.ok;
  } catch (error) {
    console.error('Ошибка отправки:', error);
    return false;
  }
}

// Обработчик формы заказа
document.getElementById('checkout-form').addEventListener('submit', async function(e) {
  e.preventDefault();
  const form = e.target;
  const button = form.querySelector('button[type="submit"]');
  
  // Блокировка кнопки
  button.disabled = true;
  button.textContent = 'Отправка...';

  try {
    // Получаем товары из корзины
    const items = getCartItems();
    const total = document.getElementById('total-price').textContent;
    
    // Проверка корзины
    if (items.length === 0) {
      throw new Error('Корзина пуста! Добавьте товары перед оформлением');
    }
    
    // Формируем заказ
    const order = {
      name: form.name.value,
      phone: form.phone.value,
      contact: form.contact.value,
      city: form.city.value,
      postcode: form.postcode.value,
      address: form.address.value,
      notes: form.notes.value,
      items: items,
      total: total
    };
    
    // Валидация
    if (!order.name || !order.phone || !order.contact || !order.city || !order.address) {
      throw new Error('Заполните все обязательные поля (помечены *)');
    }

    // Отправка в Telegram
    const success = await sendToTelegram(order);
    
    if (success) {
      // Очистка корзины
      localStorage.removeItem('cart');
      document.getElementById('cart-items').innerHTML = '';
      document.getElementById('cart-empty').style.display = 'block';
      document.getElementById('total-price').textContent = '0';
      document.getElementById('cart-count').textContent = '0';
      
      // Успешное сообщение
      alert('Заказ успешно оформлен! Мы свяжемся с вами в ближайшее время.');
      form.reset();
    } else {
      throw new Error('Ошибка при отправке заказа. Попробуйте позже.');
    }
    
  } catch (error) {
    alert(`${error.message}`);
    console.error(error);
    
  } finally {
    // Разблокировка кнопки
    button.disabled = false;
    button.textContent = 'Оформить заказ';
  }
});