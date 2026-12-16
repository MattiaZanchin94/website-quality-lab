/* Quality Lab Playground – disegna i risultati e gestisce il pulsante "Avvia i controlli ora". */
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

  const TEXTS = {
    it: {
      loadError: "Al momento non è possibile caricare i risultati. Riprova tra poco.",
      siteOk: "Sito operativo",
      siteKo: "Problemi rilevati",
      // Tutti i controlli della vista bloccati dal CAPTCHA dell'hosting: nessun esito, né buono né cattivo.
      siteUnverified: "Non verificabile al momento",
      lastRun: (ago, by) => `Ultima esecuzione ${ago}, avviata da ${by}`,
      triggers: {
        schedule: "esecuzione automatica oraria",
        push: "aggiornamento del codice",
        website: "un visitatore del sito",
        manual: "avvio manuale",
        local: "esecuzione locale",
      },
      checksPassed: "controlli superati",
      // Controlli bloccati dall'anti-bot: non contano né come superati né come falliti.
      notVerifiedCount: (n) => `+ ${n} non verificabil${n === 1 ? "e" : "i"}`,
      successRate: "tasso di successo",
      ofVerified: "sui controlli verificati",
      duration: "tempo di verifica",
      durationAll: "tempo di verifica (browser in parallelo)",
      durationAllMobile: "tempo di verifica (dispositivi in parallelo)",
      totalDuration: "durata totale su GitHub",
      testsPart: (time, parallel) => `di cui test: ${time}${parallel ? ` (${parallel})` : ""}`,
      parallelBrowsers: "browser in parallelo",
      parallelDevices: "dispositivi in parallelo",
      overhead: (time) => `Al tempo dei test si aggiungono ${time} per preparare le macchine e pubblicare i risultati: è la durata totale indicata sopra.`,
      chartTitle: "Durata per browser",
      chartTitleMobile: "Durata per dispositivo",
      resultsTitle: "Risultati dell'ultima esecuzione",
      casesTitle: (n) => `Tutti i controlli (${n})`,
      legendTypes: "Tipologia di test",
      legendTitle: "Come si legge la partita",
      legendMore: "Tutta la legenda",
      legendHint: "Prima volta qui? Parti da qui: in un minuto capisci come si legge il campo.",
      legendHintClose: "Nascondi il suggerimento",
      legendIntro: "Ogni pallone sul campo è un controllo del sito. Il simbolo dice com'è andato; la posizione dice quanto è importante: i più importanti si tirano da tre.",
      legendScore: "Il punteggio",
      legendPriorities: "Priorità",
      slowest: "il più lento",
      chartNote: "I browser vengono controllati contemporaneamente, ognuno su un computer separato: la verifica dura quanto il browser più lento.",
      chartNoteMobile: "I dispositivi vengono emulati contemporaneamente, ognuno su un computer separato: la verifica dura quanto il dispositivo più lento.",
      howTitle: "Come funziona?",
      close: "Chiudi",
      how: [
        "A ogni verifica GitHub Actions avvia un computer separato per ogni browser, e partono tutti insieme.",
        "Su ogni computer i controlli vengono eseguiti uno dopo l'altro, sempre nello stesso ordine.",
        "Per questo il tempo dei test è quello del browser più lento, non la somma dei tempi.",
        "La durata totale comprende anche la preparazione delle macchine (avvio, compilazione del progetto, installazione di Edge) e la pubblicazione dei risultati sul sito.",
        "Come al campetto si gioca a turno: una partita alla volta e, tra un avvio e l'altro dei visitatori, 10 minuti per pulire il parquet. È una pausa uguale per tutti, perché il sito non si affatichi.",
        "La lunghezza della barra indica solo il tempo; accanto a ogni browser trovi quanti controlli ha superato.",
        "I controlli riguardano la versione del sito per computer: Chrome, Edge, Firefox e Safari.",
      ],
      howMobile: [
        "A ogni verifica GitHub Actions avvia un computer separato per ogni dispositivo, e partono tutti insieme.",
        "I dispositivi sono emulati: lo stesso motore del browser (Safari per iPhone e iPad, Chrome per Android) con schermo, touch e identità di un iPhone 15, di un Pixel 7, di un iPad Pro 11 e di un Galaxy Z Fold 7 chiuso. Non sono dispositivi veri.",
        "Su ogni computer i controlli vengono eseguiti uno dopo l'altro, come farebbe una persona: sul telefono aprono anche il menu mobile del sito.",
        "Per questo il tempo dei test è quello del dispositivo più lento, non la somma dei tempi.",
        "La durata totale comprende anche la preparazione delle macchine (avvio e compilazione del progetto) e la pubblicazione dei risultati sul sito.",
        "Come al campetto si gioca a turno: una partita alla volta e, tra un avvio e l'altro dei visitatori, 10 minuti per pulire il parquet. È una pausa uguale per tutti, perché il sito non si affatichi.",
        "L'iPad viene provato sia in verticale sia in orizzontale; il Galaxy Fold solo nelle esecuzioni automatiche.",
      ],
      // Primo livello: cosa si verifica. Secondo livello (solo Funzionalità): dove.
      areas: { functional: "Funzionalità", security: "Sicurezza", marketing: "Marketing", seo: "SEO", accessibility: "Accessibilità" },
      areaDesc: {
        functional: "Il sito si apre, il menu porta alle pagine giuste, i cookie rispettano la scelta.",
        security: "Connessione sicura e protezioni di base, verificate senza attaccare il sito.",
        marketing: "Statistiche affidabili, campagne misurabili, contatti sempre a portata.",
        seo: "I segnali che Google e i social leggono per capire e mostrare le pagine.",
        accessibility: "Il sito si usa anche con la sola tastiera, con un lettore di schermo o con la vista ridotta.",
      },
      areasLabel: "Scegli il campetto",
      // Apertura della pagina: il racconto della palestra dei test.
      heroEyebrow: "Quality Lab",
      heroTitle: "Il mio sito si allena ogni giorno.",
      heroStory: [
        "Come in palestra: gli stessi tiri, ripetuti più volte al giorno su 9 browser e dispositivi. Ogni controllo è un tiro: canestro se il sito fa quello che deve, errore se no. I risultati sono quelli veri, anche quando la palla non entra. E la palla a due puoi alzarla tu.",
      ],
      // La carta di tiro: un tiro sul campo per ogni controllo. Da tre i Blocker, da due i Major.
      court: {
        label: "Carta di tiro: un tiro per ogni controllo, da tre i Blocker e da due i Major",
        site: "Sito",
        bug: "Bug",
        made: "Canestro: superato",
        missed: "Ferro: verifica non superata",
        lost: "Palla persa: errore nel test",
        void: "Non verificabile",
        zone: { blocker: "Da tre (Blocker)", major: "Da due (Major)" },
        state: {
          passed: "canestro, controllo superato",
          failed: "ferro, verifica non superata",
          broken: "palla persa, errore nel test",
          skipped: "non verificabile",
          running: "in corso",
          pending: "in attesa",
        },
        line: (name, made, total) => `${name}: ${made} canestri su ${total} tiri.`,
        // Tabellone da palazzetto: punti (3 per i Blocker, 2 per i Major), quarti, falli e cronometro.
        led: {
          label: (site, bug) => `Tabellone: Sito ${site}, Bug ${bug}`,
          points: "punti",
          clock: "Tempo di gioco",
          period: "Quarti",
          periodOne: "Quarto",
          fouls: "Falli",
          foulsHint: "Falli: tiri fermati dalla protezione anti-bot dell'hosting. Non contano nel punteggio.",
          rules: "Un punto per ogni controllo: al Sito se è superato, ai Bug se la verifica non è superata o il test va in errore.",
          periodsTitle: "Punti per quarto",
          total: "Tot.",
        },
        postponed: (name) => `${name}: partita rinviata. La protezione anti-bot dell'hosting ha fermato il browser di test: non è un errore del sito.`,
        missedTitle: "Tiri sbagliati",
        noMisses: "Nessun tiro sbagliato: percorso netto.",
        missedHint: "Tocca un tiro per vederlo sul campo.",
      },
      box: {
        title: "Il tabellino",
        intro: "Ogni dispositivo gioca la sua partita. I tiri da tre sono i controlli Blocker: se li sbagli, il sito ha un problema serio. Quelli da due sono i Major: importanti, ma si continua a giocare.",
        cols: ["Dispositivo", "Punti Sito – Bug", "Da tre", "Da due", "Durata"],
        score: (site, bugs) => `${site} – ${bugs}`,
        of: (a, b) => `${a} su ${b}`,
        postponed: "Rinviata",
        open: (name) => `Apri la carta di tiro di ${name}`,
      },
      statusLabel: "Stato del sito",
      // Legenda: i tre esiti possibili di un controllo.
      legendStates: "Esito",
      states: {
        passed: "superato: il controllo è andato a buon fine",
        failed: "verifica non superata: il test ha guardato e il sito non fa ciò che deve. Da sistemare sul sito",
        broken: "errore nel test: il test si è fermato prima di verificare (tempo scaduto, elemento non trovato, errore nel codice). Da guardare il test o cosa è cambiato sul sito",
        skipped: "non verificabile: il controllo non è riuscito a guardare, non è un errore del sito",
      },
      groupOk: (passed, verified) => `${passed}/${verified} ok`,
      groupBad: (n) => `${n} da sistemare`,
      // Finestra ⓘ accanto ai controlli che hanno una spiegazione.
      explainButton: (name) => `Cosa significa il controllo «${name}»?`,
      explainWhat: "Cosa verifica",
      explainWhy: "Perché è importante",
      sections: { desktop: "Computer", mobile: "Smartphone e tablet" },
      securityNote:
        "Questi controlli verificano che il sito sia protetto come si deve: connessione sicura, certificato valido e impostazioni di protezione. " +
        "Sono uguali per tutti i browser, quindi vengono verificati una volta, con Chrome.",
      durationSecurity: "tempo dei controlli di sicurezza",
      ownerOnlyTitle: "Perché solo il proprietario può avviarli",
      ownerOnly:
        "Per tutelare il sito, i controlli di sicurezza li avvio solo io, di tanto in tanto. " +
        "Qui sotto trovi i risultati dell'ultima verifica, con la data.",
      durationSeo: "tempo dei controlli SEO",
      durationMarketing: "tempo dei controlli di marketing",
      durationAccessibility: "tempo dei controlli di accessibilità",
      seoNote:
        "I segnali di base che Google e i social leggono su ogni pagina chiave: titolo, descrizione, lingua, " +
        "indirizzo canonico e anteprima per la condivisione. Sono uguali per tutti i browser, quindi vengono verificati una volta, con Chrome.",
      marketingNote:
        "Misurazione delle visite (Google Analytics 4 con il consenso), campagne con parametri UTM, contatti, brand nei titoli, " +
        "pagina 404, anteprime social e velocità da smartphone. Gli invii ad Analytics dei test vengono sempre bloccati, " +
        "quindi le statistiche restano pulite. Si verificano una volta, con Chrome.",
      accessibilityNote:
        "I 10 controlli essenziali delle linee guida WCAG 2.2 (livello AA) su ogni pagina chiave: testo alternativo delle immagini, " +
        "contrasto, uso con la sola tastiera, focus visibile, link e pulsanti con un nome, titolo e lingua della pagina. " +
        "Sono la base: nessun test automatico sostituisce una prova con tastiera e lettore di schermo. Si verificano una volta, con Chrome.",
      sectionsLabel: "Scegli dove verificare il sito",
      // Varianti di ogni browser: il computer e i dispositivi emulati con lo stesso motore.
      variantNames: { chromium: "computer", android: "Android", fold: "Galaxy Fold chiuso", msedge: "computer", firefox: "computer", webkit: "computer", iphone: "iPhone", ipad: "iPad verticale", ipadland: "iPad orizzontale" },
      failedOn: (names) => `non superato su: ${names}`,
      mobileVisitor: "Stai usando uno smartphone o un tablet: i controlli non girano sul tuo dispositivo, ma su computer di GitHub, e verificano la versione del sito per computer.",
      mobileNote: "I controlli non girano sul tuo dispositivo: computer di GitHub emulano smartphone e tablet (schermo, touch e identità del dispositivo).",
      matrix: (checks, browsers) =>
        `${checks} controlli, ripetuti su ${browsers.length} browser per computer (${browsers.join(", ")})`,
      matrixMobile: (checks, devices) =>
        `${checks} controlli, ripetuti su ${devices.length} dispositivi emulati (${devices.join(", ")})`,
      engines: {
        chromium: "Google Chrome (motore Chromium): computer",
        msedge: "Microsoft Edge (motore Chromium): computer",
        firefox: "Firefox (motore Gecko): computer",
        webkit: "Safari (motore WebKit): computer",
        iphone: "iPhone 15 emulato, con il motore di Safari (WebKit)",
        android: "Pixel 7 (Android) emulato, con il motore di Chrome (Chromium)",
        ipad: "iPad Pro 11 emulato in verticale e in orizzontale, con il motore di Safari (WebKit)",
        fold: "Galaxy Z Fold 7 chiuso emulato, con il motore di Chrome (Chromium); solo nelle esecuzioni automatiche",
      },
      allBrowsers: "Tutti i browser",
      allDevices: "Tutti i dispositivi",
      autoOnly: "Solo nelle esecuzioni automatiche",
      manualOnly: "Avvio riservato al proprietario",
      tabsLabel: "Scegli il browser",
      tabsLabelMobile: "Scegli il dispositivo",
      noResults: "Nessun risultato ancora per questo browser: avvia i controlli per ottenerli.",
      runOn: (name) => `Palla a due su ${name}`,
      passed: "superato",
      notVerifiable: "non verificabile",
      blockedNote: (n) => `${n === 1 ? "1 controllo non verificabile" : `${n} controlli non verificabili`}: la protezione anti-bot dell'hosting ha bloccato il browser di test con un CAPTCHA. Non è un errore del sito.`,
      notPassed: "non superato",
      testError: "errore nel test",
      checkFailed: "verifica non superata",
      types: {
        smoke: [
          "Smoke: la prima prova, verifica che le funzioni principali del sito siano disponibili",
          "il fumo: la prima prova, come quando si accende un apparecchio appena montato per vedere se esce fumo. Se fallisce, inutile andare avanti",
        ],
        regression: [
          "Regression: verifica che ciò che funzionava non sia tornato indietro dopo una modifica",
          "la freccia che torna indietro: controlla che ciò che funzionava non sia «regredito» dopo una modifica al sito",
        ],
      },
      priorityFilter: "Priorità",
      allPriorities: "Tutte",
      priorities: {
        blocker: [
          "Blocker, tiro da tre: se è un errore, il sito o una sua funzione principale non è utilizzabile",
          "tiro da tre: se è un errore, il sito ha un problema serio",
        ],
        major: [
          "Major, tiro da due: importante, ma un errore non impedisce di usare il sito",
          "tiro da due: importante, si gioca ancora ma va sistemato",
        ],
      },
      other: "Altro",
      runNow: "Palla a due: avvia i controlli",
      kickoff: (min) => `Gioca una partita vera: i controlli partono adesso sul sito e la segui qui, in circa ${min === 1 ? "1 minuto" : `${min} minuti`}.`,
      // Il Playground è un campetto: una partita alla volta, poi una pausa per pulire il parquet.
      running: "Partita in corso…",
      availableIn: (min) => `Pulizia del parquet: libero tra ${min} min`,
      courtBusy: "Il campetto è occupato: c'è una partita in corso. Quando finisce, puoi scendere in campo anche tu; intanto puoi seguirla qui sotto.",
      courtCleaning: (min) =>
        `Stanno pulendo il parquet: il campetto torna libero tra ${min === 1 ? "1 minuto" : `${min} minuti`}. Intanto puoi guardare i risultati dell'ultima partita.`,
      // Spiegazioni nel tooltip del pulsante: perché si aspetta, con le regole del campetto.
      whyLink: "Perché devo aspettare?",
      whyBusy: (min) =>
        `Come al campetto, si gioca una partita alla volta: chi arriva aspetta il suo turno a bordo campo. La partita dura circa ${min === 1 ? "1 minuto" : `${min} minuti`}.`,
      whyCleaning: (min) =>
        `Una partita ogni ${min} minuti, uguale per tutti i visitatori: tra una partita e l'altra si pulisce il parquet, così il sito non si affatica e il campetto resta aperto a tutti.`,
      live: {
        title: "In campo ora",
        steps: ["Preparazione del campo", "Riscaldamento", "Partita", "Fine partita"],
        stepsLabel: "Fasi della partita",
        arrive: "Si accendono le luci ed entrano i giocatori: la richiesta è arrivata a GitHub, che fa partire i controlli.",
        bench: "I giocatori aspettano a bordo campo: c'è ancora un'altra partita in corso, questa comincia subito dopo.",
        wheel: "I giocatori fanno la ruota mentre GitHub accende i browser che giocheranno la partita. Di solito ci vuole circa un minuto.",
        between: "Il prossimo tiro sta per partire.",
        publish: "Fine partita: i risultati vanno sul tabellone. Ancora qualche secondo.",
        other: "La partita si gioca sull'altra sezione: qui i risultati restano quelli dell'ultima volta.",
        now: "Controllo in corso",
        shooting: "Tiro in corso",
        on: (list) => `su ${list}`,
        tests: (done, total) => `${done} di ${total} controlli giocati`,
        pending: "in attesa",
        running: "in esecuzione",
        progressLabel: "Avanzamento della partita",
        announceNow: (title) => `Controllo in corso: ${title}`,
        announceShot: (made, title, where) => (made ? `Canestro: «${title}» su ${where} è passato` : `Ferro: «${title}» su ${where} non è passato`),
      },
      // Ogni controllo che finisce durante una partita è un tiro: canestro se passa, ferro se no.
      shot: {
        made: (title, where) => `Canestro! «${title}» su ${where}`,
        missed: (title, where) => `Ferro! «${title}» su ${where} non è passato`,
        score: (made, missed) => `Canestri ${made} · Ferri ${missed}`,
      },
      steps: {
        starting: "Richiesta inviata",
        queued: "Preparazione dell'ambiente di verifica",
        in_progress: "Verifica del sito in corso (circa 2–3 minuti)",
        refreshing: "Pubblicazione dei risultati",
      },
      msgFollowing: "Qualcuno ti ha preceduto: il campetto è occupato da una partita in corso. Quando finisce, puoi scendere in campo anche tu; intanto puoi seguirla qui sotto.",
      waiting: "In coda: c'è un'altra verifica in corso, questa partirà subito dopo",
      msgCooldown: (min) => `Stanno pulendo il parquet: il campetto torna libero tra ${min === 1 ? "1 minuto" : `${min} minuti`}.`,
      msgError: "Non è stato possibile avviare i controlli. Riprova più tardi.",
      msgSlow: "La verifica sta richiedendo più del previsto. Riprova a ricaricare la pagina tra qualche minuto.",
      msgDone: "Fatto! Ecco i risultati appena ottenuti.",
      msgDoneKo: "Verifica terminata: alcuni controlli non sono andati a buon fine.",
    },
    en: {
      loadError: "Results can't be loaded right now. Please try again shortly.",
      siteOk: "Site operational",
      siteKo: "Issues detected",
      siteUnverified: "Can't be verified right now",
      lastRun: (ago, by) => `Last run ${ago}, started by ${by}`,
      triggers: {
        schedule: "the hourly automatic run",
        push: "a code update",
        website: "a site visitor",
        manual: "a manual start",
        local: "a local run",
      },
      checksPassed: "checks passed",
      notVerifiedCount: (n) => `+ ${n} not verifiable`,
      successRate: "success rate",
      ofVerified: "of the checks that could be verified",
      duration: "check duration",
      durationAll: "check time (browsers in parallel)",
      durationAllMobile: "check time (devices in parallel)",
      totalDuration: "total time on GitHub",
      testsPart: (time, parallel) => `tests: ${time}${parallel ? ` (${parallel})` : ""}`,
      parallelBrowsers: "browsers in parallel",
      parallelDevices: "devices in parallel",
      overhead: (time) => `On top of the tests, ${time} go into preparing the machines and publishing the results: that's the total time shown above.`,
      chartTitle: "Duration per browser",
      chartTitleMobile: "Duration per device",
      resultsTitle: "Latest run results",
      casesTitle: (n) => `All checks (${n})`,
      legendTypes: "Test type",
      legendTitle: "How to read the game",
      legendMore: "Full legend",
      legendHint: "First time here? Start here: in a minute you'll know how to read the court.",
      legendHintClose: "Hide the tip",
      legendIntro: "Every ball on the court is a check of the site. The symbol tells how it went; the position tells how much it matters: the most important ones are three-pointers.",
      legendScore: "The score",
      legendPriorities: "Priority",
      slowest: "the slowest",
      chartNote: "The browsers are checked at the same time, each on a separate computer: the run lasts as long as the slowest browser.",
      chartNoteMobile: "The devices are emulated at the same time, each on a separate computer: the run lasts as long as the slowest device.",
      howTitle: "How does it work?",
      close: "Close",
      how: [
        "For every run, GitHub Actions starts a separate computer for each browser, and they all start together.",
        "On each computer the checks run one after another, always in the same order.",
        "That's why the test time is the one of the slowest browser, not the sum of the times.",
        "The total time also includes preparing the machines (start-up, building the project, installing Edge) and publishing the results on the site.",
        "Like at the playground, everyone takes turns: one game at a time and, between visitors' runs, 10 minutes to mop the court. The pause is the same for everyone, so the site doesn't get tired.",
        "A bar's length shows only the time; next to each browser you'll find how many checks it passed.",
        "The checks cover the desktop version of the site: Chrome, Edge, Firefox and Safari.",
      ],
      howMobile: [
        "For every run, GitHub Actions starts a separate computer for each device, and they all start together.",
        "The devices are emulated: the same browser engine (Safari for iPhone and iPad, Chrome for Android) with the screen, touch and identity of an iPhone 15, a Pixel 7, an iPad Pro 11 and a folded Galaxy Z Fold 7. They are not real devices.",
        "On each computer the checks run one after another, like a person would: on phones they also open the site's mobile menu.",
        "That's why the test time is the one of the slowest device, not the sum of the times.",
        "The total time also includes preparing the machines (start-up and building the project) and publishing the results on the site.",
        "Like at the playground, everyone takes turns: one game at a time and, between visitors' runs, 10 minutes to mop the court. The pause is the same for everyone, so the site doesn't get tired.",
        "The iPad is tested both in portrait and in landscape; the Galaxy Fold only in the automatic runs.",
      ],
      areas: { functional: "Functionality", security: "Security", marketing: "Marketing", seo: "SEO", accessibility: "Accessibility" },
      areaDesc: {
        functional: "The site opens, the menu leads to the right pages, cookies respect the visitor's choice.",
        security: "Secure connection and basic protections, checked without attacking the site.",
        marketing: "Reliable statistics, measurable campaigns, contacts always at hand.",
        seo: "The signals Google and social networks read to understand and show the pages.",
        accessibility: "The site works with a keyboard alone, with a screen reader or with low vision too.",
      },
      areasLabel: "Choose the court",
      heroEyebrow: "Quality Lab",
      heroTitle: "My website trains every day.",
      heroStory: [
        "Like at the gym: the same shots, repeated several times a day on 9 browsers and devices. Every check is a shot: a basket if the site does what it should, a miss if it doesn't. The results are the real ones, even when the ball doesn't go in. And you can take the tip-off.",
      ],
      court: {
        label: "Shot chart: one shot for each check, Blockers are three-pointers and Majors two-pointers",
        site: "Site",
        bug: "Bugs",
        made: "Basket: passed",
        missed: "Rim: check not passed",
        lost: "Turnover: test error",
        void: "Can't be verified",
        zone: { blocker: "Three-pointer (Blocker)", major: "Two-pointer (Major)" },
        state: {
          passed: "basket, check passed",
          failed: "miss, needs fixing",
          broken: "miss, needs fixing",
          skipped: "can't be verified",
          running: "running",
          pending: "waiting",
        },
        line: (name, made, total) => `${name}: ${made} baskets out of ${total} shots.`,
        led: {
          label: (site, bug) => `Scoreboard: Site ${site}, Bugs ${bug}`,
          points: "points",
          clock: "Game time",
          period: "Quarters",
          periodOne: "Quarter",
          fouls: "Fouls",
          foulsHint: "Fouls: shots stopped by the hosting's anti-bot protection. They don't count towards the score.",
          rules: "One point for every check: to the Site if it passes, to the Bugs if it needs fixing.",
          periodsTitle: "Points per quarter",
          total: "Tot.",
        },
        postponed: (name) => `${name}: game postponed. The hosting's anti-bot protection stopped the test browser: it's not a site error.`,
        missedTitle: "Missed shots",
        noMisses: "No missed shots: a clean game.",
        missedHint: "Tap a shot to see it on the court.",
      },
      box: {
        title: "The box score",
        intro: "Every device plays its own game. Three-pointers are the Blocker checks: miss one and the site has a serious problem. Two-pointers are the Majors: important, but the game goes on.",
        cols: ["Device", "Points Site – Bugs", "Threes", "Twos", "Duration"],
        score: (site, bugs) => `${site} – ${bugs}`,
        of: (a, b) => `${a} of ${b}`,
        postponed: "Postponed",
        open: (name) => `Open the shot chart for ${name}`,
      },
      statusLabel: "Site status",
      legendStates: "Result",
      states: {
        passed: "passed: the check went well",
        failed: "check not passed: the test looked and the site doesn't do what it should. To fix on the site",
        broken: "test error: the test stopped before checking (time ran out, element not found, code error). Look at the test or at what changed on the site",
        skipped: "not verifiable: the check couldn't take a look, it's not a site error",
      },
      groupOk: (passed, verified) => `${passed}/${verified} ok`,
      groupBad: (n) => `${n} to fix`,
      explainButton: (name) => `What does the check “${name}” mean?`,
      explainWhat: "What it checks",
      explainWhy: "Why it matters",
      sections: { desktop: "Desktop", mobile: "Phones and tablets" },
      securityNote:
        "These checks verify that the site is properly protected: secure connection, valid certificate and protection settings. " +
        "They're the same for every browser, so they're checked once, with Chrome.",
      durationSecurity: "time of the security checks",
      ownerOnlyTitle: "Why only the owner can start them",
      ownerOnly:
        "To protect the site, I start the security checks myself, now and then. " +
        "Below you'll find the results of the latest check, with its date.",
      durationSeo: "time of the SEO checks",
      durationMarketing: "time of the marketing checks",
      durationAccessibility: "time of the accessibility checks",
      seoNote:
        "The basic signals Google and social networks read on every key page: title, description, language, " +
        "canonical address and sharing preview. They're the same for every browser, so they're checked once, with Chrome.",
      marketingNote:
        "Visit measurement (Google Analytics 4 with consent), UTM campaign parameters, contacts, brand in titles, " +
        "404 page, social previews and speed on phones. The tests' Analytics hits are always blocked, " +
        "so the statistics stay clean. Checked once, with Chrome.",
      accessibilityNote:
        "The 10 essential checks of the WCAG 2.2 guidelines (level AA) on every key page: image alt text, " +
        "contrast, keyboard-only use, visible focus, links and buttons with a name, page title and language. " +
        "They are the basics: no automated test replaces trying the site with a keyboard and a screen reader. Checked once, with Chrome.",
      sectionsLabel: "Choose where to check the site",
      variantNames: { chromium: "computer", android: "Android", fold: "folded Galaxy Fold", msedge: "computer", firefox: "computer", webkit: "computer", iphone: "iPhone", ipad: "iPad portrait", ipadland: "iPad landscape" },
      failedOn: (names) => `not passed on: ${names}`,
      mobileVisitor: "You're on a smartphone or tablet: the checks don't run on your device but on GitHub computers, and they check the desktop version of the site.",
      mobileNote: "The checks don't run on your device: GitHub computers emulate phones and tablets (screen, touch and device identity).",
      matrix: (checks, browsers) =>
        `${checks} checks, repeated on ${browsers.length} desktop browsers (${browsers.join(", ")})`,
      matrixMobile: (checks, devices) =>
        `${checks} checks, repeated on ${devices.length} emulated devices (${devices.join(", ")})`,
      engines: {
        chromium: "Google Chrome (Chromium engine): computer",
        msedge: "Microsoft Edge (Chromium engine): computer",
        firefox: "Firefox (Gecko engine): computer",
        webkit: "Safari (WebKit engine): computer",
        iphone: "Emulated iPhone 15, with Safari's engine (WebKit)",
        android: "Emulated Pixel 7 (Android), with Chrome's engine (Chromium)",
        ipad: "Emulated iPad Pro 11 in portrait and landscape, with Safari's engine (WebKit)",
        fold: "Emulated folded Galaxy Z Fold 7, with Chrome's engine (Chromium); automatic runs only",
      },
      allBrowsers: "All browsers",
      allDevices: "All devices",
      autoOnly: "Automatic runs only",
      manualOnly: "Started by the owner only",
      tabsLabel: "Choose the browser",
      tabsLabelMobile: "Choose the device",
      noResults: "No results yet for this browser: run the checks to get them.",
      runOn: (name) => `Tip-off on ${name}`,
      passed: "passed",
      notVerifiable: "not verifiable",
      blockedNote: (n) => `${n === 1 ? "1 check" : `${n} checks`} could not be verified: the host's anti-bot protection blocked the test browser with a CAPTCHA. This is not a site error.`,
      notPassed: "not passed",
      testError: "test error",
      checkFailed: "check not passed",
      types: {
        smoke: [
          "Smoke: the first test, checks that the site's main functions are available",
          "smoke: the first test, like switching on a freshly built device to see if smoke comes out. If it fails, there's no point going on",
        ],
        regression: [
          "Regression: checks that what used to work hasn't gone backwards after a change",
          "the arrow going back: checks that what used to work hasn't “regressed” after a change to the site",
        ],
      },
      priorityFilter: "Priority",
      allPriorities: "All",
      priorities: {
        blocker: [
          "Blocker, three-pointer: if it's a miss, the site or one of its main functions can't be used",
          "three-pointer: if it's a miss, the site has a serious problem",
        ],
        major: [
          "Major, two-pointer: important, but a miss doesn't stop people from using the site",
          "two-pointer: important, the game goes on but it needs fixing",
        ],
      },
      other: "Other",
      runNow: "Tip-off: run the checks",
      kickoff: (min) => `Play a real game: the checks start now on the site and you follow it here, in about ${min === 1 ? "1 minute" : `${min} minutes`}.`,
      running: "Game in progress…",
      availableIn: (min) => `Mopping the court: free in ${min} min`,
      courtBusy: "The court is busy: a game is on. When it ends, you can play too; meanwhile, you can follow it below.",
      courtCleaning: (min) =>
        `They're mopping the court: it's free again in ${min === 1 ? "1 minute" : `${min} minutes`}. Meanwhile, have a look at the results of the last game.`,
      whyLink: "Why do I have to wait?",
      whyBusy: (min) =>
        `Like at the playground, one game at a time: whoever arrives waits for their turn courtside. A game lasts about ${min === 1 ? "1 minute" : `${min} minutes`}.`,
      whyCleaning: (min) =>
        `One game every ${min} minutes, the same for every visitor: between games the court gets mopped, so the site doesn't get tired and the court stays open to everyone.`,
      live: {
        title: "On court now",
        steps: ["Getting the court ready", "Warm-up", "Game", "Game over"],
        stepsLabel: "Stages of the game",
        arrive: "The lights come on and the players walk in: the request reached GitHub, which starts the checks.",
        bench: "The players wait courtside: another game is still on, this one starts right after.",
        wheel: "The players run the layup lines while GitHub starts the browsers that will play the game. It usually takes about a minute.",
        between: "The next shot is about to go up.",
        publish: "Game over: the results go up on the scoreboard. A few more seconds.",
        other: "The game is being played in the other section: the results here stay those of last time.",
        now: "Check in progress",
        shooting: "Shot in the air",
        on: (list) => `on ${list}`,
        tests: (done, total) => `${done} of ${total} checks played`,
        pending: "waiting",
        running: "running",
        progressLabel: "Game progress",
        announceNow: (title) => `Check in progress: ${title}`,
        announceShot: (made, title, where) => (made ? `Basket: “${title}” on ${where} passed` : `Off the rim: “${title}” on ${where} didn't pass`),
      },
      shot: {
        made: (title, where) => `Swish! “${title}” on ${where}`,
        missed: (title, where) => `Off the rim! “${title}” on ${where} didn't pass`,
        score: (made, missed) => `Baskets ${made} · Rims ${missed}`,
      },
      steps: {
        starting: "Request sent",
        queued: "Preparing the test environment",
        in_progress: "Checking the site (about 2–3 minutes)",
        refreshing: "Publishing the results",
      },
      msgFollowing: "Someone beat you to it: the court is busy with a game. When it ends, you can play too; meanwhile, you can follow it below.",
      waiting: "Queued: another run is in progress, this one will start right after",
      msgCooldown: (min) => `They're mopping the court: it's free again in ${min === 1 ? "1 minute" : `${min} minutes`}.`,
      msgError: "The checks couldn't be started. Please try again later.",
      msgSlow: "The run is taking longer than expected. Try reloading the page in a few minutes.",
      msgDone: "Done! Here are the fresh results.",
      msgDoneKo: "Run finished: some checks did not pass.",
    },
  };
  const T = TEXTS[LANG];

  const state = {
    summary: null,
    status: null,
    section: "desktop", // "desktop" (browser per computer), "mobile" (dispositivi emulati) o "security"
    lastFunctionalSection: "desktop", // sezione a cui tornare passando da Sicurezza a Funzionalità
    view: "all", // scheda selezionata: "all" oppure un browser o dispositivo della sezione
    priority: "all", // filtro dei controlli: "all", "blocker" oppure "major"
    shot: {}, // tiro scelto sulla carta di tiro, per campetto (chiave del controllo)
    openGroups: {}, // gruppi aperti o chiusi a mano dal visitatore (chiave: campetto|sezione|scheda|gruppo)
  };

  // Icone disegnate (tratto, colore del testo): uguali su ogni dispositivo, al posto delle emoji.
  const svg = (path, size = 20) =>
    `<svg class="qlp-svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${path}</svg>`;
  const ICONS = {
    functional: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
    security: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/>',
    marketing: '<path d="M4 10v4h3l6 4V6L7 10z"/><path d="M16.5 9.5a3.5 3.5 0 010 5"/>',
    seo: '<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>',
    // Accessibilità: la figura con le braccia aperte, simbolo internazionale dell'accesso universale.
    accessibility: '<circle cx="12" cy="4.5" r="1.8"/><path d="M5 8.5l7 1.5 7-1.5"/><path d="M12 10v4l-3.5 6.5M12 14l3.5 6.5"/>',
    desktop: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
    mobile: '<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/>',
    play: '<path d="M7 5v14l11-7z" fill="currentColor"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/>',
    chevron: '<path d="M6 9l6 6 6-6"/>',
    // Smoke: un apparecchio da cui esce fumo (la prova di accensione). Regression: freccia che torna indietro.
    smoke: '<rect x="4" y="15" width="16" height="6" rx="1.5"/><path d="M9 12c-1.6-1.4 1.6-2.6 0-4s1.6-2.6 0-4"/><path d="M15 12c-1.6-1.4 1.6-2.6 0-4s1.6-2.6 0-4"/>',
    regression: '<path d="M9 14L4 9l5-5"/><path d="M4 9h11a5 5 0 010 10h-3"/>',
  };

  // Due campetti indipendenti: Funzionalità (computer e dispositivi) e Sicurezza.
  // Ognuno ha la sua partita, la sua barra di avanzamento, i suoi messaggi e la sua pausa:
  // si può giocare su entrambi nello stesso momento.
  const newCourt = () => ({
    phase: "idle", // idle | starting | queued | in_progress | refreshing
    message: null,
    messageKind: "info", // "info" oppure "warning" (avviso evidenziato)
    following: false, // true mentre la pagina segue un'esecuzione di questo campetto
    waiting: false, // true se l'esecuzione seguita è in coda dietro un'altra
    justUpdated: false,
    showWhy: false, // spiegazione "Perché devo aspettare?" aperta
    live: { seen: {}, allDoneAt: null, shown: 0, target: 0, startedAt: 0, since: 0, lastFrame: 0 },
    shots: newShots(),
    stage: newStage(), // il campo animato della partita seguita
    spots: null, // posizione di tiro di ogni controllo nella vista aperta
  });
  // Tiri a canestro della partita seguita: già visti, in coda, punteggio.
  function newShots() {
    return { seen: {}, results: {}, primed: false, queue: [], playing: false, last: null, lastAt: 0, hold: {}, made: 0, missed: 0 };
  }
  // L'ordine delle schede nella pagina: Funzionalità, Sicurezza, Marketing, SEO, Accessibilità.
  const courts = { functional: newCourt(), security: newCourt(), marketing: newCourt(), seo: newCourt(), accessibility: newCourt() };
  const AREAS = Object.keys(courts);
  const GAME_MINUTES = { functional: 3, seo: 1, marketing: 2, accessibility: 2, security: 1 }; // durata tipica di una partita, per le spiegazioni
  // Campetti "a sé": un solo browser (Chrome), niente schede per browser, la loro ultima partita.
  const COURT_SECTIONS = ["seo", "marketing", "accessibility", "security"];
  const areaOfSection = (section) => (COURT_SECTIONS.includes(section) ? section : "functional");
  const currentArea = () => areaOfSection(state.section);
  const C = () => courts[currentArea()]; // il campetto aperto nella pagina

  // Stato di un campetto da /status. Il plugin precedente (un solo campetto) non ha "courts":
  // in quel caso tutto vale per Funzionalità e la Sicurezza non si può avviare.
  function courtStatus(area) {
    const st = state.status;
    if (!st) return null;
    if (st.courts) return { configured: st.configured, ...(st.courts[area] || {}) };
    return area === "functional" ? st : { configured: false };
  }

  // Statistiche delle visite (Google Analytics, solo con il consenso del visitatore: gtag rispetta
  // la scelta fatta nel banner dei cookie). Nessun dato personale: solo quale scheda o campetto.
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

  // Feature nascoste dalla vetrina pubblica: restano nel summary.json (le legge la pagina riservata),
  // ma non vengono mostrate qui nella Playground. I conteggi si ricalcolano dai test rimasti (groupByBrowser).
  // La SEO base ora ha il suo campetto (area "seo"): nei summary precedenti era tra i controlli funzionali,
  // quindi lì la nascondiamo finché la prima esecuzione nuova non la sposta.
  const isLegacySeo = (t) => t.feature === "SEO" && t.area !== "seo";
  // GitHub Pages tiene i file in cache per qualche minuto: il parametro ?t= forza la versione aggiornata.
  const loadSummary = async () => {
    const s = (await getJson(cfg.summaryUrl + "?t=" + Date.now())).body;
    if (s && Array.isArray(s.tests)) s.tests = s.tests.filter((t) => !isLegacySeo(t));
    return s;
  };
  const loadStatus = async () => (await getJson(cfg.statusUrl)).body;

  // Testo nella lingua della pagina, con l'italiano come riserva se manca la traduzione.
  const titleOf = (t) => (LANG === "en" && t.en && t.en.title) || t.title;
  const featureOf = (t) => (LANG === "en" && t.en && t.en.feature) || t.feature || T.other;
  const explainOf = (t) => (t.explain && t.explain[LANG] && t.explain[LANG].what ? t.explain[LANG] : null);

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

  const seconds = (ms) => (ms / 1000).toLocaleString(LANG, { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + " s";

  // Tempo totale in minuti e secondi, es. "2 min 14 s".
  function minutes(ms) {
    const total = Math.round(ms / 1000);
    return `${Math.floor(total / 60)} min ${String(total % 60).padStart(2, "0")} s`;
  }

  // I browser girano in parallelo: nella vista "tutti i browser" il tempo è quello del più lento
  // (i summary più vecchi non hanno slowestDurationMs: lo ricaviamo da "runs").
  function totalDuration(s) {
    if (s.slowestDurationMs) return s.slowestDurationMs;
    const runs = Object.values(s.runs || {});
    return runs.length ? Math.max(...runs.map((r) => r.durationMs || 0)) : s.durationMs;
  }

  // "skipped" = bloccato dalla protezione anti-bot: non verificabile, ma non è un errore del sito.
  const isOk = (status) => status === "passed" || status === "skipped";


  // Due sezioni: i browser per computer e i dispositivi emulati. Ogni voce mostrata (scheda, badge,
  // riga del grafico) raggruppa una o più configurazioni di summary.json: l'iPad comprende
  // verticale e orizzontale. Nomi brevi per schede e badge; il tooltip (T.engines) li spiega.
  const SECTIONS = {
    desktop: {
      names: { chromium: "Chrome", msedge: "Edge", firefox: "Firefox", webkit: "Safari" },
      families: { chromium: ["chromium"], msedge: ["msedge"], firefox: ["firefox"], webkit: ["webkit"] },
      // Valore da inviare per avviare i controlli ("all" = tutta la sezione).
      run: { all: "desktop", chromium: "chromium", msedge: "msedge", firefox: "firefox", webkit: "webkit" },
    },
    mobile: {
      names: { iphone: "iPhone", android: "Android", ipad: "iPad", fold: "Galaxy Fold" },
      families: { iphone: ["iphone"], android: ["android"], ipad: ["ipad", "ipadland"], fold: ["fold"] },
      // Il Galaxy Fold gira solo nelle esecuzioni automatiche: niente pulsante.
      run: { all: "mobile", iphone: "iphone", android: "android", ipad: "ipad" },
    },
    // Controlli di sicurezza: stesso risultato con qualsiasi browser, quindi girano solo su Chrome.
    // Hanno il loro campetto: il pulsante avvia solo questi controlli (circa un minuto).
    security: {
      names: { chromium: "Chrome" },
      families: { chromium: ["chromium"] },
      run: { all: "security" },
    },
    // SEO base e Marketing: come la Sicurezza, un solo browser e un pulsante che avvia solo quei controlli.
    seo: {
      names: { chromium: "Chrome" },
      families: { chromium: ["chromium"] },
      run: { all: "seo" },
    },
    marketing: {
      names: { chromium: "Chrome" },
      families: { chromium: ["chromium"] },
      run: { all: "marketing" },
    },
    accessibility: {
      names: { chromium: "Chrome" },
      families: { chromium: ["chromium"] },
      run: { all: "accessibility" },
    },
  };
  let BROWSER_NAMES, FAMILIES, FAMILY_OF, RUN_KEY;
  function setSection(section) {
    state.section = section;
    ({ names: BROWSER_NAMES, families: FAMILIES, run: RUN_KEY } = SECTIONS[section]);
    FAMILY_OF = Object.fromEntries(Object.entries(FAMILIES).flatMap(([f, vs]) => vs.map((v) => [v, f])));
  }
  const isMobileSection = () => state.section === "mobile";
  const isSecuritySection = () => state.section === "security";
  const isCourtSection = () => COURT_SECTIONS.includes(state.section); // SEO, Marketing, Accessibilità o Sicurezza
  // Ogni controllo compare in una sola sezione: quelli di sicurezza nella loro, gli altri in Computer
  // e Smartphone. I summary più vecchi non hanno "area": sono tutti controlli funzionali.
  const inSection = (t) => (t.area || "functional") === areaOfSection(state.section);

  // Dispositivo di chi visita: iPhone, iPad (anche quando Safari si presenta come Mac) o Android.
  // Apre la sezione e la scheda corrispondenti; gli altri dispositivi partono dalla sezione Computer.
  function detectDevice() {
    const ua = navigator.userAgent || "";
    if (/iPhone|iPod/.test(ua)) return ["mobile", "iphone"];
    if (/iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return ["mobile", "ipad"];
    if (/Android/.test(ua)) return ["mobile", "android"];
    return ["desktop", "all"];
  }

  // Esito di un browser a partire dalle sue varianti: un fallimento vince; i controlli bloccati
  // dal CAPTCHA contano solo se nessuna variante è stata verificata.
  function combine(statuses) {
    if (statuses.includes("failed")) return "failed";
    if (statuses.includes("broken")) return "broken";
    if (statuses.includes("passed")) return "passed";
    return "skipped";
  }
  // Esito complessivo di un controllo su tutti i browser: il peggiore.
  function worst(statuses) {
    const rank = { passed: 0, skipped: 1, broken: 2, failed: 3 };
    return statuses.reduce((w, s) => ((rank[s] ?? 0) > (rank[w] ?? 0) ? s : w), "passed");
  }

  // Trasforma summary.json (una voce per variante) nella vista per browser mostrata nella pagina.
  function groupByBrowser(s) {
    if (!s || !s.tests) return s;
    const present = s.browsers || [];
    const fams = Object.keys(FAMILIES).filter((f) => FAMILIES[f].some((v) => present.includes(v)));
    const tests = s.tests.filter(inSection).map((t) => {
      const browsers = {};
      const durations = {};
      const failedVariants = {};
      for (const f of fams) {
        const vs = FAMILIES[f].filter((v) => t.browsers && v in t.browsers);
        if (!vs.length) continue;
        browsers[f] = combine(vs.map((v) => t.browsers[v]));
        durations[f] = Math.max(0, ...vs.map((v) => (t.durations && t.durations[v]) || 0));
        failedVariants[f] = vs.filter((v) => ["failed", "broken"].includes(t.browsers[v]));
      }
      return { ...t, browsers, durations, failedVariants, status: worst(Object.values(browsers)) };
    });
    const runs = {};
    for (const f of fams) {
      const vr = FAMILIES[f].map((v) => s.runs && s.runs[v]).filter(Boolean);
      if (!vr.length) continue;
      const latest = vr.reduce((a, b) => (new Date(b.startedAt) > new Date(a.startedAt) ? b : a));
      runs[f] = { ...latest, durationMs: Math.max(...vr.map((r) => r.durationMs || 0)) };
    }
    const all = tests.flatMap((t) => Object.values(t.browsers));
    const count = (x) => all.filter((y) => y === x).length;
    const skipped = count("skipped");
    const verified = all.length - skipped;
    const slowest = Object.values(runs).reduce((m, r) => Math.max(m, r.durationMs || 0), 0);
    // Ultima esecuzione che ha toccato questa sezione (es. solo i dispositivi, avviata da un visitatore).
    // Nella Sicurezza: l'ultima partita di sicurezza (che può essere più recente di quella dei browser).
    const courtRun = isCourtSection() && ((s.areaRuns && s.areaRuns[state.section]) || (isSecuritySection() && s.securityRun));
    const latestRun = courtRun
      ? courtRun
      : Object.values(runs).reduce((a, b) => (!a || new Date(b.startedAt) > new Date(a.startedAt) ? b : a), null);
    return {
      ...s,
      startedAt: (latestRun && latestRun.startedAt) || s.startedAt,
      // Durata totale su GitHub dell'ultima esecuzione che ha toccato questa sezione.
      totalMs: (latestRun && latestRun.totalMs) || null,
      trigger: (latestRun && latestRun.trigger) || s.trigger,
      tests,
      checks: tests.length,
      runs,
      browsers: fams,
      total: all.length,
      passed: count("passed"),
      failed: count("failed"),
      broken: count("broken"),
      skipped,
      successRate: verified ? Math.round((count("passed") / verified) * 1000) / 10 : 0,
      status: !verified ? "unverified" : count("failed") + count("broken") === 0 ? "passed" : "failed",
      slowestDurationMs: slowest || s.slowestDurationMs,
    };
  }
  // Il visitatore usa uno smartphone o un tablet? (schermo stretto o puntamento con il dito)
  const isMobileVisitor = () =>
    window.matchMedia("(max-width: 900px)").matches || window.matchMedia("(pointer: coarse)").matches;
  const TYPE_NAMES = { smoke: "Smoke", regression: "Regression" };

  function renderType(type) {
    if (!TYPE_NAMES[type]) return "";
    return ` <span class="qlp-type qlp-type-${esc(type)}" title="${esc(T.types[type][0])}">${svg(ICONS[type], 16)}${TYPE_NAMES[type]}</span>`;
  }

  const PRIORITY_NAMES = { blocker: "Blocker", major: "Major" };
  const priorityOf = (t) => (t.priority === "blocker" ? "blocker" : "major");

  function renderPriority(priority) {
    return `<span class="qlp-prio qlp-prio-${priority}" title="${esc(T.priorities[priority][0])}"><span class="qlp-pts qlp-pts-${priority}" aria-hidden="true">${priority === "blocker" ? 3 : 2}</span>${PRIORITY_NAMES[priority]}</span>`;
  }

  // Filtro per priorità: Tutte / Blocker / Major, con il numero di controlli di ciascuna.
  function renderPriorityFilter(tests) {
    if (!tests.some((t) => t.priority)) return "";
    const options = [["all", T.allPriorities], ["blocker", PRIORITY_NAMES.blocker], ["major", PRIORITY_NAMES.major]];
    return `<div class="qlp-filter" role="group" aria-label="${esc(T.priorityFilter)}">
      <span class="qlp-filter-label">${esc(T.priorityFilter)}:</span>
      ${options
        .map(([key, name]) => {
          const n = key === "all" ? tests.length : tests.filter((t) => priorityOf(t) === key).length;
          return `<button type="button" class="qlp-filter-btn" data-priority="${key}" aria-pressed="${state.priority === key}">${esc(name)} <span class="qlp-count">${n}</span></button>`;
        })
        .join("")}
    </div>`;
  }

  // Legenda come elenco: un tipo o una priorità per riga, con la sua spiegazione.
  // Legenda in due gruppi con il loro titolo: tipologia di test e priorità.
  function renderLegend(s, h = "h5") {
    const groups = [];
    // I quattro esiti: superato, verifica non superata (Assert), errore nel test (codice) e «non verificabile»
    // (la protezione anti-bot ha bloccato il controllo).
    groups.push([
      T.legendStates,
      ["passed", "failed", "broken", "skipped"].map((st) => [`<span class="qlp-state">${shotIcon(st)}</span>`, T.states[st]]),
    ]);
    // Solo le tipologie presenti nella sezione (es. la Sicurezza non ha controlli Smoke).
    const types = Object.keys(TYPE_NAMES).filter((type) => s.tests.some((t) => t.type === type));
    if (types.length) {
      groups.push([T.legendTypes, types.map((type) => [renderType(type), T.types[type][1]])]);
    }
    if (s.tests.some((t) => t.priority)) {
      groups.push([T.legendPriorities, [[renderPriority("blocker"), T.priorities.blocker[1]], [renderPriority("major"), T.priorities.major[1]]]]);
    }
    if (!groups.length) return "";
    return `<div class="qlp-legend">${groups
      .map(
        ([title, items]) => `<div class="qlp-legend-group">
          <${h}>${esc(title)}</${h}>
          <ul>${items.map(([chip, text]) => `<li>${chip}<span>${esc(text)}</span></li>`).join("")}</ul>
        </div>`,
      )
      .join("")}</div>`;
  }



  // Accanto a ogni controllo: i 4 browser. Il tooltip dice cosa comprende ciascuno e,
  // se qualcosa non va, su quale variante (es. "non superato su: iPhone").
  function renderBrowsers(t, info) {
    if (!t.browsers) return "";
    return `<span class="qlp-browsers">${Object.keys(BROWSER_NAMES)
      .filter((f) => f in t.browsers || (info && info.families.includes(f)))
      .map((f) => {
        // Durante un'esecuzione mostriamo lo stato in diretta, altrimenti l'ultimo risultato.
        const st = liveStateOf(info, t, f) || t.browsers[f];
        const word = { passed: T.passed, skipped: T.notVerifiable, failed: T.checkFailed, broken: T.testError, pending: T.live.pending, running: T.live.running }[st] || T.notPassed;
        const failed = (t.failedVariants && t.failedVariants[f]) || [];
        // Se qualcosa non va, il tooltip dice su quale variante (es. "non superato su: iPhone").
        const detail = failed.length && FAMILIES[f].length > 1 && !["pending", "running"].includes(st) ? T.failedOn(failed.map((v) => T.variantNames[v]).join(", ")) : word;
        return `<span class="qlp-b qlp-b-${esc(st)}" title="${esc(`${T.engines[f]} · ${detail}`)}">${BROWSER_NAMES[f]}</span>`;
      })
      .join("")}</span>`;
  }



  // Finestra modale "Come funziona?": creata una sola volta e aggiunta a <body>,
  // così non si chiude quando il riquadro viene ridisegnato durante un'esecuzione.
  let dialog = null;
  function howDialog() {
    if (!dialog) {
      dialog = document.createElement("dialog");
      dialog.className = "qlp qlp-modal";
      dialog.setAttribute("aria-labelledby", "qlp-how-title");
      dialog.setAttribute("data-no-translation", ""); // le traduzioni le gestiamo noi, non TranslatePress
      // Un clic sullo sfondo scuro (fuori dal contenuto) chiude la finestra; Esc la chiude già da solo.
      dialog.addEventListener("click", (e) => {
        if (e.target === dialog) dialog.close();
      });
      document.body.appendChild(dialog);
    }
    // Il testo dipende dalla sezione aperta (computer o dispositivi emulati).
    const lines = isMobileSection() ? T.howMobile : T.how;
    dialog.innerHTML = `
      <h3 id="qlp-how-title">${esc(T.howTitle)}</h3>
      <ul>${lines.map((line) => `<li>${esc(line)}</li>`).join("")}</ul>
      <form method="dialog"><button type="submit" class="qlp-run">${esc(T.close)}</button></form>`;
    return dialog;
  }

  // Finestra "Come si legge la partita": la legenda completa e le regole del punteggio, in un posto solo.
  // Sotto il campo resta la mini-legenda dei tre simboli, che serve a colpo d'occhio.
  let legendBox = null;
  function legendDialog(s) {
    if (!legendBox) {
      legendBox = document.createElement("dialog");
      legendBox.className = "qlp qlp-modal qlp-modal-legend";
      legendBox.setAttribute("aria-labelledby", "qlp-legend-title");
      legendBox.setAttribute("data-no-translation", "");
      legendBox.addEventListener("click", (e) => {
        if (e.target === legendBox) legendBox.close();
      });
      // La pagina si ridisegna mentre la finestra è aperta: alla chiusura il fuoco torna al pulsante nuovo.
      legendBox.addEventListener("close", () => {
        if (!document.activeElement || document.activeElement === document.body) {
          const b = root.querySelector(".qlp-legend-btn");
          if (b) b.focus();
        }
      });
      document.body.appendChild(legendBox);
    }
    const L = T.court.led;
    legendBox.innerHTML = `
      <h3 id="qlp-legend-title" tabindex="-1">${esc(T.legendTitle)}</h3>
      <p class="qlp-legend-intro">${esc(T.legendIntro)}</p>
      ${renderLegend(s, "h4")}
      <h4>${esc(T.legendScore)}</h4>
      <p>${esc(L.rules)} ${esc(L.foulsHint)}</p>
      <form method="dialog"><button type="submit" class="qlp-run">${esc(T.close)}</button></form>`;
    return legendBox;
  }
  const legendIcon = () => svg(ICONS.info, 18);
  // Alla prima visita, un suggerimento accanto al pulsante; sparisce per sempre quando si apre la legenda
  // o lo si chiude. Si ricorda solo questo, nel browser del visitatore (nessun cookie, nessun dato personale).
  const HINT_KEY = "qlp-legend-seen";
  const hintSeen = () => {
    try {
      return localStorage.getItem(HINT_KEY) === "1";
    } catch (e) {
      return true; // memoria del browser non disponibile: meglio non mostrarlo a ogni visita
    }
  };
  function hideHint() {
    try {
      localStorage.setItem(HINT_KEY, "1");
    } catch (e) {
      // niente da fare: il suggerimento sparisce comunque per questa visita
    }
    state.hintHidden = true;
  }

  // Finestra ⓘ: spiegazione di un controllo in parole semplici (cosa verifica e perché conta).
  // Come "Come funziona?", è creata una volta sola e aggiunta a <body>.
  let explainBox = null;
  function explainDialog(t) {
    if (!explainBox) {
      explainBox = document.createElement("dialog");
      explainBox.className = "qlp qlp-modal";
      explainBox.setAttribute("aria-labelledby", "qlp-explain-title");
      explainBox.setAttribute("data-no-translation", "");
      explainBox.addEventListener("click", (e) => {
        if (e.target === explainBox) explainBox.close();
      });
      document.body.appendChild(explainBox);
    }
    const e = explainOf(t);
    explainBox.innerHTML = `
      <h3 id="qlp-explain-title">${esc(titleOf(t))}</h3>
      <h4>${esc(T.explainWhat)}</h4>
      <p>${esc(e.what)}</p>
      ${e.why ? `<h4>${esc(T.explainWhy)}</h4><p>${esc(e.why)}</p>` : ""}
      <form method="dialog"><button type="submit" class="qlp-run">${esc(T.close)}</button></form>`;
    return explainBox;
  }

  /* ---------- Avanzamento in diretta ---------- */
  // Durante un'esecuzione i test comunicano a WordPress "iniziato / superato / fallito" (status.progress).
  // Da qui ricaviamo lo stato di ogni controllo e una barra che si riempie in modo continuo,
  // agganciata ai dati reali: non supera mai il punto successivo e non torna mai indietro.

  const ALL_TEST_BROWSERS = ["chromium", "msedge", "firefox", "webkit", "iphone", "android", "fold", "ipad", "ipadland"];
  const SETUP_MS = 75000; // durata tipica della preparazione dei browser su GitHub
  const PUBLISH_MS = 30000; // durata tipica della pubblicazione dei risultati

  // "since": l'esecuzione da seguire è quella creata dopo questo istante (non quella precedente, già finita).
  function resetLive(c, since) {
    const live = c.live;
    live.seen = {};
    live.allDoneAt = null;
    live.shown = 0;
    live.target = 0;
    live.startedAt = Date.now();
    live.since = since || 0;
    if (c.stage) stopStage(c);
    c.shots = newShots(); // nuova partita: punteggio da zero
  }

  // L'esecuzione nello stato è quella che stiamo seguendo?
  const isFollowedRun = (c, run) => run && new Date(run.createdAt).getTime() >= c.live.since;

  // Varianti coinvolte nell'esecuzione, dal titolo (es. "E2E · website · safari"); altrimenti tutte.
  function runBrowsers(run) {
    const m = run && run.title && run.title.match(/·\s*([a-z]+)\s*$/);
    if (!m) return ALL_TEST_BROWSERS;
    if (m[1] === "desktop") return Object.values(SECTIONS.desktop.families).flat();
    if (m[1] === "mobile") return ["iphone", "android", "ipad", "ipadland"]; // il Fold solo in automatico
    if (m[1] === "ipad") return SECTIONS.mobile.families.ipad;
    if (COURT_SECTIONS.includes(m[1])) return ["chromium"];
    return ALL_TEST_BROWSERS.includes(m[1]) ? [m[1]] : ALL_TEST_BROWSERS;
  }

  // Avanzamento della partita del campetto aperto (null se non ce n'è una da seguire).
  function liveInfo() {
    const c = C();
    const live = c.live;
    const st = courtStatus(currentArea());
    if (!c.following || !st || !isFollowedRun(c, st.run) || !state.summary) return null;
    const browsers = runBrowsers(st.run);
    const progress = st.progress || {};
    const tests = state.summary.tests.filter((t) => t.key && inSection(t)); // solo i controlli della sezione aperta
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
          live.seen[id] = live.seen[id] || now;
          const expected = (t.durations && t.durations[b]) || 3000;
          partial += Math.min(0.9, (now - live.seen[id]) / expected); // il test in corso conta in parte
          current.push({ b, t });
        }
      }
    }
    const total = tests.length * browsers.length;
    // Per il testo: un controllo è completato su un browser quando lo è su tutte le sue varianti.
    const families = Object.keys(FAMILIES).filter((f) => FAMILIES[f].some((v) => browsers.includes(v)));
    const info = { browsers, families, progress, done, partial, total, current, hasData: Object.keys(progress).length > 0 };
    info.checksTotal = tests.length * families.length;
    info.checksDone = tests.reduce(
      (n, t) => n + families.filter((f) => !["pending", "running"].includes(liveStateOf(info, t, f))).length,
      0,
    );
    return info;
  }

  // Percentuale "vera" verso cui la barra si muove.
  function liveTarget(info) {
    const c = C();
    const live = c.live;
    const now = Date.now();
    if (c.phase === "refreshing") return 100; // esecuzione finita, risultati in arrivo
    if (!info || info.done + info.current.length === 0) {
      // Richiesta inviata e preparazione dei browser: 2% → 14% nel tempo tipico.
      return Math.min(14, 2 + ((now - live.startedAt) / SETUP_MS) * 12);
    }
    if (info.done < info.total) {
      live.allDoneAt = null;
      return 15 + 80 * ((info.done + info.partial) / info.total); // controlli: 15% → 95%
    }
    live.allDoneAt = live.allDoneAt || now;
    return Math.min(99, 95 + ((now - live.allDoneAt) / PUBLISH_MS) * 4); // pubblicazione: 95% → 99%
  }

  // In che momento della partita siamo: le quattro fasi mostrate nel pannello e giocate sul campo.
  // arrive: richiesta inviata, si accendono le luci ed entrano i giocatori. bench: in coda dietro un'altra partita.
  // wheel: GitHub prepara i browser, i giocatori fanno la ruota. game: i controlli, un tiro ciascuno. end: pubblicazione.
  function livePhase(c, info) {
    if (c.phase === "starting") return "arrive";
    if (c.phase === "refreshing") return "end";
    if (!info) return "arrive"; // GitHub non mostra ancora l'esecuzione
    if (c.waiting) return "bench";
    if (info.done + info.current.length === 0) return "wheel";
    if (info.done >= info.total) return "end";
    return "game";
  }
  const STEP_OF = { arrive: 0, bench: 0, wheel: 1, game: 2, end: 3 };

  // Il controllo da raccontare: quello del tiro in volo, altrimenti il primo in corso nella vista aperta.
  function featuredCheck(c, info) {
    const sh = c.shots;
    if (sh.playing && sh.last && shotInView(sh.last.b)) {
      const t = state.summary.tests.find((x) => x.key === sh.last.key);
      if (t) return { t, browsers: [sh.last.b], shooting: true };
    }
    if (!info) return null;
    const now = info.current.filter((x) => shotInView(x.b));
    if (!now.length) return null;
    const t = now[0].t;
    return { t, browsers: now.filter((x) => x.t === t).map((x) => x.b), shooting: false };
  }

  const browserList = (bs) =>
    [...new Set(bs.map((b) => (isMobileSection() ? SHOT_NAMES[b] : BROWSER_NAMES[FAMILY_OF[b]] || SHOT_NAMES[b])))].join(", ");

  // Il pannello "In campo ora": le fasi, il controllo in corso in parole semplici, l'avanzamento e l'ultimo tiro.
  function renderLiveProgress() {
    const c = C();
    const live = c.live;
    if (c.phase === "idle") return "";
    const info = liveInfo();
    const phase = livePhase(c, info);
    const step = STEP_OF[phase];
    const pct = Math.round(live.shown);
    const steps = T.live.steps
      .map((name, i) => {
        const s = i < step ? "done" : i === step ? "now" : "todo";
        return `<li class="qlp-step qlp-step-${s}"${i === step ? ' aria-current="step"' : ""}>${esc(name)}</li>`;
      })
      .join("");
    let main;
    const f = phase === "game" ? featuredCheck(c, info) : null;
    if (f) {
      const e = explainOf(f.t);
      main = `<p class="qlp-now-kicker">${esc(f.shooting ? T.live.shooting : T.live.now)}</p>
        <p class="qlp-now-title">${esc(titleOf(f.t))}</p>
        <p class="qlp-now-meta">${esc(T.court.zone[priorityOf(f.t)])}${isCourtSection() ? "" : ` · ${esc(T.live.on(browserList(f.browsers)))}`}</p>
        ${e ? `<p class="qlp-now-what">${esc(e.what)}</p>` : ""}`;
    } else {
      const text = phase === "arrive" ? T.live.arrive : phase === "bench" ? T.live.bench : phase === "wheel" ? T.live.wheel : phase === "end" ? T.live.publish : info && !info.checksTotal ? T.live.other : T.live.between;
      main = `<p class="qlp-now-kicker">${esc(T.live.steps[step])}</p><p class="qlp-now-text">${esc(text)}</p>`;
    }
    const sh = c.shots;
    countShots(c);
    const last = sh.last && shotInView(sh.last.b) && !(sh.playing && f && f.shooting)
      ? `<p class="qlp-now-last"><span class="qlp-now-last-icon">${shotIcon(sh.last.result)}</span>${esc((sh.last.result === "passed" ? T.shot.made : T.shot.missed)(sh.last.title, sh.last.where))}</p>`
      : "";
    const count = info && info.checksTotal ? T.live.tests(info.checksDone, info.checksTotal) : T.live.steps[step];
    return `<section class="qlp-now" aria-label="${esc(T.live.title)}">
      <div class="qlp-now-head"><span class="qlp-now-live"><span class="qlp-pulse"></span>${esc(T.live.title)}</span>
        <ol class="qlp-steps" aria-label="${esc(T.live.stepsLabel)}">${steps}</ol></div>
      <div class="qlp-now-main">${main}</div>
      <div class="qlp-live">
        <div class="qlp-live-head"><span class="qlp-live-phase">${esc(count)}</span><span class="qlp-live-pct">${pct}%</span></div>
        <div class="qlp-live-track" role="progressbar" aria-label="${esc(T.live.progressLabel)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}">
          <span class="qlp-live-fill" style="width:${live.shown.toFixed(2)}%"></span>
        </div>
        <p class="qlp-live-score">${esc(T.shot.score(sh.made, sh.missed))}</p>
      </div>
      ${last}
    </section>`;
  }

  /* ---------- La partita sul campo ---------- */
  // Il campo grande è il palcoscenico: cinque giocatori visti dall'alto, come su una lavagna tattica.
  // Il disegno (.qlp-stage) è un elemento solo per campetto, che sopravvive ai ridisegni della pagina
  // (ogni 5 secondi), così un movimento in corso non riparte da capo. Coordinate del campo: 1500 × 1600.

  const SHOT_NAMES = {
    chromium: "Chrome", msedge: "Edge", firefox: "Firefox", webkit: "Safari",
    iphone: "iPhone", android: "Android", ipad: "iPad", ipadland: "iPad", fold: "Galaxy Fold",
  };
  const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const HOOP = [750, 157];
  const NUMBERS = [4, 6, 8, 10, 12];
  // La fila della ruota, sull'ala destra: il primo parte in terzo tempo, poi torna in fondo dal lato sinistro.
  const LINE = [[1110, 650], [1190, 765], [1270, 880], [1350, 995], [1430, 1110]];
  // Dove aspettano i giocatori senza un tiro da fare: attorno al cerchio di metà campo.
  const REST = [[560, 1320], [940, 1320], [750, 1490], [380, 1480], [1120, 1480]];
  const BENCH = [[430, 1530], [590, 1530], [750, 1530], [910, 1530], [1070, 1530]];
  const HUDDLE = [0, 1, 2, 3, 4].map((i) => {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    return [750 + 135 * Math.cos(a), 1390 + 135 * Math.sin(a)];
  });
  const tr = ([x, y]) => `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  // Il tiratore sta appena dietro la sua posizione (rispetto al canestro), così il segnaposto resta visibile.
  function shooterSpot([x, y]) {
    const d = Math.hypot(x - HOOP[0], y - HOOP[1]) || 1;
    return [Math.min(1445, Math.max(55, x + ((x - HOOP[0]) / d) * 112)), Math.min(1545, Math.max(55, y + ((y - HOOP[1]) / d) * 112))];
  }

  function newStage() {
    return { node: null, mode: null, busyUntil: 0, pos: [], anim: [], key: [], order: [0, 1, 2, 3, 4], wheel: null, ball: null, ballAt: null, checkedAt: 0 };
  }

  function stageNode(c) {
    const st = c.stage;
    if (st.node) return st.node;
    const players = NUMBERS.map(
      (n) => `<g class="qlp-pl"><ellipse cx="10" cy="16" rx="56" ry="48" fill="rgba(0,0,0,0.28)"/>
        <circle r="52" fill="#12163a" stroke="#fff" stroke-width="9"/>
        <text y="19" text-anchor="middle" font-size="54" font-weight="800" fill="#fff">${n}</text></g>`,
    ).join("");
    st.node = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    st.node.setAttribute("class", "qlp-stage");
    st.node.setAttribute("viewBox", "0 0 1500 1600");
    st.node.setAttribute("aria-hidden", "true");
    st.node.setAttribute("focusable", "false");
    st.node.innerHTML = `
      <rect class="qlp-stage-dark" width="1500" height="1600" fill="#05071a" opacity="0"/>
      <circle class="qlp-stage-ripple" cx="${HOOP[0]}" cy="${HOOP[1]}" r="40" fill="none" stroke-width="12" opacity="0"/>
      <g class="qlp-stage-players">${players}</g>
      <g class="qlp-stage-ball" style="transform:${tr([750, 1400])}; opacity:0">
        <ellipse class="qlp-ball-shadow" cx="8" cy="22" rx="30" ry="16" fill="rgba(0,0,0,0.3)"/>
        <g class="qlp-ball-body"><circle r="33" fill="#ff7a1f" stroke="#12163a" stroke-width="5"/>
          <path d="M-33 0H33M0-33V33M-23-23Q0 0-23 23M23-23Q0 0 23 23" stroke="#12163a" stroke-width="4" fill="none"/></g>
      </g>
      <text class="qlp-stage-plus" x="${HOOP[0] + 70}" y="${HOOP[1] + 20}" font-size="64" font-weight="800" fill="#fff" stroke="#12163a" stroke-width="5" paint-order="stroke" opacity="0">+1</text>`;
    st.pls = [...st.node.querySelectorAll(".qlp-pl")];
    st.ballEl = st.node.querySelector(".qlp-stage-ball");
    st.ballBody = st.node.querySelector(".qlp-ball-body");
    // I giocatori partono fuori dal campo, sotto la linea di fondo.
    st.pos = st.pls.map((_, i) => [690 + i * 30, 1700]);
    st.pls.forEach((el, i) => (el.style.transform = tr(st.pos[i])));
    return st.node;
  }

  function stopStage(c) {
    const st = c.stage;
    if (st && st.wheel) clearInterval(st.wheel);
    c.stage = newStage();
  }

  const animated = (c) => c.stage.node && c.stage.node.isConnected && !reducedMotion() && c.stage.node.animate;

  // Sposta un giocatore lungo un percorso (punti del campo); senza animazioni, ci va e basta.
  function movePlayer(c, i, path, duration, delay = 0) {
    const st = c.stage;
    const el = st.pls[i];
    const to = path[path.length - 1];
    if (st.anim[i]) st.anim[i].cancel();
    const from = st.pos[i];
    st.pos[i] = to;
    if (!animated(c)) {
      el.style.transform = tr(to);
      return;
    }
    const a = el.animate([from, ...path].map((p) => ({ transform: tr(p) })), { duration, delay, easing: "ease-in-out", fill: "both" });
    st.anim[i] = a;
    a.finished
      .then(() => {
        el.style.transform = tr(to);
        a.cancel();
      })
      .catch(() => {});
  }
  const runTime = (a, b) => Math.min(1500, Math.max(450, dist(a, b) / 0.75));

  // La palla: posata, oppure in mano a un giocatore che palleggia.
  function ballTo(c, p, dribble) {
    const st = c.stage;
    if (st.ball) st.ball.forEach((a) => a.cancel());
    st.ball = null;
    st.ballAt = p;
    st.ballEl.style.opacity = p ? "1" : "0";
    if (!p) return;
    const at = [p[0] + 46, p[1] - 34];
    st.ballEl.style.transform = tr(at);
    if (dribble && animated(c)) {
      st.ball = [st.ballBody.animate([{ transform: "scale(1)" }, { transform: "scale(0.82)" }, { transform: "scale(1)" }], { duration: 560, iterations: Infinity, easing: "ease-in-out" })];
    }
  }

  function ripple(c, color) {
    if (!animated(c)) return;
    const r = c.stage.node.querySelector(".qlp-stage-ripple");
    r.setAttribute("stroke", color);
    r.animate([{ opacity: 0.95, transform: "scale(0.7)" }, { opacity: 0, transform: "scale(2.3)" }], { duration: 650, easing: "ease-out" });
  }

  // Fase 1: si accendono le luci (tre lampi) ed entrano i giocatori, uno alla volta, fino alla fila della ruota.
  function enterArrive(c) {
    const st = c.stage;
    if (animated(c)) {
      st.node.querySelector(".qlp-stage-dark").animate(
        [{ opacity: 0.7 }, { opacity: 0.25, offset: 0.2 }, { opacity: 0.6, offset: 0.3 }, { opacity: 0.15, offset: 0.5 }, { opacity: 0.45, offset: 0.6 }, { opacity: 0 }],
        { duration: 1400, easing: "ease-out" },
      );
    }
    st.pls.forEach((_, i) => movePlayer(c, i, [[750, 1420], LINE[i]], 1900, 900 + i * 350));
    ballTo(c, null);
    st.order = [0, 1, 2, 3, 4];
    st.busyUntil = Date.now() + 900 + 4 * 350 + 1900;
    setTimeout(() => st === c.stage && st.mode === "arrive" && ballTo(c, LINE[0], true), st.busyUntil - Date.now());
  }

  // In coda dietro un'altra partita: seduti a bordo campo.
  function enterBench(c) {
    const st = c.stage;
    if (st.wheel) clearInterval(st.wheel);
    st.wheel = null;
    st.pls.forEach((_, i) => movePlayer(c, i, [BENCH[i]], runTime(st.pos[i], BENCH[i])));
    ballTo(c, null);
    st.busyUntil = Date.now() + 1200;
  }

  // Fase 2: la ruota. Il primo della fila va in terzo tempo e segna, poi torna in fondo dal lato sinistro;
  // la fila avanza di un posto e la palla passa al nuovo primo.
  function enterWheel(c) {
    const st = c.stage;
    st.pls.forEach((_, j) => {
      const i = st.order.indexOf(j);
      movePlayer(c, j, [LINE[i]], runTime(st.pos[j], LINE[i]));
    });
    ballTo(c, LINE[0], true);
    st.busyUntil = Date.now() + 1500;
    if (reducedMotion()) return;
    const PERIOD = 1800;
    const lap = () => {
      if (st !== c.stage || st.mode !== "wheel" || !animated(c)) return;
      const front = st.order.shift();
      st.order.push(front);
      // Il tiratore: terzo tempo, poi il giro lungo fino in fondo alla fila.
      movePlayer(c, front, [[930, 360], [810, 250], [560, 330], [300, 700], [560, 1180], LINE[4]], PERIOD * 2);
      // Gli altri avanzano di un posto.
      st.order.slice(0, 4).forEach((j, i) => movePlayer(c, j, [LINE[i]], 650, 250));
      // La palla: in mano fino al terzo tempo, appoggio al tabellone, dentro, rimbalzo e passaggio al nuovo primo.
      if (st.ball) st.ball.forEach((a) => a.cancel());
      st.ball = null;
      const p0 = [LINE[0][0] + 46, LINE[0][1] - 34];
      const k = [
        [p0, 0, 1], [[930, 330], 0.32, 1.05], [[800, 200], 0.42, 1.35], [[750, 157], 0.52, 0.75],
        [[770, 250], 0.62, 1], [[960, 470], 0.8, 1.15], [p0, 1, 1],
      ];
      st.ballEl.animate(k.map(([p, offset]) => ({ transform: tr(p), offset })), { duration: PERIOD - 100, easing: "linear" });
      st.ballBody.animate(k.map(([, offset, s]) => ({ transform: `scale(${s})`, offset })), { duration: PERIOD - 100, easing: "linear" });
      setTimeout(() => st.mode === "wheel" && ripple(c, "#ffffff"), (PERIOD - 100) * 0.52);
    };
    if (st.wheel) clearInterval(st.wheel);
    setTimeout(lap, 600);
    st.wheel = setInterval(lap, PERIOD);
  }

  // Fase 3: la partita. Un giocatore per ogni controllo in corso, sulla sua posizione di tiro; gli altri a metà campo.
  function placeGame(c, info) {
    const st = c.stage;
    const spots = c.spots || new Map();
    const keys = [];
    for (const x of (info && info.current) || []) {
      const k = shotKey(x.t);
      if (shotInView(x.b) && spots.has(k) && !keys.includes(k)) keys.push(k);
    }
    // Chi sta tirando resta dov'è; chi ha ancora il suo controllo in corso pure.
    const busy = st.shooter != null ? st.shooter : -1;
    st.key = st.key.map((k, i) => (i === busy || keys.includes(k) ? k : null));
    for (const k of keys) {
      if (st.key.includes(k)) continue;
      // Il giocatore libero più vicino a quella posizione.
      const target = shooterSpot(spots.get(k));
      const free = [0, 1, 2, 3, 4].filter((i) => !st.key[i] && i !== busy).sort((a, b) => dist(st.pos[a], target) - dist(st.pos[b], target));
      if (free.length) st.key[free[0]] = k;
    }
    let r = 0;
    st.pls.forEach((_, i) => {
      if (i === busy) return;
      const target = st.key[i] ? shooterSpot(spots.get(st.key[i])) : REST[r++ % REST.length];
      if (dist(st.pos[i], target) > 4) movePlayer(c, i, [target], runTime(st.pos[i], target));
    });
    // La palla al primo tiratore (palleggia in attesa che il suo controllo finisca).
    if (busy < 0) {
      const first = st.key.findIndex(Boolean);
      const at = first >= 0 ? shooterSpot(spots.get(st.key[first])) : REST[0];
      if (!st.ballAt || dist(st.ballAt, at) > 4) ballTo(c, at, true);
    }
  }

  // Fase 4: fine partita, tutti a metà campo in cerchio.
  function enterEnd(c) {
    const st = c.stage;
    st.key = [];
    st.pls.forEach((_, i) => movePlayer(c, i, [HUDDLE[i]], runTime(st.pos[i], HUDDLE[i])));
    ballTo(c, [720, 1370], false);
  }

  // A ogni fotogramma (al massimo 3 volte al secondo): la fase del campo segue quella dell'esecuzione.
  function syncStage(c, info) {
    const st = c.stage;
    if (!st.node || !st.node.isConnected) return;
    const now = Date.now();
    if (now - st.checkedAt < 300) return;
    st.checkedAt = now;
    if (now < st.busyUntil) return;
    const want = livePhase(c, info);
    if (want !== st.mode) {
      const from = st.mode;
      st.mode = want;
      if (want !== "wheel" && st.wheel) {
        clearInterval(st.wheel);
        st.wheel = null;
      }
      if (!from && want !== "arrive") {
        // Pagina aperta a partita iniziata: i giocatori sono già in campo, si accendono solo le luci.
        enterArrive(c);
        st.mode = "arrive";
        return;
      }
      if (want === "arrive") enterArrive(c);
      else if (want === "bench") enterBench(c);
      else if (want === "wheel") enterWheel(c);
      else if (want === "end") enterEnd(c);
      return;
    }
    if (want === "game" && !c.shots.playing) placeGame(c, info);
  }

  // Controlli finiti dall'ultimo aggiornamento: diventano tiri in coda.
  // Finché il tiro non arriva al ferro, il segnaposto resta "in corso" (hold), così il risultato si scopre con il tiro.
  function collectShots(area, st) {
    const c = courts[area];
    const sh = c.shots;
    if (!st || !st.run || !isFollowedRun(c, st.run)) return;
    const known = new Map(((state.summary && state.summary.tests) || []).map((t) => [t.key, t]));
    const fresh = [];
    for (const [b, p] of Object.entries(st.progress || {})) {
      for (const [key, result] of Object.entries((p && p.tests) || {})) {
        if (result !== "passed" && result !== "failed") continue; // i "non verificabili" non sono tiri
        const t = known.get(key);
        if (t && (t.area || "functional") !== area) continue; // controlli di un altro campetto
        const id = b + "|" + key;
        sh.results[id] = { b, result }; // per il punteggio, filtrato poi sulla vista aperta
        if (sh.seen[id]) continue;
        sh.seen[id] = true;
        // Pagina aperta a partita iniziata: i tiri già fatti contano nel punteggio, ma non si rigiocano.
        if (sh.primed) fresh.push({ b, key, result, title: t ? titleOf(t) : key, where: SHOT_NAMES[b] || b });
      }
    }
    sh.primed = true;
    countShots(c);
    for (const s of fresh) if (!reducedMotion()) sh.hold[s.key] = (sh.hold[s.key] || 0) + 1;
    sh.queue = sh.queue.concat(fresh);
    // Gli aggiornamenti arrivano ogni 5 secondi, anche con più tiri insieme: ne teniamo in coda al massimo 4,
    // così l'animazione resta al passo con la partita. I tiri saltati si scoprono subito.
    while (sh.queue.length > 4) release(c, sh.queue.shift());
    playNextShot(c);
  }

  function release(c, shot) {
    const h = c.shots.hold;
    if (h[shot.key] > 1) h[shot.key]--;
    else delete h[shot.key];
  }

  function countShots(c) {
    const sh = c.shots;
    sh.made = 0;
    sh.missed = 0;
    for (const r of Object.values(sh.results)) {
      if (!shotInView(r.b)) continue;
      if (r.result === "passed") sh.made++;
      else sh.missed++;
    }
  }

  // Il pannello racconta solo la parte di partita che si sta guardando: la sezione aperta
  // (es. Computer: Chrome, Edge, Firefox, Safari) e, se scelta, la scheda di un solo browser.
  function shotInView(b) {
    const f = FAMILY_OF[b];
    return Boolean(f) && (state.view === "all" || state.view === f);
  }

  // Un tiro: il giocatore va sulla posizione del controllo (se non c'è già), tira, e la palla
  // entra pulita (canestro, +1 al sito) oppure prende il ferro ed esce. Poi il segnaposto mostra l'esito.
  function playNextShot(c) {
    const sh = c.shots;
    const st = c.stage;
    // I tiri degli altri browser o dispositivi (es. gli smartphone mentre si guarda Computer) non si giocano.
    while (sh.queue.length && !shotInView(sh.queue[0].b)) release(c, sh.queue.shift());
    if (sh.playing || !sh.queue.length) return;
    const shot = sh.queue.shift();
    const spot = c.spots && c.spots.get(shot.key);
    sh.playing = true;
    sh.last = shot;
    sh.lastAt = Date.now();
    const done = () => {
      sh.playing = false;
      st.shooter = null;
      release(c, shot);
      if (c === C()) {
        announce(T.live.announceShot(shot.result === "passed", shot.title, shot.where));
        render();
      }
      setTimeout(() => playNextShot(c), 250);
    };
    if (!spot || !animated(c) || st.mode !== "game") {
      setTimeout(done, 300);
      return;
    }
    const from = shooterSpot(spot);
    // Chi tira: il giocatore di quella posizione, altrimenti il più vicino.
    let i = st.key.indexOf(shot.key);
    if (i < 0) i = [0, 1, 2, 3, 4].sort((a, b) => dist(st.pos[a], from) - dist(st.pos[b], from))[0];
    st.key[i] = shot.key;
    st.shooter = i;
    const walk = dist(st.pos[i], from) > 4 ? runTime(st.pos[i], from) : 0;
    if (walk) movePlayer(c, i, [from], walk);
    ballTo(c, null); // la palla riappare nelle sue mani al momento del tiro
    render(); // il pannello mostra subito il tiro
    setTimeout(() => {
      if (!st.node.isConnected) return done();
      const made = shot.result === "passed";
      const p0 = [from[0] + 46, from[1] - 34];
      const steps = 12;
      const end = made ? HOOP : [HOOP[0] + 28, HOOP[1] + 22];
      const arc = Array.from({ length: steps + 1 }, (_, s) => {
        const k = s / steps;
        return { p: [p0[0] + (end[0] - p0[0]) * k, p0[1] + (end[1] - p0[1]) * k], k, h: 1 + 0.75 * Math.sin(Math.PI * k) };
      });
      const FLY = 950;
      const tail = made
        ? [{ p: HOOP, k: 1.12, h: 0.6, o: 0 }]
        : [{ p: [HOOP[0] + 150, HOOP[1] + 170], k: 1.3, h: 1.2 }, { p: [HOOP[0] + 300, HOOP[1] + 420], k: 1.55, h: 1, o: 0 }];
      const all = [...arc, ...tail];
      const last = all[all.length - 1].k;
      const total = FLY * last;
      st.ballEl.style.opacity = "1";
      st.ballEl.style.transform = tr(p0);
      const a = st.ballEl.animate(all.map((f) => ({ transform: tr(f.p), opacity: f.o ?? 1, offset: f.k / last })), { duration: total, easing: "linear" });
      st.ballBody.animate(all.map((f) => ({ transform: `scale(${f.h})`, offset: f.k / last })), { duration: total, easing: "linear" });
      setTimeout(() => {
        ripple(c, made ? "#ffffff" : "#ff5a5f");
        if (made && animated(c))
          st.node.querySelector(".qlp-stage-plus").animate(
            [{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "translateY(-20px)", offset: 0.25 }, { opacity: 0, transform: "translateY(-70px)" }],
            { duration: 1000, easing: "ease-out" },
          );
      }, FLY);
      a.finished
        .catch(() => {})
        .then(() => {
          st.ballEl.style.opacity = "0";
          st.ballAt = null;
          setTimeout(done, 350);
        });
    }, walk + 150);
  }

  // Una regione nascosta annuncia ai lettori di schermo il controllo in corso e i tiri, una volta sola.
  let announcer = null;
  let announced = "";
  function announce(text) {
    if (!announcer || !text || text === announced) return;
    announced = text;
    announcer.textContent = text;
  }
  function announcePhase(c, info) {
    if (c.phase === "idle") return;
    const phase = livePhase(c, info);
    const f = phase === "game" ? featuredCheck(c, info) : null;
    if (f && !f.shooting) announce(T.live.announceNow(titleOf(f.t)));
    else if (phase !== "game") announce(T.live.steps[STEP_OF[phase]]);
  }

  // Animazione continua: a ogni passo la barra si avvicina al valore vero, senza mai tornare indietro.
  // Anima la barra del campetto aperto; quella dell'altro riparte dal valore vero quando lo si riapre.
  function tick() {
    const c = C();
    const live = c.live;
    if (c.phase === "idle") return;
    const info = liveInfo();
    syncStage(c, info);
    live.target = Math.max(live.target, liveTarget(info));
    const now = Date.now();
    const dt = now - live.lastFrame; // millisecondi dall'ultimo aggiornamento
    if (dt > 1000) {
      // La pagina non veniva aggiornata (scheda nascosta, telefono bloccato, animazioni sospese):
      // nessuno ha visto la barra, quindi si porta subito al valore vero.
      live.shown = live.target;
    } else {
      // Velocità basata sul tempo (uguale a 60 o a 4 aggiornamenti al secondo):
      // al massimo 9 punti al secondo, così anche un salto del valore vero diventa uno scorrimento.
      const gap = live.target - live.shown;
      const step = Math.max(0.0018 * dt, Math.min(0.009 * dt, gap * 0.002 * dt));
      live.shown = Math.min(live.target, live.shown + step);
    }
    live.lastFrame = now;
    const fill = root.querySelector(".qlp-live-fill");
    const pct = root.querySelector(".qlp-live-pct");
    const bar = root.querySelector(".qlp-live-track");
    if (fill) fill.style.width = live.shown.toFixed(2) + "%";
    if (pct) pct.textContent = Math.round(live.shown) + "%";
    if (bar) bar.setAttribute("aria-valuenow", String(Math.round(live.shown)));
  }

  function animate() {
    tick();
    requestAnimationFrame(animate);
  }
  requestAnimationFrame(animate);
  // Riserva: se il browser sospende requestAnimationFrame, un timer aggiorna comunque la barra.
  setInterval(() => {
    if (Date.now() - C().live.lastFrame > 500) tick();
  }, 250);

  // Stato in diretta di un controllo su un browser (e le sue varianti):
  // running se una variante è in corso, pending se una deve ancora partire, altrimenti l'esito. Null se fuori dall'esecuzione.
  function liveStateOf(info, t, f) {
    if (!info || !t.key) return null;
    const vs = (FAMILIES[f] || [f]).filter((v) => info.browsers.includes(v));
    if (!vs.length) return null;
    const states = vs.map((v) => (info.progress[v] && info.progress[v].tests[t.key]) || "pending");
    if (states.includes("running")) return "running";
    if (states.includes("pending")) return "pending";
    return combine(states);
  }

  /* ---------- Render ---------- */

  // Vista dei dati per la scheda selezionata: tutti i browser oppure uno solo.
  function viewData(s) {
    const v = state.view;
    if (v === "all") {
      return {
        tests: s.tests,
        passed: s.passed,
        skipped: s.skipped || 0,
        total: s.total,
        successRate: s.successRate,
        // Sicurezza: i controlli girano su Chrome insieme a quelli funzionali, quindi la durata
        // della macchina non dice nulla. Mostriamo la somma dei soli controlli di sicurezza.
        durationMs: isCourtSection()
          ? s.tests.reduce((sum, t) => sum + ((t.durations && t.durations.chromium) || 0), 0)
          : totalDuration(s),
        totalMs: isCourtSection() ? null : s.totalMs || null,
        startedAt: s.startedAt,
        trigger: s.trigger,
        status: s.status,
      };
    }
    const tests = s.tests.filter((t) => t.browsers && v in t.browsers);
    const passed = tests.filter((t) => t.browsers[v] === "passed").length;
    const skipped = tests.filter((t) => t.browsers[v] === "skipped").length;
    const verified = tests.length - skipped;
    const run = (s.runs && s.runs[v]) || {};
    return {
      tests,
      passed,
      skipped,
      total: tests.length,
      successRate: verified ? Math.round((passed / verified) * 1000) / 10 : 0,
      durationMs: run.durationMs ?? 0,
      totalMs: run.totalMs || null,
      startedAt: run.startedAt ?? s.startedAt,
      trigger: run.trigger ?? s.trigger,
      status: !verified ? "unverified" : passed === verified ? "passed" : "failed",
    };
  }

  /* ---------- La partita: carta di tiro, tabellone, tiri sbagliati e tabellino ---------- */
  // Ogni controllo è un tiro sul mezzo campo: i Blocker fuori dall'arco (da tre), i Major dentro (da due).
  // Il pallone è un canestro (superato), la ✕ un ferro (verifica non superata), le parentesi </> una palla persa
  // (errore nel test: il codice si è fermato prima di verificare), il ? tratteggiato un tiro non verificabile.

  const ICON = {
    ball: '<svg viewBox="0 0 40 40" aria-hidden="true" focusable="false"><circle cx="20" cy="20" r="18.5" fill="#ff7a1f" stroke="#12163a" stroke-width="2.5"/><path d="M20 1.5v37M1.5 20h37M7 7c8 7 8 19 0 26M33 7c-8 7-8 19 0 26" fill="none" stroke="#12163a" stroke-width="2"/></svg>',
    miss: '<svg viewBox="0 0 40 40" aria-hidden="true" focusable="false"><rect x="2" y="2" width="36" height="36" rx="5" fill="#fff" stroke="#b3151b" stroke-width="3"/><path d="M11 11l18 18M29 11L11 29" stroke="#b3151b" stroke-width="6" stroke-linecap="round"/></svg>',
    void: '<svg viewBox="0 0 40 40" aria-hidden="true" focusable="false"><circle cx="20" cy="20" r="17.5" fill="#fff" stroke="#12163a" stroke-width="2.5" stroke-dasharray="6 5"/><path d="M15 15.5a5 5 0 118 4c-2 1.4-3 2.2-3 4.5M20 28.5v.1" stroke="#12163a" stroke-width="3" fill="none" stroke-linecap="round"/></svg>',
    // Palla persa: il test si è fermato prima del tiro. Le parentesi del codice dicono che il problema è nel test.
    lost: '<svg viewBox="0 0 40 40" aria-hidden="true" focusable="false"><rect x="2" y="2" width="36" height="36" rx="5" fill="#12163a" stroke="#12163a" stroke-width="3"/><path d="M15 12l-7 8 7 8M25 12l7 8-7 8M22.5 10l-5 20" fill="none" stroke="#ffb27a" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    wait: '<svg viewBox="0 0 40 40" aria-hidden="true" focusable="false"><circle cx="20" cy="20" r="17" fill="rgba(255,255,255,0.55)" stroke="#12163a" stroke-width="2.5" stroke-dasharray="3 5"/></svg>',
  };
  const shotIcon = (st) =>
    st === "passed" ? ICON.ball : st === "failed" ? ICON.miss : st === "broken" ? ICON.lost : st === "pending" || st === "running" ? ICON.wait : ICON.void;

  // Mezzo campo, 1500 × 1600 unità: canestro in (750, 157), arco da tre di raggio 675.
  const COURT_SVG =
    '<svg class="qlp-court-lines" viewBox="0 0 1500 1600" preserveAspectRatio="none" aria-hidden="true" focusable="false" fill="none" stroke="#fff" stroke-width="10">' +
    '<rect class="qlp-paint" x="505" y="5" width="490" height="575"/><path d="M570 580a180 180 0 00360 0"/>' +
    '<path d="M90 0v298A675 675 0 001410 298V0"/><path d="M625 157a125 125 0 00250 0"/><path d="M0 1400h1500M570 1400a180 180 0 01360 0M570 1400a180 180 0 00360 0"/>' +
    '<path d="M660 118h180" stroke-width="16"/><circle cx="750" cy="157" r="32" stroke="#ff7a1f" stroke-width="14"/><rect x="5" y="5" width="1490" height="1590"/></svg>';

  // Posizioni dei tiri: archi concentrici attorno al canestro, i Blocker fuori dall'arco da tre, i Major dentro.
  // Ogni arco ha una capienza; se i controlli sono di più, si dividono tra gli archi in proporzione.
  const RINGS = {
    blocker: [{ rx: 680, ry: 880, a0: 26, a1: 154, cap: 9 }, { rx: 690, ry: 1130, a0: 42, a1: 138, cap: 7 }],
    major: [{ rx: 310, ry: 310, a0: 22, a1: 158, cap: 5 }, { rx: 520, ry: 520, a0: 12, a1: 168, cap: 7 }, { rx: 410, ry: 410, a0: 30, a1: 150, cap: 6 }],
  };
  function shotSpots(n, rings) {
    // Si usano solo gli archi che servono (il più piccolo numero che contiene tutti i tiri),
    // e i tiri si dividono tra loro in proporzione alla capienza.
    let m = 1;
    while (m < rings.length && rings.slice(0, m).reduce((a, r) => a + r.cap, 0) < n) m++;
    const used = rings.slice(0, m);
    const capTotal = used.reduce((a, r) => a + r.cap, 0);
    let left = n;
    const counts = used.map((r, i) => {
      const k = i === m - 1 ? left : Math.min(left, Math.round((n * r.cap) / capTotal));
      left -= k;
      return k;
    });
    return used.flatMap((r, i) =>
      Array.from({ length: counts[i] }, (_, j) => {
        const k = counts[i] === 1 ? 0.5 : j / (counts[i] - 1);
        const a = ((r.a0 + (r.a1 - r.a0) * k) * Math.PI) / 180;
        return [750 + r.rx * Math.cos(a), 157 + r.ry * Math.sin(a)];
      }),
    );
  }

  // Esito di un controllo nella vista aperta (tutti i browser o uno solo), con lo stato in diretta se c'è una partita.
  function shotState(t, info) {
    let st = state.view === "all" ? t.status : t.browsers[state.view];
    if (info && C().shots.hold[shotKey(t)]) return "running"; // il tiro è ancora in volo
    if (!info && C().phase !== "idle") return "pending"; // partita appena chiesta: campo pulito
    if (info) {
      const shown = state.view === "all" ? info.families : [state.view];
      const states = shown.map((f) => liveStateOf(info, t, f)).filter(Boolean);
      if (states.includes("running")) return "running";
      if (states.includes("pending")) return "pending";
      if (states.length) st = states.includes("failed") ? "failed" : states.includes("skipped") ? "skipped" : "passed";
    }
    return st || "skipped";
  }
  const isMiss = (st) => st === "failed" || st === "broken";
  const shotKey = (t) => t.key || t.title;

  // Il tiro scelto (per campetto): quello toccato, altrimenti il primo errore, altrimenti il primo tiro.
  function selectedShot(tests, info) {
    const chosen = state.shot[currentArea()];
    return (
      tests.find((t) => shotKey(t) === chosen) ||
      tests.find((t) => priorityOf(t) === "blocker" && isMiss(shotState(t, info))) ||
      tests.find((t) => isMiss(shotState(t, info))) ||
      tests[0]
    );
  }

  function renderCourt(tests, info) {
    const by = { blocker: tests.filter((t) => priorityOf(t) === "blocker"), major: tests.filter((t) => priorityOf(t) === "major") };
    const sel = selectedShot(tests, info);
    C().spots = new Map();
    const marks = ["blocker", "major"].flatMap((p) => {
      const spots = shotSpots(by[p].length, RINGS[p]);
      return by[p].map((t, i) => {
        const st = shotState(t, info);
        const [x, y] = spots[i];
        C().spots.set(shotKey(t), [x, y]);
        const name = `${titleOf(t)}. ${T.court.zone[p]}: ${T.court.state[st] || st}`;
        return `<button type="button" class="qlp-mk qlp-mk-${esc(st)}" data-shot="${esc(shotKey(t))}" aria-pressed="${t === sel}"
          style="left:${((x / 1500) * 100).toFixed(2)}%;top:${((y / 1600) * 100).toFixed(2)}%" aria-label="${esc(name)}" title="${esc(name)}">${shotIcon(st)}</button>`;
      });
    });
    return `<div class="qlp-court" data-court="${currentArea()}" role="group" aria-label="${esc(T.court.label)}">${COURT_SVG}${marks.join("")}</div>
      <ul class="qlp-court-key">
        <li><span class="qlp-key-icon">${ICON.ball}</span>${esc(T.court.made)}</li>
        <li><span class="qlp-key-icon">${ICON.miss}</span>${esc(T.court.missed)}</li>
        ${tests.some((t) => Object.values(t.browsers || {}).includes("broken")) ? `<li><span class="qlp-key-icon">${ICON.lost}</span>${esc(T.court.lost)}</li>` : ""}
        <li><span class="qlp-key-icon">${ICON.void}</span>${esc(T.court.void)}</li>
        <li><button type="button" class="qlp-legend-link" aria-haspopup="dialog">${esc(T.legendMore)}</button></li>
      </ul>`;
  }

  // Il tiro scelto, in parole: titolo, zona (da tre o da due), esito e, se serve, su quale dispositivo non è passato.
  function renderShotInfo(tests, info) {
    const t = selectedShot(tests, info);
    if (!t) return "";
    const st = shotState(t, info);
    const p = priorityOf(t);
    // Dove non è passato: il browser, oppure il dispositivo quando il browser ne ha più d'uno (es. iPhone e iPad).
    const families = state.view === "all" ? Object.keys(t.failedVariants || {}) : [state.view];
    const failed = families.flatMap((f) => {
      const vs = (t.failedVariants && t.failedVariants[f]) || [];
      return !vs.length ? [] : FAMILIES[f].length > 1 ? vs.map((v) => T.variantNames[v]) : [BROWSER_NAMES[f]];
    });
    const where = failed.length && isMiss(st) && !isCourtSection() ? ` · ${T.failedOn(failed.join(", "))}` : "";
    return `<div class="qlp-shot-info" aria-live="polite">
      <p class="qlp-shot-title">${esc(titleOf(t))}${explainOf(t) ? ` <button type="button" class="qlp-info" data-key="${esc(t.key)}" aria-haspopup="dialog" aria-label="${esc(T.explainButton(titleOf(t)))}" title="${esc(T.explainButton(titleOf(t)))}">i</button>` : ""}</p>
      <p class="qlp-shot-zone">${esc(T.court.zone[p])}: ${esc(T.court.state[st] || st)}${esc(where)}</p>
    </div>`;
  }

  // Punteggio semplice: 1 punto per controllo. Canestro: un punto al Sito. Errore: un punto ai Bug.
  // Non verificabile: fallo, non conta. Così il tabellone dice gli stessi numeri del resto della pagina.
  function score(cells) {
    const r = { site: 0, bug: 0, fouls: 0 };
    for (const [, st] of cells) {
      if (st === "passed") r.site++;
      else if (isMiss(st)) r.bug++;
      else if (st === "skipped") r.fouls++;
    }
    return r;
  }
  const cellsOf = (tests, f) => tests.filter((t) => t.browsers && f in t.browsers).map((t) => [priorityOf(t), t.browsers[f]]);
  const clock = (ms) => {
    const sec = Math.round((ms || 0) / 1000);
    return `${String(Math.floor(sec / 60)).padStart(2, "0")}:${String(sec % 60).padStart(2, "0")}`;
  };

  // Tabellone: canestri del sito contro errori (bug) nella vista aperta. Sotto, gli stessi numeri come statistiche.
  function renderScoreboard(d, pillClass, pillText, s) {
    const verified = d.total - (d.skipped || 0);
    const none = d.status === "unverified";
    const name = state.view === "all" ? (isCourtSection() ? "Chrome" : isMobileSection() ? T.allDevices : T.allBrowsers) : BROWSER_NAMES[state.view];
    const line = none ? T.court.postponed(name) : T.court.line(name, d.passed, verified);
    // Un quarto per browser o dispositivo; nella scheda di uno solo, si accende il suo.
    const fams = (s.browsers || []).filter((f) => s.tests.some((t) => t.browsers && f in t.browsers));
    const shown = state.view === "all" ? fams : [state.view];
    const per = fams.map((f) => [f, score(cellsOf(s.tests, f))]);
    const tot = score(shown.flatMap((f) => cellsOf(s.tests, f)));
    const L = T.court.led;
    const num = (n) => (none ? "–" : n);
    const current = state.view === "all" ? null : fams.indexOf(state.view) + 1;
    const periods =
      fams.length > 1
        ? `<table class="qlp-periods">
            <caption class="qlp-sr">${esc(L.periodsTitle)}</caption>
            <thead><tr><td></td>${per.map(([f], i) => `<th scope="col"${state.view === f ? ' class="qlp-q-on"' : ""} title="${esc(BROWSER_NAMES[f])}">${i + 1}<span>${esc(BROWSER_NAMES[f])}</span></th>`).join("")}<th scope="col">${esc(L.total)}</th></tr></thead>
            <tbody>
              <tr><th scope="row">${esc(T.court.site)}</th>${per.map(([f, r]) => `<td${state.view === f ? ' class="qlp-q-on"' : ""}>${r.site}</td>`).join("")}<td>${score(fams.flatMap((f) => cellsOf(s.tests, f))).site}</td></tr>
              <tr><th scope="row">${esc(T.court.bug)}</th>${per.map(([f, r]) => `<td${state.view === f ? ' class="qlp-q-on"' : ""}>${r.bug}</td>`).join("")}<td>${score(fams.flatMap((f) => cellsOf(s.tests, f))).bug}</td></tr>
            </tbody>
          </table>`
        : "";
    return `<section class="qlp-score" aria-label="${esc(T.statusLabel)}">
      <div class="qlp-led" role="group" aria-label="${esc(L.label(num(tot.site), num(tot.bug)))}">
        <div class="qlp-led-team qlp-led-site">
          <span class="qlp-led-name">${esc(T.court.site)}</span>
          <span class="qlp-led-pts" aria-hidden="true">${num(tot.site)}</span>
          <span class="qlp-led-small" title="${esc(L.foulsHint)}">${esc(L.fouls)} <b>${tot.fouls}</b></span>
        </div>
        <div class="qlp-led-mid">
          <span class="qlp-led-small">${esc(L.clock)}</span>
          <span class="qlp-led-clock">${clock(d.durationMs)}</span>
          <span class="qlp-led-small">${esc(current ? L.periodOne : L.period)} <b>${current || fams.length || 1}</b></span>
        </div>
        <div class="qlp-led-team qlp-led-bug">
          <span class="qlp-led-name">${esc(T.court.bug)}</span>
          <span class="qlp-led-pts" aria-hidden="true">${num(tot.bug)}</span>
        </div>
      </div>
      ${periods}
      <p class="qlp-led-rules">${esc(L.rules)}${tot.fouls ? " " + esc(L.foulsHint) : ""}</p>
      <p class="qlp-scoreline">${esc(line)}</p>
      <div class="qlp-head"><span class="qlp-pill ${pillClass}"><span class="qlp-dot"></span>${esc(pillText)}</span></div>
      <div class="qlp-stats">
        <div class="qlp-stat"><span class="qlp-num">${d.passed}/${verified}</span><span class="qlp-label">${esc(T.checksPassed)}</span>${
          d.skipped ? `<span class="qlp-sub qlp-sub-skipped">${esc(T.notVerifiedCount(d.skipped))}</span>` : ""
        }</div>
        <div class="qlp-stat"><span class="qlp-num">${none ? "—" : d.successRate.toLocaleString(LANG) + "%"}</span><span class="qlp-label">${esc(T.successRate)}</span></div>
        ${renderDurationStat(d)}
      </div>
      <p class="qlp-meta qlp-last">${esc(T.lastRun(timeAgo(d.startedAt), T.triggers[d.trigger] || d.trigger))}</p>
    </section>`;
  }

  // Tiri sbagliati della vista aperta: prima quelli da tre. Toccandoli si vedono sul campo.
  function renderMissed(tests, info) {
    const missed = tests
      .filter((t) => isMiss(shotState(t, info)))
      .sort((a, b) => (priorityOf(a) === "blocker" ? 0 : 1) - (priorityOf(b) === "blocker" ? 0 : 1));
    return `<section class="qlp-missed" aria-labelledby="qlp-missed-title">
      <h3 id="qlp-missed-title" class="qlp-missed-title">${esc(T.court.missedTitle)}</h3>
      ${
        missed.length
          ? `<p class="qlp-missed-hint">${esc(T.court.missedHint)}</p><ul>${missed
              .map(
                (t) => `<li><button type="button" class="qlp-missed-item" data-shot="${esc(shotKey(t))}">
                  <span class="qlp-pts qlp-pts-${priorityOf(t)}" aria-hidden="true">${priorityOf(t) === "blocker" ? 3 : 2}</span>
                  <span class="qlp-missed-name">${esc(titleOf(t))}</span>
                  <span class="qlp-missed-prio">${PRIORITY_NAMES[priorityOf(t)]}</span></button></li>`,
              )
              .join("")}</ul>`
          : `<p class="qlp-missed-none">${esc(T.court.noMisses)}</p>`
      }
    </section>`;
  }

  // Tabellino: una riga per browser o dispositivo, con il punteggio, i tiri da tre e da due a segno e la durata.
  function renderBoxScore(s) {
    const rows = Object.keys(BROWSER_NAMES)
      .filter((f) => s.tests.some((t) => t.browsers && f in t.browsers))
      .map((f) => {
        const cells = s.tests.filter((t) => t.browsers && f in t.browsers).map((t) => [priorityOf(t), t.browsers[f]]);
        const verified = cells.filter(([, st]) => st !== "skipped");
        const made = verified.filter(([, st]) => st === "passed").length;
        const pts = score(cells);
        const of = (p) => {
          const v = verified.filter(([q]) => q === p);
          return v.length ? T.box.of(v.filter(([, st]) => st === "passed").length, v.length) : "–";
        };
        const run = s.runs && s.runs[f];
        const ms = isCourtSection() ? s.tests.reduce((sum, t) => sum + ((t.durations && t.durations[f]) || 0), 0) : run && run.durationMs;
        const result = !verified.length
          ? `<span class="qlp-box-postponed">${esc(T.box.postponed)}</span>`
          : `<span class="${made === verified.length ? "" : "qlp-box-ko"}">${esc(T.box.score(pts.site, pts.bug))}</span>`;
        const name = isCourtSection()
          ? esc(BROWSER_NAMES[f])
          : `<button type="button" class="qlp-box-open" data-view="${esc(f)}" aria-label="${esc(T.box.open(BROWSER_NAMES[f]))}">${esc(BROWSER_NAMES[f])}</button>`;
        return `<tr${state.view === f ? ' class="qlp-box-current"' : ""}><th scope="row">${name}</th><td>${result}</td><td>${of("blocker")}</td><td>${of("major")}</td><td>${ms ? minutes(ms) : "–"}</td></tr>`;
      });
    if (!rows.length) return "";
    const max = Math.max(0, ...Object.values(s.runs || {}).map((r) => r.durationMs || 0));
    const note = isCourtSection()
      ? ""
      : `<p class="qlp-box-note">${esc(isMobileSection() ? T.chartNoteMobile : T.chartNote)}${s.totalMs && s.totalMs > max ? " " + esc(T.overhead(minutes(s.totalMs - max))) : ""}</p>`;
    return `<section class="qlp-box" aria-labelledby="qlp-box-title">
      <div class="qlp-box-text">
        <h3 id="qlp-box-title" class="qlp-box-title">${esc(T.box.title)}</h3>
        <p>${esc(T.box.intro)}</p>
        <button type="button" class="qlp-how-link" aria-haspopup="dialog">${esc(T.howTitle)}</button>
      </div>
      <div class="qlp-box-table" role="region" tabindex="0" aria-label="${esc(T.box.title)}">
        <table><thead><tr>${T.box.cols.map((c) => `<th scope="col">${esc(c)}</th>`).join("")}</tr></thead><tbody>${rows.join("")}</tbody></table>
        ${note}
      </div>
    </section>`;
  }

  // Primo livello: Funzionalità oppure Sicurezza.
  // Testata della pagina: testi fissi e schede dei campetti, che non dipendono dai risultati.
  function renderHero() {
    return `
      <div class="qlp-hero">
        <div class="qlp-hero-text">
          <p class="qlp-eyebrow">${esc(T.heroEyebrow)}</p>
          <h2 class="qlp-hero-title">${esc(T.heroTitle)}</h2>
          ${T.heroStory.map((p) => `<p class="qlp-story">${esc(p)}</p>`).join("")}
        </div>
        ${renderAreas()}
      </div>`;
  }

  function renderAreas() {
    return `<nav class="qlp-areas" aria-label="${esc(T.areasLabel)}">${AREAS.map(
      (area) =>
        `<button type="button" class="qlp-area" data-area="${area}" aria-pressed="${currentArea() === area}">${esc(T.areas[area])}</button>`,
    ).join("")}</nav>`;
  }


  // Indirizzo della scheda Sicurezza, da condividere. Due forme:
  //   ?campo=sicurezza  (consigliata nei link: sopravvive a redirect, CAPTCHA e browser delle app,
  //                      che a volte perdono la parte dopo il #)
  //   #sicurezza        (quella che la pagina scrive nella barra quando si cambia scheda)
  // In inglese: ?court=security e #security; le due lingue accettano entrambe.
  const SECURITY_HASH = LANG === "en" ? "#security" : "#sicurezza";
  const SECURITY_PARAMS = ["campo", "court"];
  const isSecurityValue = (v) => /^(sicurezza|security|difesa|defense)$/i.test(v || "");
  const isSecurityHash = () =>
    isSecurityValue(location.hash.slice(1)) ||
    SECURITY_PARAMS.some((p) => isSecurityValue(new URLSearchParams(location.search).get(p)));
  // Anche SEO, Marketing e Accessibilità hanno il loro indirizzo: #seo / #marketing / #accessibilita
  // (#accessibility in inglese) oppure ?campo=seo, ?court=marketing, ?campo=accessibilita.
  const COURT_HASH = { security: SECURITY_HASH, seo: "#seo", marketing: "#marketing", accessibility: LANG === "en" ? "#accessibility" : "#accessibilita" };
  function courtFromLocation() {
    if (isSecurityHash()) return "security";
    const values = [location.hash.slice(1), ...SECURITY_PARAMS.map((p) => new URLSearchParams(location.search).get(p))]
      .map((v) => (v || "").toLowerCase());
    if (values.some((v) => v === "accessibilita" || v === "accessibility")) return "accessibility";
    return ["seo", "marketing"].find((c) => values.includes(c)) || null;
  }
  // L'indirizzo senza il parametro della scheda (gli altri, es. utm_*, restano per le statistiche).
  function searchWithoutCourt() {
    const params = new URLSearchParams(location.search);
    SECURITY_PARAMS.forEach((p) => params.delete(p));
    const s = params.toString();
    return s ? "?" + s : "";
  }

  function openArea(area) {
    if (area === currentArea()) return;
    if (COURT_SECTIONS.includes(area)) {
      if (!isCourtSection()) state.lastFunctionalSection = state.section;
      setSection(area);
    } else {
      setSection(state.lastFunctionalSection);
    }
    state.view = "all";
    // L'indirizzo segue la scheda, senza aggiungere voci alla cronologia del browser.
    // Tornando a Funzionalità togliamo anche ?campo=sicurezza, altrimenti ricaricando si riaprirebbe la Sicurezza.
    history.replaceState(null, "", location.pathname + searchWithoutCourt() + (COURT_HASH[area] || ""));
    track("playground_tab", { area, section: state.section });
    render();
  }

  // Secondo livello (solo in Funzionalità): computer oppure smartphone e tablet.
  function renderSections() {
    if (isCourtSection()) return "";
    return `<div class="qlp-sections" role="group" aria-label="${esc(T.sectionsLabel)}">${["desktop", "mobile"]
      .map(
        (key) =>
          `<button type="button" class="qlp-section" data-section="${key}" aria-pressed="${state.section === key}">${svg(ICONS[key], 18)}${esc(T.sections[key])}</button>`,
      )
      .join("")}</div>`;
  }

  function renderTabs(s) {
    if (isCourtSection()) return ""; // un solo browser: niente schede
    const known = Object.keys(BROWSER_NAMES);
    const tabs = [["all", isMobileSection() ? T.allDevices : T.allBrowsers], ...known.map((b) => [b, BROWSER_NAMES[b]])];
    return `<div class="qlp-tabs" role="tablist" aria-label="${esc(isMobileSection() ? T.tabsLabelMobile : T.tabsLabel)}">${tabs
      .map(([key, name]) => {
        const selected = state.view === key;
        // Pallino colorato con l'esito di quel browser (nessuno se non ha ancora risultati).
        let dot = "";
        if (key !== "all" && s.tests.some((t) => t.browsers && key in t.browsers)) {
          const ok = s.tests.every((t) => !t.browsers || !(key in t.browsers) || isOk(t.browsers[key]));
          dot = ok ? "" : `<span class="qlp-tab-ko" aria-hidden="true">✕</span><span class="qlp-sr"> (${esc(T.notPassed)})</span>`;
        }
        const hint = key === "all" ? "" : ` title="${esc(T.engines[key])}"`;
        return `<button type="button" role="tab" class="qlp-tab" data-view="${esc(key)}" aria-selected="${selected}"${hint}>${esc(name)}${dot}</button>`;
      })
      .join("")}</div>`;
  }

  // Tempo: la durata totale su GitHub (quella che aspetta chi avvia i controlli) e, sotto,
  // il tempo dei soli test. I riepiloghi più vecchi non hanno la durata totale: solo i test.
  function renderDurationStat(d) {
    const parallel = state.view === "all" ? (isMobileSection() ? T.parallelDevices : T.parallelBrowsers) : "";
    if (!d.totalMs) {
      const label = isCourtSection()
        ? { security: T.durationSecurity, seo: T.durationSeo, marketing: T.durationMarketing, accessibility: T.durationAccessibility }[state.section]
        : state.view === "all" ? (isMobileSection() ? T.durationAllMobile : T.durationAll) : T.duration;
      return `<div class="qlp-stat"><span class="qlp-num">${minutes(d.durationMs)}</span><span class="qlp-label">${esc(label)}</span></div>`;
    }
    return `<div class="qlp-stat"><span class="qlp-num">${minutes(d.totalMs)}</span><span class="qlp-label">${esc(T.totalDuration)}</span><span class="qlp-sub">${esc(T.testsPart(minutes(d.durationMs), parallel))}</span></div>`;
  }

  function renderStatus(t) {
    // Nella scheda di un singolo browser mostriamo lo stato di quel browser, altrimenti quello visibile.
    const st = state.view === "all" ? t.status : t.browsers[state.view];
    const ms = state.view === "all" ? t.durationMs : (t.durations && t.durations[state.view]) ?? t.durationMs;
    return { st, ms };
  }

  function render() {
    const s = groupByBrowser(state.summary); // vista per browser (i dispositivi dentro il loro browser)
    if (!s) {
      root.innerHTML = `<p class="qlp-error">${esc(T.loadError)}</p>`;
      return;
    }

    const d = viewData(s);
    const info = liveInfo(); // null se non c'è un'esecuzione in corso
    const ok = d.status === "passed";
    // Esito in alto: verde, rosso oppure giallo quando l'hosting ha bloccato tutti i controlli.
    const [pillClass, pillText] =
      d.status === "unverified" ? ["qlp-unk", T.siteUnverified] : ok ? ["qlp-ok", T.siteOk] : ["qlp-ko", T.siteKo];
    const deviceNote = isCourtSection()
      ? `<p class="qlp-device-note">${esc({ security: T.securityNote, seo: T.seoNote, marketing: T.marketingNote, accessibility: T.accessibilityNote }[state.section])}</p>`
      : isMobileSection()
        ? `<p class="qlp-device-note">${esc(T.mobileNote)}</p>`
        : isMobileVisitor()
          ? `<p class="qlp-device-note">${esc(T.mobileVisitor)}</p>`
          : "";
    const byFeature = {};
    const listed = state.priority === "all" ? d.tests : d.tests.filter((t) => priorityOf(t) === state.priority);
    for (const t of listed) (byFeature[featureOf(t)] ||= []).push(t);

    // La partita: carta di tiro a sinistra, tabellone, palla a due e tiri sbagliati a destra.
    const verified = d.total - (d.skipped || 0);
    const game = d.tests.length
      ? `<div class="qlp-game">
          <div class="qlp-game-court">
            ${renderCourt(d.tests, info)}
            ${C().phase === "idle" ? renderShotInfo(d.tests, info) : ""}
          </div>
          <div class="qlp-game-side">
            ${renderLiveProgress()}
            ${renderScoreboard(d, pillClass, pillText, s)}
            ${deviceNote}
            ${d.skipped && verified > 0 ? `<p class="qlp-blocked">${esc(T.blockedNote(d.skipped))}</p>` : ""}
            ${renderMissed(d.tests, info)}
          </div>
        </div>
        ${state.view === "all" ? renderBoxScore(s) : ""}`
      : `<div class="qlp-actions">${renderButton()}</div>${deviceNote}${renderLiveProgress()}`;

    // Palla a due in alto, subito sotto le schede: il primo invito della pagina è giocare una partita vera.
    const button = renderButton();
    // Sicurezza: accanto al pulsante, il perché solo il proprietario può avviarla.
    const ownerOnly = isSecuritySection() && courtStatus("security") && courtStatus("security").manualOnly
      ? `<div class="qlp-owner-only" role="note"><p class="qlp-owner-only-title">${esc(T.ownerOnlyTitle)}</p><p>${esc(T.ownerOnly)}</p></div>`
      : "";
    const note = ownerOnly + (C().message ? `<p class="qlp-message qlp-message-${C().messageKind}" role="status">${esc(C().message)}</p>` : renderCourtNote());
    const kickoff = d.tests.length && (button || note)
      ? `<div class="qlp-kickoff">
          ${button ? `${button.includes("disabled") ? "" : `<p class="qlp-kickoff-text">${esc(T.kickoff(GAME_MINUTES[currentArea()]))}</p>`}<div class="qlp-actions">${button}</div>` : ""}
          ${note}
        </div>`
      : "";

    const body = d.tests.length
      ? `
        <h3 class="qlp-results-title qlp-cases-title">${esc(T.casesTitle(listed.length))}</h3>
        ${renderPriorityFilter(d.tests)}
        <div class="qlp-tests">
          ${Object.entries(byFeature)
            .map(([feature, tests]) => {
              // Se il gruppo ha controlli di un solo tipo, il tipo sta nell'intestazione;
              // altrimenti (es. Sicurezza: HTTPS e certificato sono smoke, il resto regression) su ogni riga.
              const mixed = new Set(tests.map((t) => t.type)).size > 1;
              const cells = tests.flatMap((t) => (state.view === "all" ? Object.values(t.browsers || {}) : [t.browsers[state.view]]));
              const bad = cells.filter((x) => x === "failed" || x === "broken").length;
              const verified = cells.filter((x) => x && x !== "skipped").length;
              const passed = cells.filter((x) => x === "passed").length;
              const key = [currentArea(), state.section, state.view, feature].join("|");
              // Aperto se c'è qualcosa da sistemare o una partita in corso; tutto verde: chiuso su smartphone, aperto su computer.
              const open = key in state.openGroups ? state.openGroups[key] : bad > 0 || !!info || !isMobileVisitor();
              return `
            <details class="qlp-group" data-group="${esc(key)}"${open ? " open" : ""}>
              <summary>
                <h4>${esc(feature)}${mixed ? "" : renderType(tests[0].type)}</h4>
                <span class="qlp-group-pill ${bad ? "qlp-ko" : "qlp-ok"}">${esc(bad ? T.groupBad(bad) : T.groupOk(passed, verified))}</span>
                ${svg(ICONS.chevron, 18)}
              </summary>
              <ul>
                ${tests
                  .map((t) => {
                    let { st, ms } = renderStatus(t);
                    // Durante un'esecuzione: stato in diretta del controllo (sui browser coinvolti).
                    let liveRow = null;
                    if (info) {
                      const shown = state.view === "all" ? info.families : [state.view];
                      const states = shown.map((f) => liveStateOf(info, t, f)).filter(Boolean);
                      if (states.length) {
                        liveRow = states.includes("running") ? "running" : states.includes("pending") ? "pending" : null;
                        if (!liveRow) st = states.includes("failed") ? "failed" : states.includes("skipped") ? "skipped" : "passed";
                      }
                    }
                    const rowClass = liveRow ? `qlp-t-${liveRow}` : `qlp-t-${esc(st)}`;
                    const icon = liveRow === "running" ? '<span class="qlp-spin" aria-hidden="true"></span>' : liveRow === "pending" ? "○" : shotIcon(st);
                    return `<li class="${rowClass}">
                      <span class="qlp-icon" role="img" aria-label="${esc(T.court.state[liveRow || st] || st)}">${icon}</span>
                      <span class="qlp-name">${esc(titleOf(t))}${mixed ? renderType(t.type) : ""}${t.priority ? ` ${renderPriority(priorityOf(t))}` : ""}${
                        explainOf(t)
                          ? ` <button type="button" class="qlp-info" data-key="${esc(t.key)}" aria-haspopup="dialog" aria-label="${esc(T.explainButton(titleOf(t)))}" title="${esc(T.explainButton(titleOf(t)))}">i</button>`
                          : ""
                      }</span>
                      ${state.view === "all" && !isCourtSection() ? renderBrowsers(t, info) : ""}
                      <span class="qlp-dur">${liveRow ? "—" : seconds(ms)}</span>
                    </li>`;
                  })
                  .join("")}
              </ul>
            </details>`;
            })
            .join("")}
        </div>`
      : `<p class="qlp-empty">${esc(T.noResults)}</p>`;

    root.innerHTML = `
      ${renderHero()}
      <div class="qlp-card ${C().justUpdated ? "qlp-updated" : ""}" data-court="${currentArea()}">
        <div class="qlp-card-top">
          <p class="qlp-area-desc">${esc(T.areaDesc[currentArea()])}</p>
          ${s.tests.length ? `<button type="button" class="qlp-legend-btn" aria-haspopup="dialog">${legendIcon()}${esc(T.legendTitle)}</button>` : ""}
          ${s.tests.length && !state.hintHidden && !hintSeen()
            ? `<p class="qlp-legend-hint"><span>${esc(T.legendHint)}</span><button type="button" class="qlp-hint-close" aria-label="${esc(T.legendHintClose)}">${svg('<path d="M6 6l12 12M18 6L6 18"/>', 16)}</button></p>`
            : ""}
        </div>
        ${renderSections()}
        ${renderTabs(s)}
        ${kickoff}
        ${game}
        ${body}
      </div>`;

    // Il campo animato della partita (sopravvive ai ridisegni) e l'annuncio per i lettori di schermo.
    for (const a of AREAS) if (courts[a].phase === "idle" && courts[a].stage.node) stopStage(courts[a]);
    const courtEl = root.querySelector(".qlp-court");
    if (C().phase !== "idle" && courtEl) courtEl.appendChild(stageNode(C()));
    if (!announcer) {
      announcer = document.createElement("p");
      announcer.className = "qlp-sr";
      announcer.setAttribute("aria-live", "polite");
    }
    root.appendChild(announcer);
    announcePhase(C(), info);
    const btn = root.querySelector(".qlp-run");
    if (btn) btn.addEventListener("click", startRun);
    const whyLink = root.querySelector(".qlp-why-link");
    if (whyLink)
      whyLink.addEventListener("click", () => {
        C().showWhy = !C().showWhy;
        render();
      });
    root.querySelectorAll(".qlp-info").forEach((b) =>
      b.addEventListener("click", () => {
        const t = state.summary.tests.find((x) => x.key === b.dataset.key);
        if (!t) return;
        track("playground_explain", { area: t.area || "functional", check: t.method || t.key });
        explainDialog(t).showModal();
      }),
    );
    const pickShot = (key) => {
      state.shot[currentArea()] = key;
      render();
      const mk = [...root.querySelectorAll(".qlp-mk")].find((m) => m.dataset.shot === key);
      if (mk) mk.focus({ preventScroll: true });
    };
    root.querySelectorAll(".qlp-mk").forEach((b) => b.addEventListener("click", () => pickShot(b.dataset.shot)));
    root.querySelectorAll(".qlp-missed-item").forEach((b) =>
      b.addEventListener("click", () => {
        pickShot(b.dataset.shot);
        const court = root.querySelector(".qlp-court");
        if (court && court.getBoundingClientRect().top < 0) court.scrollIntoView({ block: "start", behavior: "smooth" });
      }),
    );
    root.querySelectorAll(".qlp-box-open").forEach((b) =>
      b.addEventListener("click", () => {
        state.view = b.dataset.view;
        render();
        const tab = root.querySelector(`.qlp-tab[data-view="${b.dataset.view}"]`);
        if (tab) tab.focus();
      }),
    );
    root.querySelectorAll(".qlp-legend-btn, .qlp-legend-link").forEach((b) =>
      b.addEventListener("click", () => {
        track("playground_legend", { area: currentArea(), hint: !state.hintHidden && !hintSeen() });
        hideHint();
        const hint = root.querySelector(".qlp-legend-hint");
        if (hint) hint.remove();
        const d = legendDialog(s);
        d.showModal();
        d.querySelector("h3").focus(); // si parte dall'inizio, non dal pulsante Chiudi in fondo
        d.scrollTop = 0;
      }),
    );
    const hintClose = root.querySelector(".qlp-hint-close");
    if (hintClose)
      hintClose.addEventListener("click", () => {
        hideHint();
        render();
        const b = root.querySelector(".qlp-legend-btn");
        if (b) b.focus();
      });
    const how = root.querySelector(".qlp-how-link");
    if (how) how.addEventListener("click", () => howDialog().showModal());
    root.querySelectorAll("details.qlp-group").forEach((g) =>
      g.addEventListener("toggle", () => {
        state.openGroups[g.dataset.group] = g.open;
      }),
    );
    root.querySelectorAll(".qlp-filter-btn").forEach((b) =>
      b.addEventListener("click", () => {
        state.priority = b.dataset.priority;
        render();
      }),
    );
    root.querySelectorAll(".qlp-area").forEach((b) =>
      b.addEventListener("click", () => openArea(b.dataset.area)),
    );
    root.querySelectorAll(".qlp-section").forEach((b) =>
      b.addEventListener("click", () => {
        if (b.dataset.section === state.section) return;
        setSection(b.dataset.section);
        state.view = "all";
        track("playground_tab", { area: "functional", section: b.dataset.section });
        render();
      }),
    );
    root.querySelectorAll(".qlp-tab").forEach((tab) =>
      tab.addEventListener("click", () => {
        state.view = tab.dataset.view;
        render();
      }),
    );
  }

  // Pausa di 10 minuti tra una partita e l'altra (limite del plugin): spieghiamo perché il pulsante aspetta.
  function renderCourtNote() {
    const st = courtStatus(currentArea());
    if (C().phase !== "idle" || !st || !st.configured || !(st.cooldownRemaining > 0)) return "";
    if (st.run && st.run.status !== "completed") return "";
    return `<p class="qlp-message qlp-message-info" role="status">${esc(T.courtCleaning(Math.ceil(st.cooldownRemaining / 60)))}</p>`;
  }

  function renderButton() {
    const c = C();
    const area = currentArea();
    const st = courtStatus(area);
    let label = state.view === "all" ? T.runNow : T.runOn(BROWSER_NAMES[state.view]);
    let disabled = false;
    let why = ""; // spiegazione nel tooltip quando il pulsante aspetta

    if (!st || !st.configured) {
      return ""; // senza token il pulsante non viene mostrato
    } else if (st.manualOnly) {
      label = T.manualOnly; // es. Sicurezza: solo a mano, d'accordo con l'hosting
      disabled = true; // il motivo è spiegato nel riquadro sotto il pulsante, sempre visibile
    } else if (!RUN_KEY[state.view]) {
      label = T.autoOnly; // es. Galaxy Fold: solo nelle esecuzioni automatiche
      disabled = true;
    } else if (c.phase !== "idle" || (st.run && st.run.status !== "completed")) {
      label = T.running;
      disabled = true;
      why = T.whyBusy(GAME_MINUTES[area]);
    } else if (st.cooldownRemaining > 0) {
      label = T.availableIn(Math.ceil(st.cooldownRemaining / 60));
      disabled = true;
      why = T.whyCleaning(Math.round((st.cooldown || 600) / 60));
    }
    const icon = st.manualOnly ? svg(ICONS.lock, 18) : disabled ? "" : svg(ICONS.play, 18);
    const button = `<button type="button" class="qlp-run" ${disabled ? "disabled" : ""}>${icon}<span>${esc(label)}</span></button>`;
    if (!why) {
      c.showWhy = false; // il campetto è libero: la prossima volta la spiegazione riparte chiusa
      return button;
    }
    // Un pulsante disattivato non mostra il tooltip in tutti i browser: lo mettiamo sul contenitore.
    // Il tooltip però si vede solo con il mouse: accanto c'è un link visibile anche su telefono,
    // che apre la spiegazione sotto il pulsante.
    return `<span class="qlp-run-wrap" title="${esc(why)}">${button}</span>
      <button type="button" class="qlp-why-link" aria-expanded="${c.showWhy}" aria-controls="qlp-why">${svg(ICONS.info, 16)}${esc(T.whyLink)}</button>
      ${c.showWhy ? `<p id="qlp-why" class="qlp-why">${esc(why)}</p>` : ""}`;
  }



  /* ---------- Avvio e attesa dei test ---------- */

  async function startRun() {
    const area = currentArea();
    const c = courts[area];
    resetLive(c, Date.now() - 10000);
    c.phase = "starting";
    c.message = null;
    c.justUpdated = false;
    render();

    // Avvia i controlli sulla scheda selezionata ("all" = tutta la sezione: computer o dispositivi;
    // nel campetto Sicurezza, i controlli di sicurezza).
    const target = RUN_KEY[state.view];
    track("playground_run", { area, target });
    const res = await getJson(cfg.runUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ browser: target }),
    });
    const body = res.body || {};

    if (res.status === 202) {
      return follow(area, new Date(body.startedAt).getTime() - 10000);
    }
    if (body.reason === "running") {
      // Il pulsante era ancora visibile, ma c'era già un'esecuzione: avvisiamo e la seguiamo.
      c.message = T.msgFollowing;
      c.messageKind = "warning";
      return follow(area, new Date(body.run.createdAt).getTime() - 1000);
    }

    c.phase = "idle";
    c.messageKind = "warning";
    c.message = body.reason === "cooldown" ? T.msgCooldown(Math.ceil(body.cooldownRemaining / 60)) : T.msgError;
    state.status = await loadStatus();
    render();
  }

  // Segue l'esecuzione di un campetto creata dopo "since" finché non termina, poi ricarica i risultati.
  // I due campetti si seguono in modo indipendente: la pagina mostra quello aperto.
  async function follow(area, since) {
    const c = courts[area];
    if (c.following) return; // la stiamo già seguendo
    c.following = true;
    if (c.phase !== "starting") resetLive(c, since); // dopo un clic è già stato azzerato in startRun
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
      collectShots(area, st);

      if (run.status === "completed") {
        c.phase = "refreshing";
        c.waiting = false;
        render();
        await refreshSummary(area, run);
        c.following = false;
        return;
      }
      c.phase = run.status === "in_progress" ? "in_progress" : "queued";
      // In coda dietro un'altra esecuzione dello stesso campetto (GitHub ne esegue una alla volta).
      c.waiting = c.phase === "queued" && (run.activeRuns || 1) > 1;
      render();
    }

    c.phase = "idle";
    c.following = false;
    c.waiting = false;
    c.messageKind = "warning";
    c.message = T.msgSlow;
    render();
  }

  // Il riepilogo contiene i risultati di un'esecuzione? (dell'ultima pubblicata, di un browser o della sicurezza:
  // con due campetti, un'altra partita può essere pubblicata subito dopo la nostra)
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
    // Lasciamo vedere la barra arrivare al 100% prima di mostrare i risultati
    // (se il campetto non è aperto, nessuno la sta guardando: niente attesa).
    c.live.target = 100;
    if (area === currentArea()) {
      await new Promise((resolve) => {
        const giveUp = Date.now() + 4000;
        const wait = () => (c.live.shown >= 99.5 || Date.now() > giveUp ? setTimeout(resolve, 700) : requestAnimationFrame(wait));
        wait();
      });
    }
    c.phase = "idle";
    c.justUpdated = true;
    c.messageKind = "info";
    c.message = run.conclusion === "success" ? T.msgDone : T.msgDoneKo;
    state.status = await loadStatus().catch(() => state.status);
    render();
  }

  /* ---------- Avvio ---------- */

  (async function init() {
    const [section, view] = detectDevice();
    setSection(section);
    state.lastFunctionalSection = section;
    state.view = view;
    // La testata si disegna subito, senza aspettare summary.json e lo stato (che da smartphone possono
    // arrivare dopo 3 s): è l'elemento più grande della pagina, quindi decide l'LCP. Il messaggio di
    // caricamento resta figlio diretto della radice, così il CSS continua a riservare lo spazio.
    const loading = root.querySelector(".qlp-loading");
    root.innerHTML = renderHero() + (loading ? loading.outerHTML : "");
    const [summary, status] = await Promise.all([loadSummary().catch(() => null), loadStatus().catch(() => null)]);
    state.summary = summary;
    state.status = status;
    // Se non ci sono ancora risultati per i dispositivi emulati, si parte dalla sezione Computer.
    const grouped = groupByBrowser(summary);
    if (state.section === "mobile" && !(grouped && grouped.browsers && grouped.browsers.length)) {
      setSection("desktop");
      state.lastFunctionalSection = "desktop";
      state.view = "all";
    }
    // Link diretto a un campetto (es. /playground/#sicurezza, #seo, #marketing, #accessibilita).
    const linkedCourt = courtFromLocation();
    if (linkedCourt) {
      setSection(linkedCourt);
      state.view = "all";
    }
    render();

    // Se su un campetto c'è già una partita quando la pagina si apre, la seguiamo.
    // Qualcun altro sta già giocando: lo diciamo e seguiamo la partita in diretta.
    function followIfBusy(area) {
      const c = courts[area];
      const st = courtStatus(area);
      if (c.following || c.phase !== "idle" || !st || !st.run || st.run.status === "completed") return false;
      c.message = T.courtBusy;
      c.messageKind = "info";
      follow(area, new Date(st.run.createdAt).getTime() - 1000);
      return true;
    }
    AREAS.forEach(followIfBusy);

    // Mentre la pagina è aperta controlliamo ogni 30 secondi (e quando si torna sulla scheda del browser):
    // se nel frattempo è partita un'esecuzione su un campetto, il suo pulsante si blocca e la pagina la segue.
    async function checkForNewRun() {
      if (document.visibilityState !== "visible") return;
      if (AREAS.every((area) => courts[area].following || courts[area].phase !== "idle")) return;
      const st = await loadStatus().catch(() => null);
      if (!st) return;
      state.status = st;
      const started = AREAS.map(followIfBusy).some(Boolean);
      if (!started) render(); // aggiorna i pulsanti (es. il conto alla rovescia "Libero tra N min")
    }
    setInterval(checkForNewRun, 30000);
    document.addEventListener("visibilitychange", checkForNewRun);
    // Link a un campetto aperto mentre la pagina è già caricata.
    window.addEventListener("hashchange", () => {
      const court = courtFromLocation();
      if (court && court !== currentArea()) openArea(court);
    });
  })();
})();
