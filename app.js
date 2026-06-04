document.addEventListener('DOMContentLoaded', ()=>{
  let cards = [];
  let idx = 0;
  const card = document.getElementById('card');
  const wordEl = document.getElementById('word');
  const meaningEl = document.getElementById('meaning');
  const posEl = document.getElementById('pos');
  const exampleEl = document.getElementById('example');
  const rootEl = document.getElementById('root');
  const nextBtn = document.getElementById('next');
  const prevBtn = document.getElementById('prev');

  async function fetchCards() {
    const response = await fetch('/api/cards');
    if (!response.ok) {
      wordEl.textContent = '載入失敗';
      return;
    }
    cards = await response.json();
    idx = 0;
    render();
  }

  function render(){
    if (!cards.length) {
      wordEl.textContent = '沒有資料';
      meaningEl.textContent = '';
      posEl.textContent = '';
      exampleEl.textContent = '';
      rootEl.textContent = '';
      return;
    }
    const w = cards[idx];
    wordEl.textContent = w.word;
    meaningEl.textContent = w.meaning;
    posEl.textContent = w.pos;
    exampleEl.textContent = '例句：' + w.example;
    rootEl.textContent = '字根分析：' + w.root;
    card.classList.remove('flipped');
  }

  function showNext(){ if (!cards.length) return; idx = (idx+1) % cards.length; render(); }
  function showPrev(){ if (!cards.length) return; idx = (idx-1+cards.length) % cards.length; render(); }

  card.addEventListener('click', ()=>{ card.classList.toggle('flipped'); });
  nextBtn.addEventListener('click', (e)=>{ e.stopPropagation(); showNext(); });
  prevBtn.addEventListener('click', (e)=>{ e.stopPropagation(); showPrev(); });

  document.addEventListener('keydown', (e)=>{
    if(e.code === 'ArrowRight') showNext();
    if(e.code === 'ArrowLeft') showPrev();
    if(e.code === 'Space' || e.code === 'Enter'){ e.preventDefault(); card.classList.toggle('flipped'); }
  });

  fetchCards();
});
