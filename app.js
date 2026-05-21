document.addEventListener('DOMContentLoaded', ()=>{
  const words = [
    {
      word: 'abate',
      pos: 'v.',
      meaning: '(使)減輕、減少',
      example: 'The storm suddenly abated and the skies cleared.',
      root: '來自拉丁語 ab- (away) + -ate (使...) → 減弱'
    },
    {
      word: 'brevity',
      pos: 'n.',
      meaning: '簡短、簡潔',
      example: 'Brevity is the soul of wit.',
      root: '來自拉丁語 brevis (短)'
    },
    {
      word: 'elucidate',
      pos: 'v.',
      meaning: '闡明、說明清楚',
      example: 'The professor elucidated the complex theory with simple diagrams.',
      root: 'e- (out) + lucid (清楚) → 使清楚'
    }
  ];

  let idx = 0;
  const card = document.getElementById('card');
  const wordEl = document.getElementById('word');
  const meaningEl = document.getElementById('meaning');
  const posEl = document.getElementById('pos');
  const exampleEl = document.getElementById('example');
  const rootEl = document.getElementById('root');
  const nextBtn = document.getElementById('next');
  const prevBtn = document.getElementById('prev');

  function render(){
    const w = words[idx];
    wordEl.textContent = w.word;
    meaningEl.textContent = w.meaning;
    posEl.textContent = w.pos;
    exampleEl.textContent = '例句：' + w.example;
    rootEl.textContent = '字根分析：' + w.root;
  }

  function showNext(){ idx = (idx+1) % words.length; card.classList.remove('flipped'); render(); }
  function showPrev(){ idx = (idx-1+words.length) % words.length; card.classList.remove('flipped'); render(); }

  card.addEventListener('click', ()=>{ card.classList.toggle('flipped'); });
  nextBtn.addEventListener('click', (e)=>{ e.stopPropagation(); showNext(); });
  prevBtn.addEventListener('click', (e)=>{ e.stopPropagation(); showPrev(); });

  // 鍵盤支援：左右切換、空白翻面
  document.addEventListener('keydown', (e)=>{
    if(e.code === 'ArrowRight') showNext();
    if(e.code === 'ArrowLeft') showPrev();
    if(e.code === 'Space' || e.code === 'Enter'){ e.preventDefault(); card.classList.toggle('flipped'); }
  });

  render();
});
