using System.Text.RegularExpressions;
using Allure.Net.Commons;
using Allure.Net.Commons.Attributes;
using Microsoft.Playwright;

namespace QualityLab.Tests;

[TestFixture]
[Category("Functional")]
[Category("Regression")]
[AllureFeature("Playground")]
[AllureLabel(FeatureEn, "Playground")]
public partial class PlaygroundTests : QualityLabTest
{
    // Il Playground 2.0 (grafica naturale) e quello precedente a tema basket: i test accettano entrambi
    // finché sul sito non è pubblicata la nuova versione del plugin.
    // Anche «Non verificabile al momento»: se l'ultima esecuzione è stata fermata dall'anti-bot
    // il Playground lo dice, ed è il comportamento giusto, non un errore della pagina.
    [GeneratedRegex("Il sito funziona|controll[oi] non superat[oi]|Test in corso|Sito operativo|Problemi rilevati|Non verificabile al momento")]
    protected static partial Regex StatusIt { get; }
    [GeneratedRegex(@"\d+ su \d+|\d+/\d+|L'hosting ha bloccato")]
    protected static partial Regex Score { get; }
    [GeneratedRegex("The site works|checks? not passed|Tests running|Site operational|Issues detected|Can't be verified right now")]
    protected static partial Regex StatusEn { get; }
    [GeneratedRegex(@"\d+ of \d+|\d+/\d+|The hosting blocked")]
    protected static partial Regex ScoreEn { get; }
    [GeneratedRegex("^The ")]
    protected static partial Regex EnglishName { get; }
    [GeneratedRegex("#sicurezza$")]
    protected static partial Regex SecurityHash { get; }
    // Stati del pulsante: libero, pausa tra due prove, prova in corso (nuovo testo e quello precedente).
    [GeneratedRegex("Fai partire i test|Di nuovo tra|Test in corso|Palla a due|Avvia i controlli (ora|su )|Pulizia del parquet|Partita in corso")]
    protected static partial Regex RunOrBusy { get; }

    // Selettori del Playground 2.0 e, dopo la virgola, di quello precedente.
    private const string StatusTitle = ".qlp-now-title, .qlp-pill";
    private const string CheckRow = ".qlp-check, .qlp-tests li";
    private const string CheckName = ".qlp-check-title, .qlp-name";

    private const string PlaygroundUrl = BaseUrl + "/playground/";

    [Test]
    [AllureName("La pagina Playground mostra i risultati aggiornati")]
    [AllureLabel(NameEn, "The Playground page shows up-to-date results")]
    [AllureDescription("La pagina Playground carica e mostra i risultati dell'ultima esecuzione dei test.")]
    [AllureSeverity(Blocker)]
    public async Task PlaygroundShowsLatestResults()
    {
        await OpenAsync(PlaygroundUrl);

        // I risultati arrivano via JavaScript da summary.json: Expect aspetta che compaiano.
        // Niente ^...$ nella regex: nell'HTML il testo è circondato da spazi e a capo.
        await Expect(Page.Locator(StatusTitle))
            .ToHaveTextAsync(StatusIt, new() { Timeout = 15_000 });

        // Es. "62 su 62 controlli superati" nel riquadro "Adesso" (prima "8/9" accanto a "controlli superati").
        await Expect(Page.Locator(".qlp-now, .qlp-stat:has-text('controlli superati')").First)
            .ToContainTextAsync(Score);

        await Expect(Page.Locator(CheckRow)).Not.ToHaveCountAsync(0);
    }

    [Test]
    [AllureName("La pagina Playground è disponibile anche in inglese")]
    [AllureLabel(NameEn, "The Playground page is also available in English")]
    [AllureDescription("Nella versione /en/ del sito, stato, statistiche e nomi dei controlli sono in inglese.")]
    [AllureSeverity(Major)]
    public async Task PlaygroundIsTranslatedToEnglish()
    {
        await OpenAsync(BaseUrl + "/en/playground/");

        await Expect(Page.Locator(StatusTitle))
            .ToHaveTextAsync(StatusEn, new() { Timeout = 15_000 });

        await Expect(Page.Locator(".qlp-now, .qlp-stat:has-text('checks passed')").First)
            .ToContainTextAsync(ScoreEn);

        // Anche i nomi dei controlli devono essere in inglese, non solo le etichette.
        await Expect(Page.Locator(CheckName).First).ToHaveTextAsync(EnglishName);
    }

    [Test]
    [AllureName("Si possono vedere i risultati su computer o su telefoni e tablet")]
    [AllureLabel(NameEn, "Results can be viewed for computers or for phones and tablets")]
    [AllureDescription("Scegliendo \"Computer\" o \"Telefoni e tablet\", ogni controllo mostra i browser o i dispositivi su cui è girato.")]
    [AllureSeverity(Major)]
    public async Task DeviceFilterShowsResultsPerDevice()
    {
        await OpenAsync(PlaygroundUrl);
        await Expect(Page.Locator(StatusTitle)).ToBeVisibleAsync(new() { Timeout = 15_000 });

        if (await Page.Locator(".qlp-now").CountAsync() == 0)
        {
            // Playground precedente: la scheda di un solo browser nasconde i badge degli altri.
            await Page.Locator(".qlp-section[data-section=desktop]").ClickAsync();
            var firefoxTab = Page.GetByRole(AriaRole.Tab, new() { Name = "Firefox" });
            await firefoxTab.ClickAsync();
            await Expect(firefoxTab).ToHaveAttributeAsync("aria-selected", "true");
            await Expect(Page.Locator(".qlp-browsers")).ToHaveCountAsync(0);
            return;
        }

        // Da smartphone e tablet la pagina apre "Telefoni e tablet": scegliamo prima i computer, poi i dispositivi.
        var computers = Page.Locator(".qlp-device[data-section=desktop]");
        await computers.ClickAsync();
        await Expect(computers).ToHaveAttributeAsync("aria-pressed", "true");
        var firstRow = Page.Locator(".qlp-check").First;
        await Expect(firstRow.Locator(".qlp-dev", new() { HasText = "Firefox" })).ToBeVisibleAsync();

        var devices = Page.Locator(".qlp-device[data-section=mobile]");
        await devices.ClickAsync();
        await Expect(devices).ToHaveAttributeAsync("aria-pressed", "true");
        await Expect(firstRow.Locator(".qlp-dev", new() { HasText = "iPhone" })).ToBeVisibleAsync();
        await Expect(firstRow.Locator(".qlp-dev", new() { HasText = "Firefox" })).ToHaveCountAsync(0);
    }

    [Test]
    [AllureName("Si può scegliere quale campetto guardare")]
    [AllureLabel(NameEn, "Visitors can choose which court to look at")]
    [AllureDescription("Scegliendo il campetto Sicurezza, la pagina mostra i suoi controlli e l'indirizzo diventa #sicurezza, da condividere.")]
    [AllureSeverity(Major)]
    public async Task CourtCardShowsItsChecks()
    {
        await OpenAsync(PlaygroundUrl);
        await Expect(Page.Locator(StatusTitle)).ToBeVisibleAsync(new() { Timeout = 15_000 });

        // Schede del Playground 2.0 e, prima, linguette dei campetti.
        var security = Page.Locator(".qlp-court-card[data-area=security], .qlp-area[data-area=security]");
        await security.ClickAsync();

        await Expect(security).ToHaveAttributeAsync("aria-pressed", "true");
        await Expect(Page).ToHaveURLAsync(SecurityHash);
        await Expect(Page.Locator(CheckRow)).Not.ToHaveCountAsync(0);
        if (await Page.Locator(".qlp-detail").CountAsync() > 0)
        {
            // Il dettaglio è quello della Sicurezza e i controlli girano solo su Chrome: niente scelta dei dispositivi.
            await Expect(Page.Locator(".qlp-detail")).ToHaveAttributeAsync("data-court", "security");
            await Expect(Page.Locator(".qlp-device")).ToHaveCountAsync(0);
        }
    }

    [Test]
    [AllureName("I visitatori possono avviare i controlli")]
    [AllureLabel(NameEn, "Visitors can start the checks")]
    [AllureDescription("Il pulsante per i visitatori è presente: se manca, il token GitHub in WordPress non è configurato o è scaduto.")]
    [AllureSeverity(Blocker)]
    public async Task RunButtonIsAvailable()
    {
        await OpenAsync(PlaygroundUrl);

        // Non lo clicchiamo: questo test gira ogni ora e avvierebbe un'altra esecuzione all'infinito.
        // Verifichiamo solo che ci sia, in uno dei suoi stati possibili.
        await Expect(Page.GetByRole(AriaRole.Button, new()
            {
                NameRegex = RunOrBusy,
            }))
            .ToBeVisibleAsync(new() { Timeout = 15_000 });
    }
}
