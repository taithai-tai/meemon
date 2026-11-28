function setupTarotDeck(deck) {
  let tabStop = 0;
  const arrows = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 };

  function setSelected(card, selected) {
    card.classList.toggle('selected', selected);
    card.setAttribute('aria-pressed', String(selected));
  }

  deck.addEventListener('focusin', (event) => {
    const card = event.target;
    if (!card.matches('button.card')) return;

    deck.querySelector('[tabindex="0"]')?.setAttribute('tabindex', '-1');
    card.tabIndex = 0;
    tabStop = Number(card.dataset.position);
  });

  deck.addEventListener('keydown', (event) => {
    const step = arrows[event.key];
    if (!step || !event.target.matches('button.card')) return;

    event.preventDefault();
    const cards = deck.children;
    cards[(tabStop + step + cards.length) % cards.length].focus({ preventScroll: true });
  });

  function createCard(position, selected) {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'card';
    card.tabIndex = position === tabStop ? 0 : -1;
    card.dataset.position = position;
    card.setAttribute('aria-label', `ไพ่ใบที่ ${position + 1}`);
    setSelected(card, selected);
    return card;
  }

  return { createCard, setSelected };
}
