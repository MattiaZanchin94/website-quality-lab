// Finestra «Che cos'è la OWASP Top 10»: si apre dai link con classe mz-owasp.
// Senza JavaScript il link porta direttamente al sito OWASP.
document.addEventListener('DOMContentLoaded', function () {
  var links = document.querySelectorAll('a.mz-owasp');
  if (!links.length || typeof HTMLDialogElement === 'undefined') return;
  var en = document.documentElement.lang.toLowerCase().indexOf('en') === 0;
  var t = en ? {
    title: 'What is the OWASP Top 10?',
    text: [
      'OWASP is a non-profit foundation that works to make software more secure. Its materials are free and open to everyone.',
      'The Top 10 is its list of the ten most critical security risks for web applications. It is updated every few years.',
      'Each risk has a code. A01, for example, is about people who manage to see or change data that is not theirs.'
    ],
    note: 'The current edition is from 2025. The codes in my case study follow the 2021 edition.',
    go: 'Go to the OWASP website', tab: ' (opens in a new tab)', close: 'Close'
  } : {
    title: 'Che cos\u2019è la OWASP Top 10?',
    text: [
      'OWASP è una fondazione senza scopo di lucro che lavora per rendere il software più sicuro. I suoi materiali sono gratuiti e aperti a tutti.',
      'La Top 10 è la sua lista dei dieci rischi più critici per la sicurezza delle applicazioni web. Viene aggiornata ogni pochi anni.',
      'Ogni rischio ha un codice. A01, per esempio, riguarda chi riesce a vedere o modificare dati che non sono suoi.'
    ],
    note: 'L\u2019edizione attuale è del 2025. I codici del mio case study seguono quella del 2021.',
    go: 'Vai al sito OWASP', tab: ' (in inglese, si apre in una nuova scheda)', close: 'Chiudi'
  };

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  }

  var d = el('dialog', 'mz-owasp-dialog');
  // TranslatePress altrimenti svuota i testi aggiunti dopo il caricamento.
  d.setAttribute('data-no-translation', '');
  d.setAttribute('aria-labelledby', 'mz-owasp-title');
  var box = el('div', 'mz-owasp-box');
  var h = el('h2', '', t.title);
  h.id = 'mz-owasp-title';
  h.tabIndex = -1;
  h.setAttribute('autofocus', '');
  box.appendChild(h);
  t.text.forEach(function (p) { box.appendChild(el('p', '', p)); });
  box.appendChild(el('p', 'mz-owasp-note', t.note));
  var actions = el('div', 'mz-owasp-actions');
  var go = el('a', 'mz-owasp-go', t.go);
  go.href = 'https://owasp.org/projects/top-ten';
  go.target = '_blank';
  go.rel = 'noopener noreferrer';
  go.appendChild(el('span', 'screen-reader-text', t.tab));
  var close = el('button', 'mz-owasp-close', t.close);
  close.type = 'button';
  actions.appendChild(go);
  actions.appendChild(close);
  box.appendChild(actions);
  d.appendChild(box);
  document.body.appendChild(d);

  close.addEventListener('click', function () { d.close(); });
  // Un clic fuori dal riquadro chiude la finestra; Esc funziona già da solo.
  d.addEventListener('click', function (e) { if (e.target === d) d.close(); });

  links.forEach(function (a) {
    a.setAttribute('role', 'button');
    a.setAttribute('aria-haspopup', 'dialog');
    a.addEventListener('click', function (e) {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      // Safari non dà il focus ai link cliccati: senza, alla chiusura non tornerebbe qui.
      a.focus({ preventScroll: true });
      d.showModal();
    });
    a.addEventListener('keydown', function (e) {
      if (e.key === ' ') { e.preventDefault(); a.click(); }
    });
  });
});
