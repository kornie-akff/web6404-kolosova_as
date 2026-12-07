class ContactRequest {
  // конструктор принимает введённые данные
  constructor(name, email, telegram, message, agree) {
    this.name = name;
    this.email = email;
    this.telegram = telegram;
    this.message = message;
    this.agree = agree;
    this.createdAt = new Date();
  }

  print() {
    console.log('%c══════ НОВАЯ ЗАЯВКА CITRUS ══════', 'color:#7149ab; font-weight:bold; font-size:14px;');
    console.log(`%cИмя:        %c${this.name}`, 'color:#7149ab; font-weight:bold;', 'color:#e4d7f7;');
    console.log(`%cEmail:      %c${this.email}`, 'color:#7149ab; font-weight:bold;', 'color:#e4d7f7;');
    console.log(`%cTelegram:   %c${this.telegram}`, 'color:#7149ab; font-weight:bold;', 'color:#e4d7f7;');
    console.log(`%cСообщение:  %c${this.message}`, 'color:#7149ab; font-weight:bold;', 'color:#e4d7f7;');
    console.log(`%cСогласие:   %c${this.agree ? 'да' : 'нет'}`, 'color:#7149ab; font-weight:bold;', 'color:#e4d7f7;');
    console.log(`%cДата:       %c${this.createdAt.toLocaleString('ru-RU')}`, 'color:#7149ab; font-weight:bold;', 'color:#e4d7f7;');
    console.log('%c══════════════════════════════════', 'color:#7149ab; font-weight:bold;');
  }

  toJSON() {
    return {
      name: this.name,
      email: this.email,
      telegram: this.telegram,
      message: this.message,
      agree: this.agree,
      createdAt: this.createdAt.toISOString()
    };
  }
}

const form = document.getElementById('contact-form');
const hint = document.getElementById('contact-result');

/* Динамическая валидация при вводе */

const validators = {
  name: (value) => value.trim().length >= 2 ? '' : 'Минимум 2 символа',
  email: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? '' : 'Введите корректный email',
  telegram: (value) => value.trim().startsWith('@') ? '' : 'Начните с @',
  message: (value) => value.trim().length >= 5 ? '' : 'Минимум 5 символов',
  agree: (_, checked) => checked ? '' : 'Необходимо согласие'
};

function validateField(name) {
  const field = form.elements[name];
  const errorSpan = form.querySelector(`[data-error="${name}"]`);
  if (!field || !errorSpan) return true;

  const error = validators[name] ? validators[name](field.value, field.checked) : '';
  errorSpan.textContent = error;

  field.classList.toggle('contact__input--invalid', !!error);
  field.classList.toggle('contact__input--valid', !error && (field.value || field.checked));

  return !error;
}

['name', 'email', 'telegram', 'message', 'agree'].forEach((name) => {
  const field = form.elements[name];
  if (!field) return;
  field.addEventListener('input', () => validateField(name));
  field.addEventListener('blur', () => validateField(name));
});

/* Отправка на сервер через POST */

form.addEventListener('submit', async (event) => {
  event.preventDefault();

  const allValid = ['name', 'email', 'telegram', 'message', 'agree']
    .map(validateField)
    .every(Boolean);

  if (!allValid) {
    hint.textContent = 'Исправьте ошибки в форме.';
    hint.style.color = '#c20000';
    return;
  }

  const request = new ContactRequest(
    form.name.value.trim(),
    form.email.value.trim(),
    form.telegram.value.trim(),
    form.message.value.trim(),
    form.agree.checked
  );

  request.print();

  try {
    const response = await fetch('http://localhost:8000/requests', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request.toJSON())
    });

    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    hint.textContent = `Спасибо, ${request.name}! Заявка отправлена на сервер.`;
    hint.style.color = '#7149ab';
    form.reset();
    form.querySelectorAll('.contact__error').forEach((el) => (el.textContent = ''));
    form.querySelectorAll('.contact__input').forEach((el) => {
      el.classList.remove('contact__input--valid', 'contact__input--invalid');
    });
  } catch (error) {
    hint.textContent = `Ошибка отправки: ${error.message}. Проверьте, запущен ли сервер.`;
    hint.style.color = '#c20000';
  }
});
