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
    // Anche «Non verificabile al momento»: sui dispositivi la cui ultima partita è stata fermata dall'anti-bot
    // (es. Android e Galaxy Fold) il Playground lo dice, ed è il comportamento giusto, non un errore della pagina.
    [GeneratedRegex("Sito operativo|Problemi rilevati|Non verificabile al momento")]
    protected static partial Regex StatusIt { get; }
    [GeneratedRegex(@"\d+/\d+")]
    protected static partial Regex Score { get; }
    [GeneratedRegex("Site operational|Issues detected|Can't be verified right now")]
    protected static partial Regex StatusEn { get; }
    [GeneratedRegex("^The ")]
    protected static partial Regex EnglishName { get; }
    // "Palla a due" è il testo del Playground a tema basket; "Avvia i controlli" quello precedente,
    // accettato finché sul sito non è pubblicata la nuova versione del plugin.
    [GeneratedRegex("(Palla a due|Avvia i controlli) su Firefox|Pulizia del parquet|Partita in corso")]
    protected static partial Regex RunOnFirefoxOrBusy { get; }
    [GeneratedRegex("^Blocker")]
    protected static partial Regex BlockerButton { get; }
    [GeneratedRegex("Palla a due|Avvia i controlli (ora|su )|Pulizia del parquet|Partita in corso")]
    protected static partial Regex RunOrBusy { get; }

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
        await Expect(Page.Locator(".qlp-pill"))
            .ToHaveTextAsync(StatusIt, new() { Timeout = 15_000 });

        // Es. "8/9" accanto a "controlli superati".
        await Expect(Page.Locator(".qlp-stat").Filter(new() { HasText = "controlli superati" }))
            .ToContainTextAsync(Score);

        await Expect(Page.Locator(".qlp-tests li")).Not.ToHaveCountAsync(0);
    }

    [Test]
    [AllureName("La pagina Playground è disponibile anche in inglese")]
    [AllureLabel(NameEn, "The Playground page is also available in English")]
    [AllureDescription("Nella versione /en/ del sito, stato, statistiche e nomi dei controlli sono in inglese.")]
    [AllureSeverity(Major)]
    public async Task PlaygroundIsTranslatedToEnglish()
    {
        await OpenAsync(BaseUrl + "/en/playground/");

        await Expect(Page.Locator(".qlp-pill"))
            .ToHaveTextAsync(StatusEn, new() { Timeout = 15_000 });

        await Expect(Page.Locator(".qlp-stat").Filter(new() { HasText = "checks passed" }))
            .ToContainTextAsync(Score);

        // Anche i nomi dei controlli devono essere in inglese, non solo le etichette.
        await Expect(Page.Locator(".qlp-name").First).ToHaveTextAsync(EnglishName);
    }

    [Test]
    [AllureName("Si possono vedere i risultati di un singolo browser")]
    [AllureLabel(NameEn, "Results can be viewed for a single browser")]
    [AllureDescription("Selezionando la scheda di un browser, la pagina mostra solo i risultati di quel browser.")]
    [AllureSeverity(Major)]
    public async Task BrowserTabShowsSingleBrowserResults()
    {
        await OpenAsync(PlaygroundUrl);

        // Da smartphone e tablet la pagina apre la sezione dei dispositivi: passiamo a quella per computer.
        await Page.Locator(".qlp-section[data-section=desktop]").ClickAsync(new() { Timeout = 15_000 });

        var firefoxTab = Page.GetByRole(AriaRole.Tab, new() { Name = "Firefox" });
        await firefoxTab.ClickAsync(new() { Timeout = 15_000 });

        await Expect(firefoxTab).ToHaveAttributeAsync("aria-selected", "true");
        // Nella scheda di un solo browser spariscono i badge degli altri browser...
        await Expect(Page.Locator(".qlp-browsers")).ToHaveCountAsync(0);
        // ...e il pulsante avvia i controlli solo su quel browser.
        await Expect(Page.GetByRole(AriaRole.Button, new()
            {
                // Stati possibili: libero, pausa tra due partite ("pulizia del parquet"), partita in corso.
                NameRegex = RunOnFirefoxOrBusy,
            }))
            .ToBeVisibleAsync();
    }

    [Test]
    [AllureName("Si possono filtrare i controlli per priorità")]
    [AllureLabel(NameEn, "Checks can be filtered by priority")]
    [AllureDescription("Con il filtro \"Blocker\" la pagina mostra solo i controlli Blocker.")]
    [AllureSeverity(Major)]
    public async Task PriorityFilterShowsOnlySelectedChecks()
    {
        await OpenAsync(PlaygroundUrl);

        // Il nome del pulsante contiene anche il conteggio, es. "Blocker 9": cerchiamo quello che inizia con "Blocker".
        var blockerFilter = Page.Locator(".qlp-filter").GetByRole(AriaRole.Button, new() { NameRegex = BlockerButton });
        await blockerFilter.ClickAsync(new() { Timeout = 15_000 });

        await Expect(blockerFilter).ToHaveAttributeAsync("aria-pressed", "true");
        var list = Page.Locator(".qlp-tests");
        await Expect(list.Locator(".qlp-prio-blocker")).Not.ToHaveCountAsync(0);
        await Expect(list.Locator(".qlp-prio-major")).ToHaveCountAsync(0);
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
        // Verifichiamo solo che ci sia, in uno dei suoi stati possibili. Da smartphone e tablet
        // la pagina apre il proprio dispositivo, es. "Palla a due su iPhone".
        await Expect(Page.GetByRole(AriaRole.Button, new()
            {
                NameRegex = RunOrBusy,
            }))
            .ToBeVisibleAsync(new() { Timeout = 15_000 });
    }
}
