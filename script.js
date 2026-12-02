const basePrice = 25000;
const money = (value) => `${value.toLocaleString('ru-RU')} ₽`;
const form = document.querySelector('#configurator');
const kitItems = [...form.querySelectorAll('[data-kit]')];
const kitStatus = form.querySelector('#kit-status');
const adaptationPrice = 3000;
const options = [...form.querySelectorAll('[data-price]')];
const total = form.querySelector('#total');
const selected = form.querySelector('#selected');
const kitCount = form.querySelector('#kit-count');
const status = form.querySelector('#copy-status');
const fallback = form.querySelector('#copy-fallback');

function renderQuote() {
  const kit = kitItems.filter((item) => item.checked);
  const adaptationTotal = (kit.length - 1) * adaptationPrice;
  let price = basePrice + adaptationTotal;
  const noun = kit.length === 1 ? 'предмет' : 'предмета';
  const detail = adaptationTotal ? `доплата за адаптацию ${money(adaptationTotal)}` : 'входит в базу';
  kitCount.textContent = `${kit.length} ${noun} велоформы · ${detail}`;
  const items = ['Рестайлинг логотипа', ...kit.map((item) => item.nextElementSibling.innerText.replace(/\s+/g, ' ').trim())];

  for (const option of options) {
    const surcharge = Number(option.dataset.price);
    option.closest('.choice').querySelector('.amount').textContent = `+ ${money(surcharge)}`;
    if (option.checked) {
      price += surcharge;
      items.push(option.nextElementSibling.firstChild.textContent.trim());
    }
  }

  total.value = money(price);
  selected.replaceChildren(...items.map((item) => {
    const line = document.createElement('li');
    line.textContent = item;
    return line;
  }));
  status.textContent = '';
  fallback.hidden = true;
}

form.addEventListener('change', (event) => {
  kitStatus.textContent = '';
  if (!kitItems.some((item) => item.checked)) {
    event.target.checked = true;
    kitStatus.textContent = 'Выберите хотя бы один предмет велоформы.';
  }
  renderQuote();
});
form.querySelector('#all-kit').addEventListener('click', () => {
  kitItems.forEach((item) => { item.checked = true; });
  kitStatus.textContent = 'Выбраны все четыре предмета велоформы.';
  renderQuote();
});
form.querySelector('#all').addEventListener('click', () => {
  [...kitItems, ...options].forEach((option) => { option.checked = true; });
  kitStatus.textContent = '';
  renderQuote();
});
form.querySelector('#reset').addEventListener('click', () => {
  const baseItem = kitItems.find((item) => item.checked);
  kitItems.forEach((item) => { item.checked = item === baseItem; });
  options.forEach((option) => { option.checked = false; });
  kitStatus.textContent = '';
  renderQuote();
});
function quoteLines() {
  const items = [...selected.children].map((item) => `• ${item.textContent}`);
  return [...items, `Итого: ${total.value}`];
}

form.querySelector('#copy').addEventListener('click', async () => {
  const message = ['МСК × Мария Шевчун', ...quoteLines()].join('\n');
  try {
    await navigator.clipboard.writeText(message);
    fallback.hidden = true;
    status.textContent = 'Состав и стоимость скопированы.';
  } catch {
    fallback.value = message;
    fallback.hidden = false;
    fallback.focus();
    fallback.select();
    status.textContent = 'Текст выделен. Скопируйте его вручную.';
  }
});
const discussion = document.querySelector('#discussion');
const discussionMessage = document.querySelector('#discussion-message');
const discussionStatus = document.querySelector('#discussion-status');

const discussButton = form.querySelector('#discuss');

discussButton.addEventListener('click', () => {
  const message = ['Мария, привет! Хочу обсудить такой комплект для МСК:', ...quoteLines()].join('\n');
  const username = discussButton.dataset.telegramUsername.trim().replace(/^@/, '');
  if (/^[a-zA-Z0-9_]+$/.test(username)) {
    const chat = new URL(`https://t.me/${username}`);
    chat.searchParams.set('text', message);
    window.location.assign(chat.href);
    return;
  }

  discussionMessage.value = message;
  discussionStatus.textContent = '';
  discussion.showModal();
});

document.querySelector('#copy-discussion').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(discussionMessage.value);
    discussionStatus.textContent = 'Сообщение скопировано.';
  } catch {
    discussionMessage.focus();
    discussionMessage.select();
    discussionStatus.textContent = 'Текст выделен. Скопируйте его вручную.';
  }
});

renderQuote();
