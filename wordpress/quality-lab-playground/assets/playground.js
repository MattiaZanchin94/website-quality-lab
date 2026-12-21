/* Quality Lab Playground – spiega cosa fa il progetto, mostra i risultati dei test e permette di avviarli. */
(function () {
  "use strict";

  const cfg = window.QLP_CONFIG;
  const root = document.getElementById("qlp-root");
  if (!cfg || !root) return;

  const POLL_MS = 5000;
  const MAX_WAIT_MS = 8 * 60 * 1000;

  /* ---------- Lingua ---------- */

  // TranslatePress imposta <html lang="en-GB"> nella versione /en/ del sito.
  const LANG = (document.documentElement.lang || "it").toLowerCase().startsWith("en") ? "en" : "it";

  const plural = (n, one, many) => (n === 1 ? one : many);

  const TEXTS = {
    it: {
      loadError: "Al momento non è possibile caricare i risultati. Riprova tra poco.",
      // Apertura: prima si capisce cosa fa il progetto, poi lo si usa.
      eyebrow: "Playground",
      title: "Un tester automatico prova il mio sito, ogni ora.",
      lead: "Ho scritto dei test che fanno quello che faresti tu: aprono le pagine, usano il menu, scelgono i cookie. Partono da soli ogni ora e qui ti mostrano cosa trovano. Poi puoi farli partire tu.",
      howTitle: "Cosa fa questo progetto",
      how: [
        ["Partono da soli, ogni ora", "Senza che io tocchi niente. Girano su computer nel cloud, non sul tuo dispositivo."],
        ["Si comportano come un visitatore", "Aprono le pagine, usano il menu, rifiutano i cookie. Su 9 tra computer, telefoni e tablet."],
        ["Ti mostrano cosa trovano", "I risultati veri, anche quando qualcosa non va. E qui sotto puoi farli ripartire tu."],
      ],
      // Riquadro "Adesso": il sito funziona in questo momento?
      now: "Adesso",
      live: "In diretta",
      siteOk: "Il sito funziona",
      siteKo: (n) => `${n} ${plural(n, "controllo non superato", "controlli non superati")}`,
      siteUnverified: "Non verificabile al momento",
      score: (passed, verified) => `${passed} su ${verified} ${plural(verified, "controllo superato", "controlli superati")}, nei 5 campetti.`,
      restOk: (passed, verified) => `Tutto il resto funziona: ${passed} su ${verified}.`,
      failedList: (items) => `Non passa ${items}.`,
      failedItem: (title, where) => `«${title}»${where ? ` su ${where}` : ""}`,
      and: " e ",
      more: (n) => ` e altri ${n}`,
      brokenNote: (n) => `${n} ${plural(n, "errore", "errori")} nel test, non nel sito: va corretto il test.`,
      skippedNote: (n) => `${n} ${plural(n, "controllo non verificabile", "controlli non verificabili")}: l'hosting ha bloccato il test, non conta.`,
      unverifiedDetail: "L'hosting ha bloccato i test con un CAPTCHA: non è un errore del sito.",
      lastRun: (ago, time, by) => `Ultimo giro: ${ago}, alle ${time}, avviato da ${by}.`,
      nextRun: (time) => `Il prossimo parte da solo verso le ${time}.`,
      triggers: {
        schedule: "il giro automatico di ogni ora",
        push: "un aggiornamento del codice",
        website: "un visitatore del sito",
        manual: "Mattia, a mano",
        local: "un'esecuzione locale",
      },
      // Test in corso.
      running: (done, total) => `Test in corso: ${done} di ${total}`,
      runningTitle: "Test in corso",
      checking: (title, where) => `Ora sta controllando «${title}»${where ? ` su ${where}` : ""}.`,
      phases: {
        arrive: "Richiesta arrivata: i test stanno per partire.",
        bench: "In coda: c'è un'altra prova in corso, questa parte subito dopo.",
        setup: "Si accendono i browser che faranno i test. Di solito ci vuole circa un minuto.",
        between: "Il prossimo controllo sta per partire.",
        publish: "Test finiti: i risultati arrivano su questa pagina. Ancora qualche secondo.",
      },
      runningWhere: (court) => `Campetto ${court}.`,
      lastScore: (passed, verified) => `Ultimo risultato: ${passed} su ${verified} superati.`,
      progressLabel: "Avanzamento dei test",
      // "Prova tu": il pulsante agisce sul campetto scelto.
      tryTitle: "Prova tu",
      tryChoice: (court) => `Campetto scelto: ${court}. Puoi cambiarlo qui sotto.`,
      runNow: "Fai partire i test",
      runBusy: "Test in corso…",
      runAgainIn: (min) => `Di nuovo tra ${min} min`,
      runOwnerOnly: "Li avvia solo Mattia",
      runNote: (min, pause) =>
        `Durano circa ${min} ${plural(min, "minuto", "minuti")} e li segui qui in diretta. Poi si può ripartire dopo ${pause} minuti, uguale per tutti, perché il sito non si affatichi.`,
      busyNote: "C'è già una prova in corso: la segui qui in diretta. Quando finisce, puoi farli ripartire tu.",
      cooldownNote: (min, pause) =>
        `Una prova ogni ${pause} minuti, uguale per tutti i visitatori: puoi farli ripartire tra ${min} ${plural(min, "minuto", "minuti")}. Intanto guarda i risultati dell'ultima.`,
      ownerOnly: "Per tutelare il sito, i controlli di sicurezza li avvio solo io, di tanto in tanto. Qui sotto trovi i risultati dell'ultima verifica, con la data.",
      msgFollowing: "Qualcuno ti ha preceduto: c'è già una prova in corso e la segui qui in diretta.",
      msgCooldown: (min) => `Puoi farli ripartire tra ${min} ${plural(min, "minuto", "minuti")}.`,
      msgError: "Non è stato possibile avviare i test. Riprova più tardi.",
      msgSlow: "I test stanno richiedendo più del previsto. Ricarica la pagina tra qualche minuto.",
      msgDone: "Fatto! Ecco i risultati appena arrivati.",
      msgDoneKo: "Test finiti: qualche controllo non è andato a buon fine.",
      // I campetti.
      courtsTitle: "Cosa controllo",
      courtsIntro: "Cinque campetti, ognuno con i suoi controlli. Scegline uno per vedere il dettaglio.",
      courtsLabel: "Scegli il campetto",
      areas: { functional: "Funzionalità", seo: "SEO", marketing: "Marketing", accessibility: "Accessibilità", security: "Sicurezza" },
      areaDesc: {
        functional: "Il sito si apre, i menu portano alle pagine giuste, i cookie rispettano la tua scelta.",
        seo: "Titoli, descrizioni e indirizzi delle pagine sono pronti per Google e per i social.",
        marketing: "Le visite si misurano solo con il consenso, le campagne portano dove devono, i contatti sono a portata.",
        accessibility: "10 regole essenziali WCAG 2.2 AA: il sito si usa anche con la tastiera e i lettori di schermo.",
        security: "Connessione sicura e protezioni di base, verificate senza attaccare il sito. Li avvio solo io.",
      },
      where: {
        functional: "Su computer, telefoni e tablet",
        court: "Su Chrome",
        security: "Su Chrome, solo a mano",
      },
      lastCheck: (ago) => `Ultimo controllo: ${ago}`,
      badge: {
        passed: (passed, verified) => `${passed} su ${verified} superati`,
        failed: (n) => `${n} non ${plural(n, "superato", "superati")}`,
        broken: (n) => `${n} ${plural(n, "errore", "errori")} nel test`,
        skipped: "Non verificabile",
        running: "In corso",
      },
      // Dettaglio del campetto scelto.
      detailTitle: (court) => `${court}, controllo per controllo`,
      detailFunctional: {
        desktop: "Ogni controllo gira su 4 browser per computer: Chrome, Edge, Firefox e Safari. «Bloccante» vuol dire che, se non passa, il sito o una sua funzione principale non si usa.",
        mobile: "Ogni controllo gira su telefoni e tablet emulati: iPhone, Android, iPad e Galaxy Fold. Non sono dispositivi veri, ma hanno lo stesso schermo, tocco e motore del browser.",
      },
      detailCourt: {
        seo: "I segnali di base che Google e i social leggono su ogni pagina chiave: titolo, descrizione, lingua, indirizzo canonico e anteprima. Sono uguali per tutti i browser, quindi si verificano una volta, con Chrome.",
        marketing: "Misurazione delle visite solo con il consenso, campagne con parametri UTM, contatti, anteprime social e velocità da telefono. Le visite dei test non finiscono mai nelle statistiche. Si verificano una volta, con Chrome.",
        accessibility: "Le 10 regole essenziali delle linee guida WCAG 2.2 (livello AA) su ogni pagina chiave. Sono la base: nessun test automatico sostituisce una prova con tastiera e lettore di schermo. Si verificano una volta, con Chrome.",
        security: "Connessione sicura, certificato valido e impostazioni di protezione. Sono uguali per tutti i browser, quindi si verificano una volta, con Chrome.",
      },
      devicesLabel: "Scegli dove vedere i risultati",
      sections: { desktop: "Computer", mobile: "Telefoni e tablet" },
      priority: { blocker: "Bloccante", major: "Importante" },
      priorityHint: {
        blocker: "Se non passa, il sito o una sua funzione principale non si usa.",
        major: "Va sistemato, ma il sito si usa lo stesso.",
      },
      result: {
        passed: (n, unit) => (n > 1 ? `Superato su ${n} ${unit}` : "Superato"),
        failed: "Non superato",
        broken: "Errore nel test",
        skipped: "Non verificabile",
        running: "In corso",
        pending: "In attesa",
      },
      units: { desktop: "browser", mobile: "dispositivi" },
      why: "Perché conta",
      noResults: "Nessun risultato ancora per questo campetto.",
      variantNames: { chromium: "computer", msedge: "computer", firefox: "computer", webkit: "computer", iphone: "iPhone", android: "Android", fold: "Galaxy Fold chiuso", ipad: "iPad verticale", ipadland: "iPad orizzontale" },
      failedOn: (names) => `non superato su: ${names}`,
      engines: {
        chromium: "Google Chrome per computer",
        msedge: "Microsoft Edge per computer",
        firefox: "Firefox per computer",
        webkit: "Safari per computer",
        iphone: "iPhone 15 emulato, con il motore di Safari",
        android: "Pixel 7 (Android) emulato, con il motore di Chrome",
        ipad: "iPad Pro 11 emulato, in verticale e in orizzontale",
        fold: "Galaxy Z Fold 7 chiuso emulato; solo nei giri automatici",
      },
      // Come leggere i risultati.
      readTitle: "Come leggere i risultati",
      states: {
        passed: ["Superato", "Il sito fa quello che deve."],
        failed: ["Non superato", "C'è un problema sul sito: lo sistemo io."],
        broken: ["Errore nel test", "Il problema è nel test, non nel sito: va corretto il test."],
        skipped: ["Non verificabile", "L'hosting ha bloccato il controllo. Non conta, né a favore né contro."],
      },
      other: "Altro",
    },
    en: {
      loadError: "Results can't be loaded right now. Please try again shortly.",
      eyebrow: "Playground",
      title: "An automated tester checks my website, every hour.",
      lead: "I wrote tests that do what you would do: they open the pages, use the menu, make a cookie choice. They start on their own every hour and show here what they find. Then you can start them yourself.",
      howTitle: "What this project does",
      how: [
        ["They start on their own, every hour", "Without me touching anything. They run on computers in the cloud, not on your device."],
        ["They behave like a visitor", "They open the pages, use the menu, reject cookies. On 9 computers, phones and tablets."],
        ["They show you what they find", "The real results, even when something goes wrong. And below you can start them again yourself."],
      ],
      now: "Right now",
      live: "Live",
      siteOk: "The site works",
      siteKo: (n) => `${n} ${plural(n, "check not passed", "checks not passed")}`,
      siteUnverified: "Can't be verified right now",
      score: (passed, verified) => `${passed} of ${verified} ${plural(verified, "check passed", "checks passed")}, across the 5 courts.`,
      restOk: (passed, verified) => `Everything else works: ${passed} of ${verified}.`,
      failedList: (items) => `Not passing: ${items}.`,
      failedItem: (title, where) => `“${title}”${where ? ` on ${where}` : ""}`,
      and: " and ",
      more: (n) => ` and ${n} more`,
      brokenNote: (n) => `${n} ${plural(n, "error", "errors")} in the test, not in the site: the test needs fixing.`,
      skippedNote: (n) => `${n} ${plural(n, "check", "checks")} couldn't be verified: the hosting blocked the test, it doesn't count.`,
      unverifiedDetail: "The hosting blocked the tests with a CAPTCHA: it's not a site error.",
      lastRun: (ago, time, by) => `Last run: ${ago}, at ${time}, started by ${by}.`,
      nextRun: (time) => `The next one starts on its own around ${time}.`,
      triggers: {
        schedule: "the hourly automatic run",
        push: "a code update",
        website: "a site visitor",
        manual: "Mattia, by hand",
        local: "a local run",
      },
      running: (done, total) => `Tests running: ${done} of ${total}`,
      runningTitle: "Tests running",
      checking: (title, where) => `Now checking “${title}”${where ? ` on ${where}` : ""}.`,
      phases: {
        arrive: "Request received: the tests are about to start.",
        bench: "Queued: another run is in progress, this one starts right after.",
        setup: "Starting the browsers that will run the tests. It usually takes about a minute.",
        between: "The next check is about to start.",
        publish: "Tests done: the results are on their way to this page. A few more seconds.",
      },
      runningWhere: (court) => `${court} court.`,
      lastScore: (passed, verified) => `Last result: ${passed} of ${verified} passed.`,
      progressLabel: "Test progress",
      tryTitle: "Try it",
      tryChoice: (court) => `Chosen court: ${court}. You can change it below.`,
      runNow: "Start the tests",
      runBusy: "Tests running…",
      runAgainIn: (min) => `Again in ${min} min`,
      runOwnerOnly: "Only Mattia starts these",
      runNote: (min, pause) =>
        `They take about ${min} ${plural(min, "minute", "minutes")} and you follow them here live. Then they can start again after ${pause} minutes, the same for everyone, so the site doesn't get tired.`,
      busyNote: "A run is already in progress: you can follow it here live. When it ends, you can start them yourself.",
      cooldownNote: (min, pause) =>
        `One run every ${pause} minutes, the same for every visitor: you can start them again in ${min} ${plural(min, "minute", "minutes")}. Meanwhile, have a look at the last results.`,
      ownerOnly: "To protect the site, I start the security checks myself, now and then. Below you'll find the results of the latest check, with its date.",
      msgFollowing: "Someone beat you to it: a run is already in progress and you can follow it here live.",
      msgCooldown: (min) => `You can start them again in ${min} ${plural(min, "minute", "minutes")}.`,
      msgError: "The tests couldn't be started. Please try again later.",
      msgSlow: "The tests are taking longer than expected. Reload the page in a few minutes.",
      msgDone: "Done! Here are the fresh results.",
      msgDoneKo: "Tests done: some checks didn't pass.",
      courtsTitle: "What I check",
      courtsIntro: "Five courts, each with its own checks. Pick one to see the details.",
      courtsLabel: "Choose the court",
      areas: { functional: "Functionality", seo: "SEO", marketing: "Marketing", accessibility: "Accessibility", security: "Security" },
      areaDesc: {
        functional: "The site opens, the menus lead to the right pages, cookies respect your choice.",
        seo: "Page titles, descriptions and addresses are ready for Google and social networks.",
        marketing: "Visits are measured only with consent, campaigns land where they should, contacts are at hand.",
        accessibility: "10 essential WCAG 2.2 AA rules: the site works with a keyboard and screen readers too.",
        security: "Secure connection and basic protections, checked without attacking the site. Only I start these.",
      },
      where: {
        functional: "On computers, phones and tablets",
        court: "On Chrome",
        security: "On Chrome, by hand only",
      },
      lastCheck: (ago) => `Last check: ${ago}`,
      badge: {
        passed: (passed, verified) => `${passed} of ${verified} passed`,
        failed: (n) => `${n} not passed`,
        broken: (n) => `${n} test ${plural(n, "error", "errors")}`,
        skipped: "Can't be verified",
        running: "Running",
      },
      detailTitle: (court) => `${court}, check by check`,
      detailFunctional: {
        desktop: "Every check runs on 4 desktop browsers: Chrome, Edge, Firefox and Safari. “Blocking” means that, if it fails, the site or one of its main functions can't be used.",
        mobile: "Every check runs on emulated phones and tablets: iPhone, Android, iPad and Galaxy Fold. They're not real devices, but they have the same screen, touch and browser engine.",
      },
      detailCourt: {
        seo: "The basic signals Google and social networks read on every key page: title, description, language, canonical address and preview. They're the same in every browser, so they're checked once, with Chrome.",
        marketing: "Visit measurement only with consent, UTM campaign parameters, contacts, social previews and speed on phones. The tests' visits never end up in the statistics. Checked once, with Chrome.",
        accessibility: "The 10 essential rules of the WCAG 2.2 guidelines (level AA) on every key page. They're the basics: no automated test replaces trying the site with a keyboard and a screen reader. Checked once, with Chrome.",
        security: "Secure connection, valid certificate and protection settings. They're the same in every browser, so they're checked once, with Chrome.",
      },
      devicesLabel: "Choose where to see the results",
      sections: { desktop: "Computers", mobile: "Phones and tablets" },
      priority: { blocker: "Blocking", major: "Important" },
      priorityHint: {
        blocker: "If it fails, the site or one of its main functions can't be used.",
        major: "It needs fixing, but the site still works.",
      },
      result: {
        passed: (n, unit) => (n > 1 ? `Passed on ${n} ${unit}` : "Passed"),
        failed: "Not passed",
        broken: "Test error",
        skipped: "Can't be verified",
        running: "Running",
        pending: "Waiting",
      },
      units: { desktop: "browsers", mobile: "devices" },
      why: "Why it matters",
      noResults: "No results yet for this court.",
      variantNames: { chromium: "computer", msedge: "computer", firefox: "computer", webkit: "computer", iphone: "iPhone", android: "Android", fold: "folded Galaxy Fold", ipad: "iPad portrait", ipadland: "iPad landscape" },
      failedOn: (names) => `not passed on: ${names}`,
      engines: {
        chromium: "Google Chrome for desktop",
        msedge: "Microsoft Edge for desktop",
        firefox: "Firefox for desktop",
        webkit: "Safari for desktop",
        iphone: "Emulated iPhone 15, with Safari's engine",
        android: "Emulated Pixel 7 (Android), with Chrome's engine",
        ipad: "Emulated iPad Pro 11, portrait and landscape",
        fold: "Emulated folded Galaxy Z Fold 7; automatic runs only",
      },
      readTitle: "How to read the results",
      states: {
        passed: ["Passed", "The site does what it should."],
        failed: ["Not passed", "There's a problem on the site: I fix it."],
        broken: ["Test error", "The problem is in the test, not in the site: the test needs fixing."],
        skipped: ["Can't be verified", "The hosting blocked the check. It doesn't count, either way."],
      },
      other: "Other",
    },
  };
  const T = TEXTS[LANG];

  /* ---------- Icone ---------- */

  // Icone dei campetti disegnate a mano (Figma «Playground · Nuovo design»): tratto del colore del testo.
  const ICON_PATHS = {
    functional: [
      ["M19.5 79.5C20.1 58.5 19.2 36 19.8 14.25C36 13.65 54 14.4 70.5 13.95C69.9 36 70.95 58.5 70.35 79.5H63.75", 1.8],
      ["M21 16.5L46.5 26.1C46.05 45 47.1 66 46.5 84.75L21 76.2C21.45 55.5 20.55 36 21 16.5Z", 1.8],
      ["M40.95 46.05L41.1 51.75M41.1 48.75C44.85 48.3 48.6 49.2 52.5 48.45", 1.8],
      ["M51.45 48.75C48.9 52.8 51.45 56.55 54.9 56.4C57.75 55.95 57.45 51.9 54 51", 1.4],
      ["M54.45 66.9C47.85 63.9 51 56.85 61.2 55.2C63.6 62.7 60.6 67.5 54.45 66.9Z", 1.7],
      ["M57.9 59.55C55.5 61.8 54.3 64.35 54.45 67.5L54.75 78.75L60.75 78.45M54.75 73.65L58.95 73.5", 1.5],
    ],
    seo: [
      ["M44.25 18.75L44.7 11.25C47.3 10.55 49.9 10.6 52.5 11.4L52.35 18.45M44.4 38.4L44.25 44.1M52.2 38.85L52.05 44.4M44.1 64.2L43.5 84.9C46.3 85.7 49.05 85.75 51.75 85.05L51.9 63.75", 1.8],
      ["M19.8 19.5C34.1 18.7 48.9 18.4 64.2 18.6L80.4 28.65L64.95 39.15C49.85 38.45 34.9 38.2 20.1 38.4C19.5 32.3 19.4 26 19.8 19.5Z", 1.8],
      ["M27.45 26.1C35.15 25.5 42.7 25.4 50.1 25.8M54.45 32.55L64.65 32.7", 1.2],
      ["M29.1 43.8C43.4 44.1 57.85 44.5 72.45 45L72 63C58.2 63.3 43.85 63.8 28.95 64.5L13.5 54.45L29.1 43.8Z", 1.8],
      ["M31.5 51.6C36.8 52.2 42.05 52.3 47.25 51.9M51.75 57.45C56.25 56.95 60.75 56.85 65.25 57.15", 1.2],
    ],
    marketing: [
      ["M48 45C47.1 38.4 49.05 31.8 47.7 25.8", 1.8],
      ["M47.85 32.85C38.4 33.3 31.05 27.6 30.3 18.6C39.6 18.15 47.55 22.95 47.85 32.85Z", 1.8],
      ["M48.15 26.7C48.75 18.15 55.35 12.9 65.25 12C64.8 21.45 58.05 27.6 48.15 26.7Z", 1.8],
      ["M55.65 40.05L69.9 43.65L68.25 82.2C54.85 83.5 41.45 83.6 28.05 82.5L25.8 43.8L38.85 39.9M25.8 43.8C40.3 47.4 55 47.35 69.9 43.65", 1.8],
      ["M44.7 58.8C38.55 59.4 35.7 65.55 37.65 69.45C39.6 73.5 46.05 71.1 47.55 66.45C48.45 63.6 47.85 60.6 44.7 58.8Z", 1.8],
      ["M53.85 74.4L59.4 74.55L60 54.45H56.4M55.95 67.8L59.55 67.95M54.3 61.35L59.85 61.5", 1.6],
    ],
    accessibility: [
      ["M65.55 32.1C66.15 42.3 58.65 50.7 48.45 51C38.7 51.45 30.3 44.1 30 34.05C29.55 24.15 37.2 15.75 47.1 15.3C57.3 14.85 65.25 22.35 65.55 32.1Z", 1.8],
      ["M58.2 48.15L68.55 61.95C69.9 63.75 72.15 63.75 73.5 62.4C74.85 61.2 74.85 59.4 73.5 57.75L62.4 44.4", 1.8],
      ["M7.5 44.25L15.9 41.1C18.9 40.05 20.85 36.9 23.7 35.4L27 33.75C28.5 33 30.15 33.6 30.3 35.25C30.6 37.35 28.2 39.6 26.55 41.55L25.05 43.65", 1.8],
      ["M7.5 60.3L16.95 58.2C23.55 61.8 28.65 60.9 34.2 58.05L43.8 52.8C45.6 51.75 45 49.5 43.05 49.2C41.1 48.75 37.8 50.1 34.65 51.3C31.2 52.65 27.45 52.05 24.6 50.7", 1.8],
      ["M88.5 65.25L82.95 60.6C81.45 56.4 79.8 52.8 77.25 51.15L70.65 47.55C68.55 46.5 67.05 48.3 67.95 50.1L72.75 56.7", 1.8],
      ["M88.5 80.25L80.1 75.3C74.25 76.05 69.9 73.65 65.85 69.6L57.6 61.5C55.8 59.7 56.7 57.45 58.65 57.15C60.3 56.85 61.8 58.65 63.75 60.45L67.8 64.5C69.45 66 71.7 66.6 73.65 65.7", 1.8],
    ],
    security: [
      ["M70.5 66C78 58.5 81 49.5 78 37.5C75 24 64.5 15 49.5 15.75C33 15 19.5 27 17.25 42C14.25 58.5 22.5 73.5 37.5 78C51 82.5 64.5 76.5 79.5 78C78 73.5 74.25 69 70.5 66Z", 2.5],
      ["M70.5 66C61.5 73.5 46.5 73.5 36 64.5C26.25 56.25 27 40.5 36 33C44.25 25.5 57 27 63 35.25C69 43.5 65.25 54 57 57C50.25 60 42 55.5 42 48.75C41.25 43.5 46.5 40.5 50.25 42.75", 2.5],
    ],
  };
  const courtIcon = (area, size = 48) =>
    `<svg class="qlp-icon" width="${size}" height="${size}" viewBox="0 0 96 96" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICON_PATHS[area]
      .map(([d, w]) => `<path d="${d}" stroke-width="${w}"/>`)
      .join("")}</svg>`;

  /* ---------- Campetti, dispositivi e stato ---------- */

  // L'ordine dei campetti nella pagina.
  const AREAS = ["functional", "seo", "marketing", "accessibility", "security"];
  const COURT_AREAS = ["seo", "marketing", "accessibility", "security"]; // un solo browser: Chrome
  const GAME_MINUTES = { functional: 3, seo: 1, marketing: 2, accessibility: 2, security: 1 }; // durata tipica, per le spiegazioni

  // Funzionalità gira su due gruppi di configurazioni: browser per computer e dispositivi emulati.
  // Ogni voce raggruppa una o più configurazioni di summary.json (l'iPad comprende verticale e orizzontale).
  const SECTIONS = {
    desktop: {
      names: { chromium: "Chrome", msedge: "Edge", firefox: "Firefox", webkit: "Safari" },
      families: { chromium: ["chromium"], msedge: ["msedge"], firefox: ["firefox"], webkit: ["webkit"] },
    },
    mobile: {
      names: { iphone: "iPhone", android: "Android", ipad: "iPad", fold: "Galaxy Fold" },
      families: { iphone: ["iphone"], android: ["android"], ipad: ["ipad", "ipadland"], fold: ["fold"] },
    },
    court: { names: { chromium: "Chrome" }, families: { chromium: ["chromium"] } },
  };
  SECTIONS.both = {
    names: { ...SECTIONS.desktop.names, ...SECTIONS.mobile.names },
    families: { ...SECTIONS.desktop.families, ...SECTIONS.mobile.families },
  };
  const sectionOf = (area, section) => (COURT_AREAS.includes(area) ? "court" : section);
  const ALL_TEST_BROWSERS = Object.values(SECTIONS.both.families).flat();

  const state = {
    summary: null,
    status: null,
    area: "functional", // campetto scelto
    section: "desktop", // Funzionalità: "desktop" (computer) o "mobile" (telefoni e tablet)
  };

  // Ogni campetto ha la sua prova in corso, la sua barra e i suoi messaggi: si possono seguire insieme.
  const newCourt = () => ({
    phase: "idle", // idle | starting | queued | in_progress | refreshing
    section: null, // Funzionalità: la sezione su cui gira la prova seguita
    message: null,
    messageKind: "info", // "info" oppure "warning"
    following: false,
    waiting: false, // in coda dietro un'altra prova
    justUpdated: false,
    live: { seen: {}, allDoneAt: null, shown: 0, target: 0, startedAt: 0, since: 0, lastFrame: 0 },
  });
  const courts = Object.fromEntries(AREAS.map((a) => [a, newCourt()]));

  // Stato di un campetto da /status. Il plugin precedente (un solo campetto) non ha "courts".
  function courtStatus(area) {
    const st = state.status;
    if (!st) return null;
    if (st.courts) return { configured: st.configured, ...(st.courts[area] || {}) };
    return area === "functional" ? st : { configured: false };
  }

  // Statistiche (Google Analytics, solo con il consenso: gtag rispetta la scelta del banner). Nessun dato personale.
  function track(event, params) {
    try {
      if (typeof window.gtag === "function") window.gtag("event", event, params);
    } catch (e) {
      // Le statistiche non devono mai interferire con la pagina.
    }
  }

  /* ---------- Dati ---------- */

  async function getJson(url, options) {
    const res = await fetch(url, Object.assign({ cache: "no-store" }, options));
    const body = await res.json().catch(() => null);
    return { ok: res.ok, status: res.status, body };
  }

  // La SEO base ha il suo campetto: nei summary precedenti era tra i controlli funzionali, lì la nascondiamo.
  const isLegacySeo = (t) => t.feature === "SEO" && t.area !== "seo";
  // GitHub Pages tiene i file in cache per qualche minuto: il parametro ?t= forza la versione aggiornata.
  const loadSummary = async () => {
    const s = (await getJson(cfg.summaryUrl + "?t=" + Date.now())).body;
    if (s && Array.isArray(s.tests)) s.tests = s.tests.filter((t) => !isLegacySeo(t));
    return s;
  };
  const loadStatus = async () => (await getJson(cfg.statusUrl)).body;

  // Testo nella lingua della pagina, con l'italiano come riserva.
  const titleOf = (t) => (LANG === "en" && t.en && t.en.title) || t.title;
  const featureOf = (t) => (LANG === "en" && t.en && t.en.feature) || t.feature || T.other;
  const explainOf = (t) => (t.explain && t.explain[LANG] && t.explain[LANG].what ? t.explain[LANG] : null);
  const areaOf = (t) => t.area || "functional"; // i summary più vecchi non hanno "area"
  const priorityOf = (t) => (t.priority === "blocker" ? "blocker" : "major");

  /* ---------- Formattazione ---------- */

  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

  const rtf = new Intl.RelativeTimeFormat(LANG, { numeric: "auto" });
  function timeAgo(iso) {
    const sec = Math.round((new Date(iso) - Date.now()) / 1000);
    const abs = Math.abs(sec);
    if (abs < 60) return rtf.format(sec, "second");
    if (abs < 3600) return rtf.format(Math.round(sec / 60), "minute");
    if (abs < 86400) return rtf.format(Math.round(sec / 3600), "hour");
    return rtf.format(Math.round(sec / 86400), "day");
  }
  const clock = (date) => new Date(date).toLocaleTimeString(LANG === "en" ? "en-GB" : "it-IT", { hour: "2-digit", minute: "2-digit" });
  // Il giro automatico parte al minuto 17 di ogni ora (cron "17 * * * *", in UTC); GitHub può tardare qualche minuto.
  function nextAutomaticRun() {
    const d = new Date();
    d.setUTCMinutes(17, 0, 0);
    if (d <= new Date()) d.setUTCHours(d.getUTCHours() + 1);
    return d;
  }
  const joinList = (items) => (items.length < 2 ? items.join("") : items.slice(0, -1).join(", ") + T.and + items[items.length - 1]);

  /* ---------- Risultati ---------- */

  // Esito su un browser a partire dalle sue varianti (o di un controllo su più browser): un fallimento vince;
  // i controlli bloccati dal CAPTCHA contano solo se nessuno è stato verificato.
  function combine(statuses) {
    if (statuses.includes("failed")) return "failed";
    if (statuses.includes("broken")) return "broken";
    if (statuses.includes("passed")) return "passed";
    return "skipped";
  }

  // Risultati di un campetto, per browser (i dispositivi dentro il loro browser): section è "desktop",
  // "mobile" o "both" per Funzionalità, ignorata per gli altri campetti.
  function summarize(s, area, section) {
    if (!s || !Array.isArray(s.tests)) return null;
    const { families: FAM, names } = SECTIONS[sectionOf(area, section)];
    const present = s.browsers || [];
    const fams = Object.keys(FAM).filter((f) => FAM[f].some((v) => present.includes(v)));
    const tests = s.tests
      .filter((t) => areaOf(t) === area)
      .map((t) => {
        const browsers = {};
        const failedVariants = {};
        for (const f of fams) {
          const vs = FAM[f].filter((v) => t.browsers && v in t.browsers);
          if (!vs.length) continue;
          browsers[f] = combine(vs.map((v) => t.browsers[v]));
          failedVariants[f] = vs.filter((v) => ["failed", "broken"].includes(t.browsers[v]));
        }
        const statuses = Object.values(browsers);
        return { ...t, browsers, failedVariants, status: statuses.length ? combine(statuses) : null };
      })
      .filter((t) => t.status);
    const count = (x) => tests.filter((t) => t.status === x).length;
    const skipped = count("skipped");
    // Ultima esecuzione che ha toccato il campetto.
    let latest = null;
    if (COURT_AREAS.includes(area)) {
      latest = (s.areaRuns && s.areaRuns[area]) || (area === "security" && s.securityRun) || null;
    } else {
      for (const f of fams)
        for (const v of FAM[f]) {
          const r = s.runs && s.runs[v];
          if (r && (!latest || new Date(r.startedAt) > new Date(latest.startedAt))) latest = r;
        }
    }
    return {
      area,
      tests,
      families: fams,
      names,
      total: tests.length,
      verified: tests.length - skipped,
      passed: count("passed"),
      failed: count("failed"),
      broken: count("broken"),
      skipped,
      startedAt: (latest && latest.startedAt) || s.startedAt,
      trigger: (latest && latest.trigger) || s.trigger,
    };
  }

  // Tutti i campetti insieme, per il riquadro "Adesso".
  function overall(s) {
    const parts = AREAS.map((a) => summarize(s, a, "both")).filter((p) => p && p.total);
    const sum = (k) => parts.reduce((n, p) => n + p[k], 0);
    const latest = parts.reduce((a, b) => (!a || new Date(b.startedAt) > new Date(a.startedAt) ? b : a), null);
    return {
      parts,
      total: sum("total"),
      verified: sum("verified"),
      passed: sum("passed"),
      failed: sum("failed"),
      broken: sum("broken"),
      skipped: sum("skipped"),
      startedAt: latest && latest.startedAt,
      trigger: latest && latest.trigger,
    };
  }

  // Dove non passa un controllo, es. "iPhone, Firefox".
  function failedWhere(t, names) {
    const out = [];
    for (const [f, vs] of Object.entries(t.failedVariants || {})) {
      if (!vs.length) continue;
      out.push(names[f] || f);
    }
    return Object.keys(t.browsers).length > 1 ? out.join(", ") : "";
  }

  /* ---------- Avanzamento in diretta ---------- */
  // Durante un'esecuzione i test comunicano a WordPress "iniziato / superato / fallito" (status.progress).
  // Da qui ricaviamo lo stato di ogni controllo e una barra che si riempie in modo continuo,
  // agganciata ai dati reali: non supera mai il punto successivo e non torna mai indietro.

  const SETUP_MS = 75000; // durata tipica della preparazione dei browser su GitHub
  const PUBLISH_MS = 30000; // durata tipica della pubblicazione dei risultati

  // "since": l'esecuzione da seguire è quella creata dopo questo istante (non quella precedente, già finita).
  function resetLive(c, since) {
    Object.assign(c.live, { seen: {}, allDoneAt: null, shown: 0, target: 0, startedAt: Date.now(), since: since || 0 });
  }

  const isFollowedRun = (c, run) => run && new Date(run.createdAt).getTime() >= c.live.since;

  // Varianti coinvolte nell'esecuzione, dal titolo (es. "E2E · website · safari"); altrimenti tutte.
  function runBrowsers(run) {
    const m = run && run.title && run.title.match(/·\s*([a-z]+)\s*$/);
    if (!m) return ALL_TEST_BROWSERS;
    if (m[1] === "desktop") return Object.values(SECTIONS.desktop.families).flat();
    if (m[1] === "mobile") return ["iphone", "android", "ipad", "ipadland"]; // il Fold solo in automatico
    if (m[1] === "ipad") return SECTIONS.mobile.families.ipad;
    if (COURT_AREAS.includes(m[1])) return ["chromium"];
    return ALL_TEST_BROWSERS.includes(m[1]) ? [m[1]] : ALL_TEST_BROWSERS;
  }

  // Avanzamento della prova seguita su un campetto (null se non ce n'è una).
  function liveInfo(area) {
    const c = courts[area];
    const st = courtStatus(area);
    if (!c.following || !st || !isFollowedRun(c, st.run) || !state.summary) return null;
    const browsers = runBrowsers(st.run);
    const progress = st.progress || {};
    const tests = state.summary.tests.filter((t) => t.key && areaOf(t) === area);
    const now = Date.now();
    let done = 0;
    let partial = 0;
    const current = [];
    for (const b of browsers) {
      const p = progress[b] || { tests: {} };
      for (const t of tests) {
        const s = p.tests[t.key];
        if (s && s !== "running") done++;
        if (s === "running") {
          const id = b + "|" + t.key;
          c.live.seen[id] = c.live.seen[id] || now;
          const expected = (t.durations && t.durations[b]) || 3000;
          partial += Math.min(0.9, (now - c.live.seen[id]) / expected); // il test in corso conta in parte
          current.push({ b, t });
        }
      }
    }
    // Un controllo è completato su un browser quando lo è su tutte le sue varianti.
    const FAM = SECTIONS[sectionOf(area, "both")].families;
    const families = Object.keys(FAM).filter((f) => FAM[f].some((v) => browsers.includes(v)));
    const info = { browsers, families, progress, done, partial, total: tests.length * browsers.length, current };
    info.checksTotal = tests.length * families.length;
    info.checksDone = tests.reduce(
      (n, t) => n + families.filter((f) => !["pending", "running"].includes(liveStateOf(info, t, f, FAM))).length,
      0,
    );
    return info;
  }

  // Stato in diretta di un controllo su un browser (e le sue varianti):
  // running se una variante è in corso, pending se una deve ancora partire, altrimenti l'esito. Null se fuori dall'esecuzione.
  function liveStateOf(info, t, f, FAM) {
    if (!info || !t.key) return null;
    const vs = (FAM[f] || [f]).filter((v) => info.browsers.includes(v));
    if (!vs.length) return null;
    const states = vs.map((v) => (info.progress[v] && info.progress[v].tests[t.key]) || "pending");
    if (states.includes("running")) return "running";
    if (states.includes("pending")) return "pending";
    return combine(states);
  }

  // Percentuale "vera" verso cui la barra si muove.
  function liveTarget(c, info) {
    const now = Date.now();
    if (c.phase === "refreshing") return 100;
    if (!info || info.done + info.current.length === 0) return Math.min(14, 2 + ((now - c.live.startedAt) / SETUP_MS) * 12);
    if (info.done < info.total) {
      c.live.allDoneAt = null;
      return 15 + 80 * ((info.done + info.partial) / info.total);
    }
    c.live.allDoneAt = c.live.allDoneAt || now;
    return Math.min(99, 95 + ((now - c.live.allDoneAt) / PUBLISH_MS) * 4);
  }

  // In che momento della prova siamo.
  function livePhase(c, info) {
    if (c.phase === "starting" || !info) return "arrive";
    if (c.phase === "refreshing") return "publish";
    if (c.waiting) return "bench";
    if (info.done + info.current.length === 0) return "setup";
    if (info.done >= info.total) return "publish";
    return info.current.length ? "game" : "between";
  }

  // Il campetto di cui raccontare la prova: quello scelto se ne ha una, altrimenti il primo che ne ha una.
  const runningArea = () =>
    courts[state.area].phase !== "idle" ? state.area : AREAS.find((a) => courts[a].phase !== "idle") || null;

  // La barra si avvicina al valore vero con continuità, senza mai tornare indietro.
  function tick() {
    const area = runningArea();
    if (!area) return;
    const c = courts[area];
    c.live.target = Math.max(c.live.target, liveTarget(c, liveInfo(area)));
    const now = Date.now();
    const dt = now - c.live.lastFrame;
    if (dt > 1000) {
      c.live.shown = c.live.target; // nessuno guardava (scheda nascosta): si va al valore vero
    } else {
      const gap = c.live.target - c.live.shown;
      c.live.shown = Math.min(c.live.target, c.live.shown + Math.max(0.0018 * dt, Math.min(0.009 * dt, gap * 0.002 * dt)));
    }
    c.live.lastFrame = now;
    const fill = root.querySelector(".qlp-progress-fill");
    const bar = root.querySelector(".qlp-progress");
    if (fill) fill.style.width = c.live.shown.toFixed(2) + "%";
    if (bar) bar.setAttribute("aria-valuenow", String(Math.round(c.live.shown)));
  }
  function animate() {
    tick();
    requestAnimationFrame(animate);
  }
  requestAnimationFrame(animate);
  // Riserva: se il browser sospende requestAnimationFrame, un timer aggiorna comunque la barra.
  setInterval(() => {
    const a = runningArea();
    if (a && Date.now() - courts[a].live.lastFrame > 500) tick();
  }, 250);

  // Una regione nascosta annuncia ai lettori di schermo i cambi importanti, una volta sola.
  let announcer = null;
  let lastAnnounce = "";
  function announce(text) {
    if (!announcer || !text || text === lastAnnounce) return;
    lastAnnounce = text;
    announcer.textContent = text;
  }

  /* ---------- Disegno della pagina ---------- */

  function renderIntro() {
    return `
      <header class="qlp-intro">
        <p class="qlp-eyebrow">${esc(T.eyebrow)}</p>
        <h2 class="qlp-title">${esc(T.title)}</h2>
        <p class="qlp-lead">${esc(T.lead)}</p>
      </header>
      <section class="qlp-how" aria-labelledby="qlp-how-title">
        <h3 id="qlp-how-title">${esc(T.howTitle)}</h3>
        <ol class="qlp-steps">${T.how
          .map(([title, text], i) => `<li><span class="qlp-step-n" aria-hidden="true">${i + 1}</span><span class="qlp-step-title">${esc(title)}</span><span class="qlp-step-text">${esc(text)}</span></li>`)
          .join("")}</ol>
      </section>`;
  }

  // Il riquadro "Adesso": il sito funziona in questo momento? A destra, "Prova tu".
  function renderNow(all) {
    const area = runningArea();
    let tone;
    let kicker = T.now;
    let title;
    const lines = [];
    let progress = "";
    let meta;
    if (area) {
      const c = courts[area];
      const info = liveInfo(area);
      const phase = livePhase(c, info);
      tone = "run";
      kicker = T.live;
      title = info && info.checksTotal ? T.running(info.checksDone, info.checksTotal) : T.runningTitle;
      if (phase === "game") {
        const { t } = info.current[0];
        const FAM = SECTIONS[sectionOf(area, "both")];
        const where = [...new Set(info.current.filter((x) => x.t === t).map((x) => FAM.names[Object.keys(FAM.families).find((f) => FAM.families[f].includes(x.b))] || x.b))];
        lines.push(T.checking(titleOf(t), COURT_AREAS.includes(area) ? "" : where.join(", ")));
      } else {
        lines.push(T.phases[phase]);
      }
      const pct = Math.round(c.live.shown);
      progress = `<div class="qlp-progress" role="progressbar" aria-label="${esc(T.progressLabel)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><span class="qlp-progress-fill" style="width:${c.live.shown.toFixed(2)}%"></span></div>`;
      meta = T.runningWhere(T.areas[area]) + (all.verified ? " " + T.lastScore(all.passed, all.verified) : "");
      announce(title);
    } else {
      if (!all.verified) {
        tone = "unk";
        title = T.siteUnverified;
        lines.push(T.unverifiedDetail);
      } else if (all.failed) {
        tone = "ko";
        title = T.siteKo(all.failed);
        const failing = all.parts.flatMap((p) => p.tests.filter((t) => t.status === "failed").map((t) => T.failedItem(titleOf(t), failedWhere(t, p.names))));
        lines.push(T.failedList(joinList(failing.slice(0, 2)) + (failing.length > 2 ? T.more(failing.length - 2) : "")));
        lines.push(T.restOk(all.passed, all.verified - all.failed));
      } else {
        tone = "ok";
        title = T.siteOk;
        lines.push(T.score(all.passed, all.verified));
      }
      if (all.verified && all.broken) lines.push(T.brokenNote(all.broken));
      if (all.verified && all.skipped) lines.push(T.skippedNote(all.skipped));
      meta = all.startedAt
        ? T.lastRun(timeAgo(all.startedAt), clock(all.startedAt), T.triggers[all.trigger] || T.triggers.schedule) + " " + T.nextRun(clock(nextAutomaticRun()))
        : "";
    }
    return `<section class="qlp-now qlp-now-${tone}${courts[state.area].justUpdated ? " qlp-updated" : ""}" aria-labelledby="qlp-now-title">
      <div class="qlp-now-state">
        <p class="qlp-now-kicker"><span class="qlp-dot" aria-hidden="true"></span>${esc(kicker)}</p>
        <h3 id="qlp-now-title" class="qlp-now-title">${esc(title)}</h3>
        ${lines.map((l, i) => `<p class="${i === 0 ? "qlp-now-detail" : "qlp-now-note"}">${esc(l)}</p>`).join("")}
        ${progress}
        ${meta ? `<p class="qlp-now-meta">${esc(meta)}</p>` : ""}
      </div>
      ${renderTry()}
    </section>`;
  }

  // "Prova tu": il pulsante avvia il campetto scelto (e, per Funzionalità, computer o telefoni e tablet).
  function renderTry() {
    const area = state.area;
    const c = courts[area];
    const st = courtStatus(area);
    if (!st || !st.configured) return ""; // senza token il pulsante non viene mostrato
    const court = area === "functional" ? `${T.areas.functional}, ${T.sections[state.section].toLowerCase()}` : T.areas[area];
    const pause = Math.round((st.cooldown || 600) / 60);
    let label = T.runNow;
    let disabled = false;
    let note;
    if (st.manualOnly) {
      label = T.runOwnerOnly;
      disabled = true;
      note = T.ownerOnly;
    } else if (c.phase !== "idle" || (st.run && st.run.status !== "completed")) {
      label = T.runBusy;
      disabled = true;
      note = T.busyNote;
    } else if (st.cooldownRemaining > 0) {
      const min = Math.ceil(st.cooldownRemaining / 60);
      label = T.runAgainIn(min);
      disabled = true;
      note = T.cooldownNote(min, pause);
    } else {
      note = T.runNote(GAME_MINUTES[area], pause);
    }
    const message = c.message ? `<p class="qlp-message qlp-message-${c.messageKind}" role="status">${esc(c.message)}</p>` : "";
    return `<div class="qlp-try">
      <p class="qlp-try-title">${esc(T.tryTitle)}</p>
      <p class="qlp-try-choice">${esc(T.tryChoice(court))}</p>
      <button type="button" class="qlp-run" data-focus="run"${disabled ? " disabled" : ""}>${esc(label)}</button>
      <p class="qlp-try-note">${esc(note)}</p>
      ${message}
    </div>`;
  }

  // Esito di un campetto in una parola, per la sua scheda.
  function courtBadge(p, area) {
    if (courts[area].phase !== "idle") return ["running", T.badge.running];
    if (!p || !p.total) return ["skipped", T.badge.skipped];
    if (p.failed) return ["failed", T.badge.failed(p.failed)];
    if (!p.verified) return ["skipped", T.badge.skipped];
    if (p.broken) return ["broken", T.badge.broken(p.broken)];
    return ["passed", T.badge.passed(p.passed, p.verified)];
  }

  function renderCourts() {
    const cards = AREAS.map((area) => {
      const p = summarize(state.summary, area, "both");
      const [kind, text] = courtBadge(p, area);
      const where = area === "functional" ? T.where.functional : area === "security" ? T.where.security : T.where.court;
      return `<button type="button" class="qlp-court-card" data-area="${area}" data-focus="area-${area}" aria-pressed="${state.area === area}">
        ${courtIcon(area)}
        <span class="qlp-court-name">${esc(T.areas[area])}</span>
        <span class="qlp-court-desc">${esc(T.areaDesc[area])}</span>
        <span class="qlp-badge qlp-badge-${kind}"><span class="qlp-dot" aria-hidden="true"></span>${esc(text)}</span>
        <span class="qlp-court-meta">${esc(where)}</span>
        ${p && p.startedAt ? `<span class="qlp-court-meta">${esc(T.lastCheck(timeAgo(p.startedAt)))}</span>` : ""}
      </button>`;
    }).join("");
    return `<section class="qlp-courts" aria-labelledby="qlp-courts-title">
      <h3 id="qlp-courts-title">${esc(T.courtsTitle)}</h3>
      <p class="qlp-section-intro">${esc(T.courtsIntro)}</p>
      <div class="qlp-court-grid" role="group" aria-label="${esc(T.courtsLabel)}">${cards}</div>
    </section>`;
  }

  // Esito di una riga: in diretta durante una prova, altrimenti l'ultimo risultato.
  function rowResult(t, p, info, FAM) {
    const fams = Object.keys(t.browsers);
    if (info) {
      const live = fams.map((f) => liveStateOf(info, t, f, FAM)).filter(Boolean);
      if (live.includes("running")) return ["running", T.result.running];
      if (live.includes("pending")) return ["pending", T.result.pending];
    }
    const n = fams.filter((f) => t.browsers[f] === "passed").length;
    if (t.status === "passed") return ["passed", T.result.passed(n, T.units[state.section] || "")];
    return [t.status, T.result[t.status]];
  }

  function renderDetail() {
    const area = state.area;
    const isCourt = COURT_AREAS.includes(area);
    const p = summarize(state.summary, area, state.section);
    const FAM = SECTIONS[sectionOf(area, state.section)].families;
    const info = liveInfo(area);
    const note = isCourt ? T.detailCourt[area] : T.detailFunctional[state.section];
    const devices = isCourt
      ? ""
      : `<div class="qlp-devices" role="group" aria-label="${esc(T.devicesLabel)}">${["desktop", "mobile"]
          .map((key) => `<button type="button" class="qlp-device" data-section="${key}" data-focus="section-${key}" aria-pressed="${state.section === key}">${esc(T.sections[key])}</button>`)
          .join("")}</div>`;
    let list;
    if (!p || !p.tests.length) {
      list = `<p class="qlp-empty">${esc(T.noResults)}</p>`;
    } else {
      const groups = {};
      for (const t of p.tests) (groups[featureOf(t)] ||= []).push(t);
      list = `<div class="qlp-checks">${Object.entries(groups)
        .map(
          ([feature, tests]) => `<h4 class="qlp-group-name">${esc(feature)}</h4>
          <ul>${tests
            .map((t) => {
              const [kind, text] = rowResult(t, p, info, FAM);
              const e = explainOf(t);
              const chips = isCourt
                ? ""
                : `<span class="qlp-devs">${Object.keys(t.browsers)
                    .map((f) => {
                      const st = (info && liveStateOf(info, t, f, FAM)) || t.browsers[f];
                      const failed = (t.failedVariants[f] || []).map((v) => T.variantNames[v]);
                      const detail = failed.length && FAM[f].length > 1 ? T.failedOn(failed.join(", ")) : (T.result[st] && typeof T.result[st] === "string" ? T.result[st] : T.states.passed[0]);
                      return `<span class="qlp-dev qlp-dev-${esc(st)}" title="${esc(`${T.engines[f] || p.names[f]} · ${detail}`)}">${esc(p.names[f])}</span>`;
                    })
                    .join("")}</span>`;
              return `<li class="qlp-check qlp-check-${esc(kind)}">
                <div class="qlp-check-text">
                  <span class="qlp-check-title">${esc(titleOf(t))}</span>
                  ${e ? `<span class="qlp-check-what">${esc(e.what)}</span>` : ""}
                  ${e && e.why ? `<details class="qlp-why"><summary>${esc(T.why)}</summary><p>${esc(e.why)}</p></details>` : ""}
                  ${chips}
                </div>
                <span class="qlp-prio" title="${esc(T.priorityHint[priorityOf(t)])}">${esc(T.priority[priorityOf(t)])}</span>
                <span class="qlp-badge qlp-badge-${esc(kind)}"><span class="qlp-dot" aria-hidden="true"></span>${esc(text)}</span>
              </li>`;
            })
            .join("")}</ul>`,
        )
        .join("")}</div>`;
    }
    return `<section class="qlp-detail" data-court="${area}" aria-labelledby="qlp-detail-title">
      <div class="qlp-detail-head">
        <div>
          <h3 id="qlp-detail-title">${esc(T.detailTitle(T.areas[area]))}</h3>
          <p class="qlp-section-intro">${esc(note)}</p>
        </div>
        ${devices}
      </div>
      ${list}
    </section>`;
  }

  function renderRead() {
    return `<section class="qlp-read" aria-labelledby="qlp-read-title">
      <h3 id="qlp-read-title">${esc(T.readTitle)}</h3>
      <ul class="qlp-read-grid">${["passed", "failed", "broken", "skipped"]
        .map(
          (st) => `<li><span class="qlp-badge qlp-badge-${st}"><span class="qlp-dot" aria-hidden="true"></span>${esc(T.states[st][0])}</span><span>${esc(T.states[st][1])}</span></li>`,
        )
        .join("")}</ul>
      <p class="qlp-read-prio"><strong>${esc(T.priority.blocker)}</strong>: ${esc(T.priorityHint.blocker)} <strong>${esc(T.priority.major)}</strong>: ${esc(T.priorityHint.major)}</p>
    </section>`;
  }

  function render() {
    if (!state.summary || !Array.isArray(state.summary.tests)) {
      root.innerHTML = renderIntro() + `<p class="qlp-error">${esc(T.loadError)}</p>`;
      return;
    }
    // Il ridisegno non deve far perdere il punto a chi usa la tastiera: rimettiamo il fuoco dov'era.
    const focused = document.activeElement && root.contains(document.activeElement) && document.activeElement.dataset.focus;
    const all = overall(state.summary);
    root.innerHTML = renderIntro() + renderNow(all) + renderCourts() + renderDetail() + renderRead();
    if (!announcer) {
      announcer = document.createElement("p");
      announcer.className = "qlp-sr";
      announcer.setAttribute("aria-live", "polite");
    }
    root.appendChild(announcer);
    if (focused) {
      const el = root.querySelector(`[data-focus="${focused}"]`);
      if (el && !el.disabled) el.focus({ preventScroll: true });
    }

    const btn = root.querySelector(".qlp-run");
    if (btn) btn.addEventListener("click", startRun);
    root.querySelectorAll(".qlp-court-card").forEach((b) => b.addEventListener("click", () => selectArea(b.dataset.area, true)));
    root.querySelectorAll(".qlp-device").forEach((b) =>
      b.addEventListener("click", () => {
        if (b.dataset.section === state.section) return;
        state.section = b.dataset.section;
        track("playground_tab", { area: "functional", section: state.section });
        render();
      }),
    );
    root.querySelectorAll(".qlp-why").forEach((d) =>
      d.addEventListener("toggle", () => {
        if (d.open) track("playground_explain", { area: state.area });
      }),
    );
  }

  /* ---------- Indirizzi dei campetti ---------- */
  // Ogni campetto ha il suo indirizzo da condividere: #sicurezza, #seo, #marketing, #accessibilita
  // (in inglese #security e #accessibility) oppure ?campo=… / ?court=…, che sopravvive meglio a redirect e app.
  const COURT_PARAMS = ["campo", "court"];
  const COURT_HASH = {
    security: LANG === "en" ? "#security" : "#sicurezza",
    seo: "#seo",
    marketing: "#marketing",
    accessibility: LANG === "en" ? "#accessibility" : "#accessibilita",
  };
  const HASH_VALUES = {
    security: ["sicurezza", "security", "difesa", "defense"],
    seo: ["seo"],
    marketing: ["marketing"],
    accessibility: ["accessibilita", "accessibility"],
  };
  function courtFromLocation() {
    const params = new URLSearchParams(location.search);
    const values = [location.hash.slice(1), ...COURT_PARAMS.map((p) => params.get(p))].map((v) => (v || "").toLowerCase());
    return Object.keys(HASH_VALUES).find((a) => HASH_VALUES[a].some((v) => values.includes(v))) || null;
  }
  // L'indirizzo senza il parametro del campetto (gli altri, es. utm_*, restano per le statistiche).
  function searchWithoutCourt() {
    const params = new URLSearchParams(location.search);
    COURT_PARAMS.forEach((p) => params.delete(p));
    const s = params.toString();
    return s ? "?" + s : "";
  }

  function selectArea(area, fromClick) {
    if (area === state.area) return;
    state.area = area;
    // L'indirizzo segue il campetto, senza aggiungere voci alla cronologia del browser.
    history.replaceState(null, "", location.pathname + searchWithoutCourt() + (COURT_HASH[area] || ""));
    if (fromClick) track("playground_tab", { area, section: state.section });
    render();
  }

  /* ---------- Avvio e attesa dei test ---------- */

  async function startRun() {
    const area = state.area;
    const c = courts[area];
    resetLive(c, Date.now() - 10000);
    c.phase = "starting";
    c.section = area === "functional" ? state.section : null;
    c.message = null;
    c.justUpdated = false;
    render();

    const target = area === "functional" ? state.section : area; // "desktop", "mobile" o il nome del campetto
    track("playground_run", { area, target });
    const res = await getJson(cfg.runUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ browser: target }),
    }).catch(() => ({ status: 0, body: null }));
    const body = res.body || {};

    if (res.status === 202) return follow(area, new Date(body.startedAt).getTime() - 10000);
    if (body.reason === "running") {
      c.message = T.msgFollowing;
      c.messageKind = "warning";
      return follow(area, new Date(body.run.createdAt).getTime() - 1000);
    }
    c.phase = "idle";
    c.messageKind = "warning";
    c.message = body.reason === "cooldown" ? T.msgCooldown(Math.ceil(body.cooldownRemaining / 60)) : T.msgError;
    state.status = await loadStatus().catch(() => state.status);
    render();
  }

  // Segue la prova di un campetto creata dopo "since" finché non termina, poi ricarica i risultati.
  async function follow(area, since) {
    const c = courts[area];
    if (c.following) return;
    c.following = true;
    if (c.phase !== "starting") resetLive(c, since);
    c.live.since = since;
    const deadline = Date.now() + MAX_WAIT_MS;
    c.phase = "queued";
    render();

    while (Date.now() < deadline) {
      await new Promise((r) => setTimeout(r, POLL_MS));
      state.status = await loadStatus().catch(() => state.status);
      const st = courtStatus(area);
      const run = st && st.run;
      if (!run || new Date(run.createdAt).getTime() < since) continue; // GitHub non la mostra ancora
      if (run.status === "completed") {
        c.phase = "refreshing";
        c.waiting = false;
        render();
        await refreshSummary(area, run);
        c.following = false;
        return;
      }
      c.phase = run.status === "in_progress" ? "in_progress" : "queued";
      c.waiting = c.phase === "queued" && (run.activeRuns || 1) > 1;
      render();
    }
    Object.assign(c, { phase: "idle", following: false, waiting: false, messageKind: "warning", message: T.msgSlow });
    render();
  }

  // Il riepilogo contiene i risultati di un'esecuzione?
  function summaryHasRun(s, runId) {
    const urls = [s.runUrl, s.securityRun && s.securityRun.runUrl, ...Object.values(s.areaRuns || {}).map((r) => r && r.runUrl), ...Object.values(s.runs || {}).map((r) => r.runUrl)];
    return urls.some((u) => u && u.endsWith("/" + runId));
  }

  // Il riepilogo su GitHub Pages può arrivare qualche secondo dopo la fine dell'esecuzione.
  async function refreshSummary(area, run) {
    const c = courts[area];
    const runId = String(run.id);
    for (let i = 0; i < 12; i++) {
      const s = await loadSummary().catch(() => null);
      if (s && summaryHasRun(s, runId)) {
        state.summary = s;
        break;
      }
      await new Promise((r) => setTimeout(r, POLL_MS));
    }
    // Lasciamo vedere la barra arrivare in fondo prima di mostrare i risultati.
    c.live.target = 100;
    await new Promise((resolve) => {
      const giveUp = Date.now() + 4000;
      const wait = () => (c.live.shown >= 99.5 || Date.now() > giveUp ? setTimeout(resolve, 700) : requestAnimationFrame(wait));
      wait();
    });
    Object.assign(c, { phase: "idle", justUpdated: true, messageKind: "info", message: run.conclusion === "success" ? T.msgDone : T.msgDoneKo });
    state.status = await loadStatus().catch(() => state.status);
    announce(c.message);
    render();
  }

  /* ---------- Avvio ---------- */

  // Da telefono o tablet il dettaglio di Funzionalità parte dai dispositivi.
  function detectSection() {
    const ua = navigator.userAgent || "";
    const touchMac = /Macintosh/.test(ua) && navigator.maxTouchPoints > 1; // iPad che si presenta come Mac
    return /iPhone|iPod|iPad|Android/.test(ua) || touchMac ? "mobile" : "desktop";
  }

  (async function init() {
    state.section = detectSection();
    state.area = courtFromLocation() || "functional";
    // Il racconto del progetto si disegna subito, senza aspettare i risultati (decide l'LCP della pagina).
    const loading = root.querySelector(".qlp-loading");
    root.innerHTML = renderIntro() + (loading ? loading.outerHTML : "");
    const [summary, status] = await Promise.all([loadSummary().catch(() => null), loadStatus().catch(() => null)]);
    state.summary = summary;
    state.status = status;
    // Se non ci sono ancora risultati per i dispositivi emulati, si parte dai computer.
    const mobile = summarize(summary, "functional", "mobile");
    if (state.section === "mobile" && !(mobile && mobile.tests.length)) state.section = "desktop";
    render();

    // Se su un campetto c'è già una prova, la seguiamo in diretta.
    function followIfBusy(area) {
      const c = courts[area];
      const st = courtStatus(area);
      if (c.following || c.phase !== "idle" || !st || !st.run || st.run.status === "completed") return false;
      follow(area, new Date(st.run.createdAt).getTime() - 1000);
      return true;
    }
    AREAS.forEach(followIfBusy);

    // Ogni 30 secondi (e quando si torna sulla scheda): una prova appena partita blocca il pulsante e si segue.
    async function checkForNewRun() {
      if (document.visibilityState !== "visible") return;
      if (AREAS.every((a) => courts[a].following || courts[a].phase !== "idle")) return;
      const st = await loadStatus().catch(() => null);
      if (!st) return;
      state.status = st;
      if (!AREAS.map(followIfBusy).some(Boolean)) render(); // aggiorna i pulsanti (es. "Di nuovo tra N min")
    }
    setInterval(checkForNewRun, 30000);
    document.addEventListener("visibilitychange", checkForNewRun);
    window.addEventListener("hashchange", () => {
      const court = courtFromLocation();
      selectArea(court || "functional", false);
    });
  })();
})();
