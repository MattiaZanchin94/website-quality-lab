using System.Globalization;
using System.Text.RegularExpressions;
using Allure.Net.Commons.Attributes;
using Deque.AxeCore.Commons;
using Deque.AxeCore.Playwright;
using Microsoft.Playwright;

namespace QualityLab.Tests;

// Controlli di ACCESSIBILITÀ, campetto Accessibilità della Playground. Taggati [Category("Accessibility")]:
// girano solo su Chromium e nel summary.json hanno area = accessibility.
// Sono i 10 controlli essenziali delle Linee guida WCAG 2.2 di livello AA (https://www.w3.org/Translations/WCAG22-it/),
// ognuno sulle pagine chiave: se falliscono, qualcuno non riesce proprio a usare il sito.
// I controlli avanzati (zoom, spaziature, bersagli touch, coerenza tra le pagine…) restano nel repo privato.
// axe-core copre le regole verificabili in automatico; gli altri controlli fanno quello che farebbe una
// persona con la tastiera. Nessun test automatico sostituisce una prova con tastiera e lettore di schermo.

/// <summary>Helper comuni: banner dei cookie chiuso, axe-core, giro della pagina con il tasto Tab.</summary>
public abstract partial class AccessibilityBase : SeoDeepBase
{
    [GeneratedRegex(@"^\s*(nega|rifiuta|deny|reject)", RegexOptions.IgnoreCase)]
    private static partial Regex RejectButton { get; }

    /// <summary>Esegue solo le regole axe-core indicate e restituisce le violazioni in forma leggibile.</summary>
    protected async Task<List<string>> AxeViolationsAsync(params string[] rules)
    {
        var result = await Page.RunAxe(new AxeRunOptions { RunOnly = new RunOnlyOptions { Type = "rule", Values = [.. rules] } });
        return result.Violations.Select(Describe).ToList();
    }

    private static string Describe(AxeResultItem v) =>
        $"[{v.Impact}] {v.Id}: {v.Help} — {v.Nodes.Length} elementi, es. " + string.Join(" | ", v.Nodes.Take(3).Select(n => n.Target?.ToString()));

    /// <summary>Apre la pagina e chiude il banner dei cookie (rifiutando), così non si mette in mezzo al Tab.</summary>
    protected async Task OpenWithoutBannerAsync(string path)
    {
        await OpenSettledAsync(path);
        var reject = Page.GetByRole(AriaRole.Button, new() { NameRegex = RejectButton }).Filter(new() { Visible = true });
        if (await reject.CountAsync() > 0)
        {
            try { await reject.First.ClickAsync(new() { Timeout = 3000 }); } catch (PlaywrightException) { /* già chiuso */ }
        }
        await Page.WaitForTimeoutAsync(500);
    }

    /// <summary>Ultimo elemento raggiungibile con Tab (percorso nel DOM) e quanti sono in tutto: «percorso|numero».</summary>
    protected const string LastFocusableScript = @"() => {
        const vis = (e) => { const r = e.getBoundingClientRect(); const c = getComputedStyle(e); return r.width > 0 && r.height > 0 && c.visibility !== 'hidden'; };
        const all = [...document.querySelectorAll('a[href], button, input:not([type=hidden]), select, textarea, [tabindex]')]
          .filter(e => !e.disabled && e.tabIndex >= 0 && vis(e) && !e.closest('[inert], [aria-hidden=true]'));
        const el = all[all.length - 1];
        if (!el) return null;
        const p = []; let e = el; while (e && e.nodeType === 1 && p.length < 8) { let i = 1, s = e; while ((s = s.previousElementSibling)) i++; p.unshift(e.tagName + ':' + i); e = e.parentElement; }
        return p.join('>') + '|' + all.length;
    }";

    public sealed class FocusStop
    {
        public string Label { get; set; } = "";
        public string Key { get; set; } = "";
        public string Tag { get; set; } = "";
        public bool InNav { get; set; }
        public bool InMain { get; set; }
        public bool VisibleFocus { get; set; }
        public bool Covered { get; set; }
        public string CoveredBy { get; set; } = "";
        public string Href { get; set; } = "";
        public bool TargetExists { get; set; }
        /// <summary>Contrasto tra il contorno del focus e lo sfondo; -1 se il focus non usa un contorno.</summary>
        public double OutlineContrast { get; set; } = -1;
    }

    /// <summary>
    /// Preme Tab fino a <paramref name="max"/> volte e, per ogni elemento che riceve il focus, annota: dov'è
    /// (menu, contenuto), se il focus si vede (lo stile cambia rispetto a quando non ha il focus), il contrasto
    /// del contorno e se è coperto per intero da un elemento fisso (es. un banner o un pulsante sempre in vista).
    /// Si ferma quando il focus non si muove più o esce dalla pagina.
    /// </summary>
    protected async Task<List<FocusStop>> TabThroughAsync(int max = 40, bool stopWhenLeaving = false)
    {
        await Page.EvaluateAsync("() => { document.activeElement && document.activeElement.blur(); window.scrollTo(0, 0); }");
        var stops = new List<FocusStop>();
        for (var i = 0; i < max; i++)
        {
            await Page.Keyboard.PressAsync("Tab");
            var stop = await Page.EvaluateAsync<FocusStop?>(FocusStopScript);
            if (stop is null)
            {
                if (stopWhenLeaving && stops.Count > 0) break; // il focus è uscito dalla pagina: giro completo
                continue;
            }
            if (stops.Count > 3 && stops.Skip(stops.Count - 2).All(s => s.Key == stop.Key)) break; // il focus non si muove più
            stops.Add(stop);
        }
        return stops;
    }

    /// <summary>Script che descrive l'elemento con il focus (null se il focus è sulla pagina e non su un elemento).</summary>
    private const string FocusStopScript = @"() => {
        const el = document.activeElement;
        if (!el || el === document.body || el === document.documentElement) return null;
        const path = (e) => { const p = []; while (e && e.nodeType === 1 && p.length < 8) { let i = 1, s = e; while ((s = s.previousElementSibling)) i++; p.unshift(e.tagName + ':' + i); e = e.parentElement; } return p.join('>'); };
        const label = (el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + ' «' + ((el.innerText || el.getAttribute('aria-label') || el.value || '').trim().slice(0, 40)) + '»');
        const sig = (e) => { const c = getComputedStyle(e); return [c.outlineStyle, c.outlineWidth, c.outlineColor, c.boxShadow, c.backgroundColor, c.color, c.textDecorationLine, c.borderColor].join('|'); };
        const focusedStyle = getComputedStyle(el);
        const outline = { style: focusedStyle.outlineStyle, width: parseFloat(focusedStyle.outlineWidth) || 0, color: focusedStyle.outlineColor };
        const focused = sig(el);
        // stile senza focus: lo confrontiamo togliendo e rimettendo il focus
        el.blur(); const unfocused = sig(el); el.focus({ preventScroll: true });
        // contrasto del contorno con lo sfondo su cui si trova l'elemento
        const rgb = (s) => { const m = (s || '').match(/rgba?\(([^)]+)\)/); if (!m) return null; const v = m[1].split(/[ ,\/]+/).filter(Boolean).map(Number); return { r: v[0], g: v[1], b: v[2], a: v.length > 3 ? v[3] : 1 }; };
        const bgOf = (e) => { while (e) { const c = rgb(getComputedStyle(e).backgroundColor); if (c && c.a > 0.5) return c; e = e.parentElement; } return { r: 255, g: 255, b: 255, a: 1 }; };
        const lum = (c) => { const f = (x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
        let outlineContrast = -1;
        const oc = rgb(outline.color);
        // outline-style «auto» è l'anello nativo del browser, a due toni: si vede su qualsiasi sfondo.
        if (outline.style !== 'none' && outline.style !== 'auto' && outline.width >= 1 && oc && oc.a > 0) {
          const bg = bgOf(el.parentElement);
          const mix = { r: oc.r * oc.a + bg.r * (1 - oc.a), g: oc.g * oc.a + bg.g * (1 - oc.a), b: oc.b * oc.a + bg.b * (1 - oc.a) };
          const [l1, l2] = [lum(mix), lum(bg)].sort((a, b) => b - a);
          outlineContrast = Math.round(((l1 + 0.05) / (l2 + 0.05)) * 100) / 100;
        }
        const r = el.getBoundingClientRect();
        // coperto per intero: tutti i punti controllati mostrano un elemento fisso che non lo contiene
        const pts = [[r.left + r.width / 2, r.top + r.height / 2], [r.left + 2, r.top + 2], [r.right - 2, r.top + 2], [r.left + 2, r.bottom - 2], [r.right - 2, r.bottom - 2]];
        let coverer = null, coveredAll = r.width > 0 && r.height > 0;
        for (const [x, y] of pts) {
          if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) { coveredAll = false; break; }
          const top = document.elementFromPoint(x, y);
          if (!top || top === el || el.contains(top) || top.contains(el)) { coveredAll = false; break; }
          let n = top, fixed = null;
          while (n && n !== document.body) { const p = getComputedStyle(n).position; if (p === 'fixed' || p === 'sticky') { fixed = n; break; } n = n.parentElement; }
          if (!fixed) { coveredAll = false; break; }
          coverer = fixed;
        }
        const href = el.getAttribute('href') || '';
        const target = href.startsWith('#') && href.length > 1 ? document.getElementById(decodeURIComponent(href.slice(1))) : null;
        return {
          label, key: path(el), tag: el.tagName.toLowerCase(),
          inNav: !!el.closest('nav, header, [role=navigation]'),
          inMain: !!el.closest('main, article, [role=main]'),
          visibleFocus: focused !== unfocused,
          covered: coveredAll,
          coveredBy: coveredAll && coverer ? (coverer.tagName.toLowerCase() + (coverer.id ? '#' + coverer.id : '') + (coverer.className && typeof coverer.className === 'string' ? '.' + coverer.className.trim().split(/\s+/)[0] : '')) : '',
          href, targetExists: !!target, outlineContrast,
        };
    }";
}

/// <summary>I 10 controlli essenziali delle WCAG 2.2 AA, ognuno sulle pagine chiave.</summary>
[TestFixture]
[Category("Accessibility")]
[AllureFeature("Accessibilità")]
[AllureLabel(FeatureEn, "Accessibility")]
public class AccessibilityTests : AccessibilityBase
{
    // WCAG 1.1.1 Contenuti non testuali (A)
    [Category("Smoke")]
    [AllureSeverity(Blocker)]
    [Test]
    [AllureName("Le immagini hanno un testo alternativo")]
    [AllureLabel(NameEn, "Images have a text alternative")]
    [AllureLabel("order", "1")]
    [AllureLabel(ExplainWhat, "WCAG 1.1.1 Contenuti non testuali: verifica che immagini, icone e grafici abbiano un testo alternativo (o siano segnati come decorativi).")]
    [AllureLabel(ExplainWhy, "Chi usa un lettore di schermo sente il testo alternativo al posto dell'immagine: senza, sente solo «immagine» o il nome del file.")]
    [AllureLabel(ExplainWhatEn, "WCAG 1.1.1 Non-text content: checks images, icons and charts have alternative text (or are marked as decorative).")]
    [AllureLabel(ExplainWhyEn, "Screen-reader users hear the alt text instead of the image: without it they only hear “image” or the file name.")]
    [AllureLabel(ExplainFix, "In WordPress: Media → scegli l'immagine → «Testo alternativo». Per le immagini puramente decorative lascia il campo vuoto. Per le icone SVG aggiungi un'etichetta nel blocco o nel tema.")]
    [AllureLabel(ExplainFixEn, "In WordPress: Media → pick the image → “Alternative text”. Leave it empty for purely decorative images. For SVG icons add a label in the block or theme.")]
    public async Task ImagesHaveTextAlternatives()
    {
        var problems = new List<string>();
        foreach (var p in Pages)
        {
            await OpenWithoutBannerAsync(p.Path);
            var v = await AxeViolationsAsync("image-alt", "input-image-alt", "role-img-alt", "svg-img-alt", "area-alt", "object-alt");
            problems.AddRange(v.Select(x => $"{p.NameIt}: {x}"));
        }
        Assert.That(problems, Is.Empty, "Immagini senza testo alternativo:\n" + string.Join("\n", problems));
    }

    // WCAG 1.4.3 Contrasto (minimo) (AA)
    [Category("Smoke")]
    [AllureSeverity(Blocker)]
    [Test]
    [AllureName("Il testo ha abbastanza contrasto")]
    [AllureLabel(NameEn, "Text has enough contrast")]
    [AllureLabel("order", "2")]
    [AllureLabel(ExplainWhat, "WCAG 1.4.3 Contrasto (minimo): verifica che il testo abbia un contrasto di almeno 4,5:1 con lo sfondo (3:1 per i testi grandi).")]
    [AllureLabel(ExplainWhy, "Un testo chiaro su sfondo chiaro non si legge per chi vede poco, per chi ha un daltonismo e per tutti sotto il sole.")]
    [AllureLabel(ExplainWhatEn, "WCAG 1.4.3 Contrast (minimum): checks text has a contrast of at least 4.5:1 with its background (3:1 for large text).")]
    [AllureLabel(ExplainWhyEn, "Light text on a light background can't be read by people with low vision or colour blindness, or by anyone in the sun.")]
    [AllureLabel(ExplainFix, "Il dettaglio indica gli elementi: scurisci il colore del testo o schiarisci lo sfondo (Aspetto → Personalizza → Colori del tema Neve). Per verificare un colore: WebAIM Contrast Checker.")]
    [AllureLabel(ExplainFixEn, "The details list the elements: darken the text or lighten the background (Appearance → Customize → Neve theme colours). To check a colour: WebAIM Contrast Checker.")]
    public async Task TextHasEnoughContrast()
    {
        var problems = new List<string>();
        foreach (var p in Pages)
        {
            await OpenWithoutBannerAsync(p.Path);
            var v = await AxeViolationsAsync("color-contrast");
            problems.AddRange(v.Select(x => $"{p.NameIt}: {x}"));
        }
        Assert.That(problems, Is.Empty, "Testi con contrasto insufficiente:\n" + string.Join("\n", problems));
    }

    // WCAG 2.1.1 Tastiera (A)
    [Category("Smoke")]
    [AllureSeverity(Blocker)]
    [Test]
    [AllureName("Il sito si usa con la sola tastiera")]
    [AllureLabel(NameEn, "The site can be used with the keyboard alone")]
    [AllureLabel("order", "3")]
    [AllureLabel(ExplainWhat, "WCAG 2.1.1 Tastiera: usa la pagina solo con il tasto Tab, come chi non usa il mouse, e verifica di raggiungere sia il menu sia i link del contenuto.")]
    [AllureLabel(ExplainWhy, "Chi naviga con la tastiera, con un sensore o con comandi vocali deve poter arrivare a ogni link: se menu o contenuto non si raggiungono, il sito per loro è chiuso.")]
    [AllureLabel(ExplainWhatEn, "WCAG 2.1.1 Keyboard: uses the page with the Tab key only, like people who don't use a mouse, and checks it reaches both the menu and the content links.")]
    [AllureLabel(ExplainWhyEn, "People using a keyboard, a switch or voice control must reach every link: if the menu or the content can't be reached, the site is closed to them.")]
    [AllureLabel(ExplainFix, "Usa link e pulsanti veri (non elementi cliccabili creati con div o immagini) e controlla che il menu del tema si apra anche con Invio.")]
    [AllureLabel(ExplainFixEn, "Use real links and buttons (not clickable divs or images) and check the theme menu also opens with Enter.")]
    public async Task KeyboardReachesMenuAndContent()
    {
        var problems = new List<string>();
        foreach (var p in Pages)
        {
            await OpenWithoutBannerAsync(p.Path);
            var stops = await TabThroughAsync();
            if (stops.Count == 0) problems.Add($"{p.NameIt}: con la tastiera il focus non arriva a nessun elemento");
            else
            {
                if (!stops.Any(s => s.InNav)) problems.Add($"{p.NameIt}: con la tastiera non si raggiunge il menu");
                if (!stops.Any(s => s.InMain)) problems.Add($"{p.NameIt}: con la tastiera non si raggiunge nessun link del contenuto");
            }
        }
        Assert.That(problems, Is.Empty, string.Join("\n", problems));
    }

    // WCAG 2.1.2 Nessun impedimento all'uso della tastiera (A)
    [Category("Smoke")]
    [AllureSeverity(Blocker)]
    [Test]
    [AllureName("Il focus della tastiera non resta mai bloccato")]
    [AllureLabel(NameEn, "Keyboard focus never gets trapped")]
    [AllureLabel("order", "4")]
    [AllureLabel(ExplainWhat, "WCAG 2.1.2 Nessun impedimento all'uso della tastiera: percorre tutta la pagina con il tasto Tab e verifica che il focus arrivi fino in fondo, senza restare bloccato in un menu, un banner o un video.")]
    [AllureLabel(ExplainWhy, "Se il focus resta intrappolato, chi usa la tastiera non può più uscire da quel punto: l'unica via è chiudere la pagina.")]
    [AllureLabel(ExplainWhatEn, "WCAG 2.1.2 No keyboard trap: goes through the whole page with Tab and checks focus reaches the end without getting stuck in a menu, banner or video.")]
    [AllureLabel(ExplainWhyEn, "If focus gets trapped, keyboard users can't leave that spot: their only way out is to close the page.")]
    [AllureLabel(ExplainFix, "Il dettaglio indica dove si blocca il focus: di solito è un widget esterno (chat, video, mappa) o un menu che cattura il tasto Tab. Aggiornalo o sostituiscilo con uno accessibile.")]
    [AllureLabel(ExplainFixEn, "The details show where focus gets stuck: usually an external widget (chat, video, map) or a menu capturing Tab. Update it or replace it with an accessible one.")]
    public async Task KeyboardFocusIsNeverTrapped()
    {
        var problems = new List<string>();
        foreach (var p in Pages)
        {
            await OpenWithoutBannerAsync(p.Path);
            var last = await Page.EvaluateAsync<string?>(LastFocusableScript);
            if (last is null) { problems.Add($"{p.NameIt}: nessun elemento raggiungibile con la tastiera"); continue; }
            var parts = last.Split('|');
            var stops = await TabThroughAsync(max: int.Parse(parts[1], CultureInfo.InvariantCulture) + 20, stopWhenLeaving: true);
            if (!stops.Any(s => s.Key == parts[0]))
                problems.Add($"{p.NameIt}: il focus non arriva in fondo alla pagina, si ferma o gira in tondo qui: " + string.Join(" → ", stops.TakeLast(4).Select(s => s.Label)));
        }
        Assert.That(problems, Is.Empty, string.Join("\n", problems));
    }

    // WCAG 2.4.7 Focus visibile (AA)
    [Category("Smoke")]
    [AllureSeverity(Blocker)]
    [Test]
    [AllureName("Il focus della tastiera si vede")]
    [AllureLabel(NameEn, "Keyboard focus is visible")]
    [AllureLabel("order", "5")]
    [AllureLabel(ExplainWhat, "WCAG 2.4.7 Focus visibile: per ogni elemento raggiunto con il tasto Tab verifica che il focus si veda (contorno, sottolineatura o cambio di colore).")]
    [AllureLabel(ExplainWhy, "Senza un focus visibile chi usa la tastiera non sa dove si trova: è come usare il mouse senza vedere il puntatore.")]
    [AllureLabel(ExplainWhatEn, "WCAG 2.4.7 Focus visible: for every element reached with Tab it checks the focus is visible (outline, underline or colour change).")]
    [AllureLabel(ExplainWhyEn, "Without visible focus, keyboard users don't know where they are: like using a mouse without seeing the pointer.")]
    [AllureLabel(ExplainFix, "Aggiungi nel CSS personalizzato del tema (Aspetto → Personalizza → CSS aggiuntivo): «:focus-visible { outline: 2px solid currentColor; outline-offset: 2px; }».")]
    [AllureLabel(ExplainFixEn, "Add to the theme's custom CSS (Appearance → Customize → Additional CSS): “:focus-visible { outline: 2px solid currentColor; outline-offset: 2px; }”.")]
    public async Task FocusIsVisible()
    {
        var problems = new List<string>();
        foreach (var p in Pages)
        {
            await OpenWithoutBannerAsync(p.Path);
            var stops = await TabThroughAsync();
            var invisible = stops.Where(s => !s.VisibleFocus).Select(s => s.Label).Distinct().Take(5).ToList();
            if (invisible.Count > 0) problems.Add($"{p.NameIt}: focus non visibile su " + string.Join(", ", invisible));
        }
        Assert.That(problems, Is.Empty, string.Join("\n", problems));
    }

    // WCAG 2.4.1 Salto di blocchi (A)
    [Category("Regression")]
    [AllureSeverity(Major)]
    [Test]
    [AllureName("C'è il link «Vai al contenuto»")]
    [AllureLabel(NameEn, "There is a “Skip to content” link")]
    [AllureLabel("order", "6")]
    [AllureLabel(ExplainWhat, "WCAG 2.4.1 Salto di blocchi: verifica che il primo elemento raggiunto con il tasto Tab sia un link «Vai al contenuto» che porta davvero al contenuto della pagina.")]
    [AllureLabel(ExplainWhy, "Senza questo link, chi usa la tastiera o un lettore di schermo deve ripercorrere tutto il menu a ogni pagina prima di arrivare a ciò che cerca.")]
    [AllureLabel(ExplainWhatEn, "WCAG 2.4.1 Bypass blocks: checks the first element reached with Tab is a “Skip to content” link that really leads to the page content.")]
    [AllureLabel(ExplainWhyEn, "Without it, keyboard and screen-reader users must go through the whole menu on every page before reaching what they're looking for.")]
    [AllureLabel(ExplainFix, "Il tema Neve ha già il link «Vai al contenuto»: se manca o non funziona, controlla che il contenuto abbia l'id a cui punta (di solito #content). In alternativa, il plugin WP Accessibility lo aggiunge.")]
    [AllureLabel(ExplainFixEn, "The Neve theme already has a “Skip to content” link: if it's missing or broken, check the content has the id it points to (usually #content). Alternatively, the WP Accessibility plugin adds one.")]
    public async Task SkipLinkLeadsToContent()
    {
        var problems = new List<string>();
        foreach (var p in Pages)
        {
            await OpenWithoutBannerAsync(p.Path);
            var first = (await TabThroughAsync(max: 1)).FirstOrDefault();
            if (first is null) problems.Add($"{p.NameIt}: con il tasto Tab il focus non arriva a nessun elemento");
            else if (!first.Href.StartsWith('#')) problems.Add($"{p.NameIt}: il primo elemento raggiunto con Tab non è un link interno alla pagina ({first.Label})");
            else if (!first.TargetExists) problems.Add($"{p.NameIt}: il link «{first.Label}» punta a {first.Href}, che nella pagina non esiste");
        }
        Assert.That(problems, Is.Empty, string.Join("\n", problems));
    }

    // WCAG 2.4.2 Titolazione della pagina (A)
    [Category("Regression")]
    [AllureSeverity(Major)]
    [Test]
    [AllureName("Il titolo della pagina dice dove ci si trova")]
    [AllureLabel(NameEn, "The page title says where you are")]
    [AllureLabel("order", "7")]
    [AllureLabel(ExplainWhat, "WCAG 2.4.2 Titolazione della pagina: verifica che la pagina abbia un titolo e che, per le pagine interne, contenga il nome della pagina.")]
    [AllureLabel(ExplainWhy, "Il titolo è la prima cosa che legge un lettore di schermo ed è il nome della scheda del browser: deve dire subito dove ci si trova.")]
    [AllureLabel(ExplainWhatEn, "WCAG 2.4.2 Page titled: checks the page has a title and, for inner pages, that it contains the page name.")]
    [AllureLabel(ExplainWhyEn, "The title is the first thing a screen reader reads and the name of the browser tab: it must say right away where you are.")]
    [AllureLabel(ExplainFix, "In All in One SEO → Aspetto della ricerca, controlla che il modello del titolo includa il titolo della pagina (#post_title).")]
    [AllureLabel(ExplainFixEn, "In All in One SEO → Search Appearance, check the title template includes the page title (#post_title).")]
    public async Task PageHasDescriptiveTitle()
    {
        var problems = new List<string>();
        foreach (var p in Pages)
        {
            await OpenWithoutBannerAsync(p.Path);
            var v = await AxeViolationsAsync("document-title");
            var title = await Page.TitleAsync();
            if (v.Count > 0) problems.Add($"{p.NameIt}: la pagina non ha un titolo");
            else if (p.Path != "/" && !title.Contains(p.NameIt, StringComparison.OrdinalIgnoreCase))
                problems.Add($"{p.NameIt}: il titolo «{title}» non contiene il nome della pagina");
        }
        Assert.That(problems, Is.Empty, string.Join("\n", problems));
    }

    // WCAG 2.4.4 Scopo del collegamento (nel contesto) (A)
    [Category("Regression")]
    [AllureSeverity(Major)]
    [Test]
    [AllureName("Ogni link dice dove porta")]
    [AllureLabel(NameEn, "Every link says where it leads")]
    [AllureLabel("order", "8")]
    [AllureLabel(ExplainWhat, "WCAG 2.4.4 Scopo del collegamento: verifica che ogni link abbia un nome leggibile, anche quando è solo un'icona o un'immagine.")]
    [AllureLabel(ExplainWhy, "Un link senza nome viene letto come «link» e basta: chi usa un lettore di schermo non sa dove porta.")]
    [AllureLabel(ExplainWhatEn, "WCAG 2.4.4 Link purpose: checks every link has a readable name, even when it's just an icon or an image.")]
    [AllureLabel(ExplainWhyEn, "A link without a name is read as just “link”: screen-reader users don't know where it leads.")]
    [AllureLabel(ExplainFix, "Per le icone social e i loghi aggiungi un'etichetta (es. «LinkedIn di Mattia Zanchin») nelle impostazioni del blocco, oppure un testo alternativo all'immagine del link.")]
    [AllureLabel(ExplainFixEn, "For social icons and logos add a label (e.g. “Mattia Zanchin on LinkedIn”) in the block settings, or alt text on the link image.")]
    public async Task LinksHaveAName()
    {
        var problems = new List<string>();
        foreach (var p in Pages)
        {
            await OpenWithoutBannerAsync(p.Path);
            var v = await AxeViolationsAsync("link-name");
            problems.AddRange(v.Select(x => $"{p.NameIt}: {x}"));
        }
        Assert.That(problems, Is.Empty, "Link senza nome:\n" + string.Join("\n", problems));
    }

    // WCAG 4.1.2 Nome, ruolo, valore (A)
    [Category("Regression")]
    [AllureSeverity(Major)]
    [Test]
    [AllureName("Pulsanti e campi hanno nome e ruolo")]
    [AllureLabel(NameEn, "Buttons and fields have a name and role")]
    [AllureLabel("order", "9")]
    [AllureLabel(ExplainWhat, "WCAG 4.1.2 Nome, ruolo, valore: verifica che pulsanti, campi e controlli abbiano un nome, un ruolo corretto e attributi ARIA validi.")]
    [AllureLabel(ExplainWhy, "Il lettore di schermo annuncia «pulsante, Menu» o «casella di testo, Email»: se nome o ruolo mancano, il controllo è inutilizzabile.")]
    [AllureLabel(ExplainWhatEn, "WCAG 4.1.2 Name, role, value: checks buttons, fields and controls have a name, a correct role and valid ARIA attributes.")]
    [AllureLabel(ExplainWhyEn, "Screen readers announce “button, Menu” or “text box, Email”: if the name or role is missing, the control can't be used.")]
    [AllureLabel(ExplainFix, "Il dettaglio indica la regola: di solito manca l'etichetta a un pulsante con sola icona o a un campo di un modulo. Aggiungila nelle impostazioni del blocco o del plugin che crea l'elemento.")]
    [AllureLabel(ExplainFixEn, "The details name the rule: usually an icon-only button or a form field lacks a label. Add it in the settings of the block or plugin that creates the element.")]
    public async Task ControlsHaveNameAndRole()
    {
        var problems = new List<string>();
        foreach (var p in Pages)
        {
            await OpenWithoutBannerAsync(p.Path);
            var v = await AxeViolationsAsync(
                "button-name", "input-button-name", "label", "select-name", "frame-title", "nested-interactive",
                "aria-allowed-attr", "aria-command-name", "aria-hidden-focus", "aria-input-field-name", "aria-prohibited-attr",
                "aria-required-attr", "aria-required-children", "aria-required-parent", "aria-roles", "aria-toggle-field-name",
                "aria-valid-attr", "aria-valid-attr-value");
            problems.AddRange(v.Select(x => $"{p.NameIt}: {x}"));
        }
        Assert.That(problems, Is.Empty, "Controlli senza nome o con ruolo non valido:\n" + string.Join("\n", problems));
    }

    // WCAG 3.1.1 Lingua della pagina (A)
    [Category("Regression")]
    [AllureSeverity(Major)]
    [Test]
    [AllureName("La lingua della pagina è dichiarata")]
    [AllureLabel(NameEn, "The page language is declared")]
    [AllureLabel("order", "10")]
    [AllureLabel(ExplainWhat, "WCAG 3.1.1 Lingua della pagina: verifica che la pagina dichiari una lingua valida e che sia quella giusta (italiano).")]
    [AllureLabel(ExplainWhy, "Il lettore di schermo sceglie la pronuncia dalla lingua dichiarata: con la lingua sbagliata legge l'italiano con l'accento inglese, e non si capisce.")]
    [AllureLabel(ExplainWhatEn, "WCAG 3.1.1 Language of page: checks the page declares a valid language and that it's the right one (Italian).")]
    [AllureLabel(ExplainWhyEn, "Screen readers pick the pronunciation from the declared language: with the wrong one, Italian is read with an English accent and can't be understood.")]
    [AllureLabel(ExplainFix, "Impostazioni → Generali → Lingua del sito: Italiano. Per le pagine in inglese la lingua la imposta TranslatePress (Impostazioni → TranslatePress → Generale).")]
    [AllureLabel(ExplainFixEn, "Settings → General → Site language: Italian. For English pages TranslatePress sets the language (Settings → TranslatePress → General).")]
    public async Task PageDeclaresItsLanguage()
    {
        var problems = new List<string>();
        foreach (var p in Pages)
        {
            await OpenWithoutBannerAsync(p.Path);
            var v = await AxeViolationsAsync("html-has-lang", "html-lang-valid", "html-xml-lang-mismatch", "valid-lang");
            var lang = await Page.EvaluateAsync<string>("() => document.documentElement.lang || ''");
            problems.AddRange(v.Select(x => $"{p.NameIt}: {x}"));
            if (!lang.StartsWith(p.Lang, StringComparison.OrdinalIgnoreCase)) problems.Add($"{p.NameIt}: la pagina è in «{p.Lang}» ma dichiara la lingua «{lang}»");
        }
        Assert.That(problems, Is.Empty, string.Join("\n", problems));
    }
}
