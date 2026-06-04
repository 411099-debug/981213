document.addEventListener('DOMContentLoaded', () => {
  const cardList = document.getElementById('cardList');
  const form = document.getElementById('editForm');
  const message = document.getElementById('message');
  const createNew = document.getElementById('createNew');
  const deleteButton = document.getElementById('deleteButton');

  let cards = [];
  let activeId = null;

  function showMessage(text, type='success') {
    message.textContent = text;
    message.className = 'message ' + type;
    setTimeout(() => { message.textContent = ''; }, 2500);
  }

  async function fetchCards() {
    const response = await fetch('/api/cards');
    cards = await response.json();
    renderList();
  }

  function renderList() {
    cardList.innerHTML = '';
    cards.forEach(card => {
      const li = document.createElement('li');
      li.textContent = `${card.word} (${card.pos})`;
      li.dataset.id = card.id;
      li.className = card.id === activeId ? 'active' : '';
      li.addEventListener('click', () => selectCard(card.id));
      cardList.appendChild(li);
    });
  }

  function populateForm(card) {
    activeId = card.id;
    form.word.value = card.word;
    form.pos.value = card.pos;
    form.meaning.value = card.meaning;
    form.example.value = card.example;
    form.root.value = card.root;
    renderList();
  }

  async function selectCard(id) {
    const response = await fetch(`/api/cards/${id}`);
    if (!response.ok) return showMessage('載入失敗', 'error');
    const card = await response.json();
    populateForm(card);
  }

  async function saveCard(data) {
    const method = activeId ? 'PUT' : 'POST';
    const url = activeId ? `/api/cards/${activeId}` : '/api/cards';
    const response = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      showMessage('儲存失敗', 'error');
      return;
    }

    const saved = await response.json();
    showMessage('儲存成功');
    activeId = saved.id;
    await fetchCards();
    renderList();
  }

  async function deleteCard() {
    if (!activeId) return showMessage('請先選擇單字', 'error');
    const response = await fetch(`/api/cards/${activeId}`, { method: 'DELETE' });
    if (!response.ok) return showMessage('刪除失敗', 'error');
    showMessage('已刪除');
    activeId = null;
    form.reset();
    await fetchCards();
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const data = {
      word: form.word.value.trim(),
      pos: form.pos.value.trim(),
      meaning: form.meaning.value.trim(),
      example: form.example.value.trim(),
      root: form.root.value.trim(),
    };
    if (!data.word) {
      return showMessage('請輸入英文單字', 'error');
    }
    await saveCard(data);
  });

  createNew.addEventListener('click', () => {
    activeId = null;
    form.reset();
    renderList();
  });

  deleteButton.addEventListener('click', async () => {
    if (confirm('確定要刪除這個單字嗎？')) {
      await deleteCard();
    }
  });

  fetchCards();
});
