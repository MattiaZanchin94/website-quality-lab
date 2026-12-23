using System.Text.RegularExpressions;
using Allure.Net.Commons;
using Allure.Net.Commons.Attributes;
using Microsoft.Playwright;

namespace QualityLab.Tests;

[TestFixture]
[Category("Functional")]
[Category("Smoke")]
[AllureFeature("Navigazione")]
[AllureLabel(FeatureEn, "Navigation")]
[AllureSeverity(Blocker)]
public partial class NavigationTests : QualityLabTest
{
    [GeneratedRegex(@"\S")]
    protected static partial Regex NonEmptyTitle { get; }

    // Le pagine raggiungibili dal menu principale, nell'ordine in cui compaiono sul sito, con:
    //   - la voce che le raggruppa e che va aperta prima (null se la pagina è al primo livello);
    //   - il titolo principale (H1) che la pagina deve mostrare;
    //   - il nome della voce nella versione inglese (/en/).
    // La Home non è una voce: ci porta il logo, controllato da LogoOpensHome.
    // È l'unico punto da aggiornare quando il menu cambia.
    private static readonly (string? Group, string Label, string Path, string Heading, string LabelEn)[] MainMenu =
    [
        (null, "Servizi", "/servizi/", "Un tester in più, solo quando serve.", "Services"),
        ("Progetti", "Playground", "/playground/", "Playground", "Playground"),
        ("Progetti", "Trova il bug", "/trova-il-bug/", "Trova il bug", "Find the bug"),
        ("Progetti", "Case study", "/laboratorio-sicurezza/", "Imparare la sicurezza provandola.", "Case study"),
        ("Progetti", "Siti web", "/siti-web/", "Tre siti veri, tre esigenze diverse.", "Websites"),
        ("Articoli", "Software testing", "/software-testing/", "Software testing", "Software testing"),
        ("Articoli", "Articoli tecnici", "/category/articoli-tecnici/", "Articoli tecnici", "Technical articles"),
        ("Chi sono", "Origini", "/origini/", "Origini", "Origins"),
        ("Chi sono", "Carriera", "/carriera/", "Carriera", "Career"),
    ];

    // [TestCaseSource] genera un test per ogni voce: stessa logica, dati diversi
    // (data-driven testing), con i dati presi dall'array invece che da tanti [TestCase].
    private static IEnumerable<TestCaseData> MenuItems() =>
        MainMenu.Select(item => new TestCaseData(item.Label, item.Path));

    [TestCaseSource(nameof(MenuItems))]
    public async Task MenuItemOpensExpectedPage(string menuLabel, string expectedPath)
    {
        // Il nome dipende dai dati, quindi lo impostiamo a runtime.
        AllureApi.SetTestName($"La voce di menu «{menuLabel}» porta alla pagina giusta");

        // Posizione nel menu (1 = Servizi): serve alla pagina Playground per mostrare le voci in quest'ordine.
        var index = Array.FindIndex(MainMenu, item => item.Label == menuLabel);
        AllureApi.AddLabel("order", (index + 1).ToString(CultureInfo.InvariantCulture));
        SetEnglishName($"The “{MainMenu[index].LabelEn}” menu item opens the right page");

        await OpenAsync(BaseUrl);

        // Il tema ha due menu (desktop e mobile): prendiamo solo i link visibili nell'header.
        var menuLink = VisibleHeaderLink(menuLabel);
        var group = MainMenu[index].Group;

        await RevealMenuLinkAsync(menuLink, group is null ? null : VisibleHeaderLink(group));
        await menuLink.ClickAsync();
        await SkipIfBlockedByBotProtectionAsync();

        // 1) Siamo sulla pagina giusta: indirizzo esatto e una scheda del browser con un titolo.
        //    Il testo del titolo lo decide la SEO (All in One SEO) e può cambiare: qui basta che ci sia.
        await Expect(Page).ToHaveURLAsync(BaseUrl + expectedPath);
        await Expect(Page).ToHaveTitleAsync(NonEmptyTitle);

        // 2) La pagina mostra davvero titolo e testo, come li vede il visitatore.
        await ExpectPageShowsContentAsync(MainMenu[index].Heading);
    }

    [Test]
    [AllureName("Il logo riporta alla Home")]
    [AllureLabel(NameEn, "The logo leads back to the home page")]
    public async Task LogoOpensHome()
    {
        await OpenAsync(BaseUrl + "/servizi/");

        await Page.Locator("header a[rel=home]").Filter(new() { Visible = true }).First.ClickAsync();
        await SkipIfBlockedByBotProtectionAsync();

        await Expect(Page).ToHaveURLAsync(BaseUrl + "/");
        await Expect(Page).ToHaveTitleAsync(NonEmptyTitle);
        await ExpectPageShowsContentAsync(HomeHeading);
    }

    private ILocator VisibleHeaderLink(string name) =>
        Page.Locator("header")
            .GetByRole(AriaRole.Link, new() { Name = name, Exact = true })
            .Filter(new() { Visible = true });

    /// <summary>
    /// Rende visibile una voce di menu come farebbe una persona: su smartphone e tablet in verticale
    /// apre prima il pulsante "Menu di navigazione"; poi, se la voce sta in un gruppo, apre il gruppo.
    /// </summary>
    /// <remarks>
    /// Subito dopo il caricamento l'hosting può far passare il browser dal suo controllo anti-bot
    /// automatico e ricaricare la pagina: il menu appena aperto si richiude, oppure il tocco arriva
    /// prima che la pagina sia pronta. Per questo aspettiamo la pagina vera prima di decidere e,
    /// se dopo un tocco la voce non compare, riproviamo (al massimo 3 volte).
    /// Un menu davvero rotto fa comunque fallire il test.
    /// </remarks>
    private async Task RevealMenuLinkAsync(ILocator menuLink, ILocator? groupLink)
    {
        var menuToggle = Page.Locator("header .navbar-toggle").Filter(new() { Visible = true });
        var firstLevel = groupLink ?? menuLink;

        const int attempts = 3;
        for (var attempt = 1; attempt <= attempts; attempt++)
        {
            // La pagina vera: la voce di primo livello (menu aperto) oppure il pulsante (menu chiuso).
            await Expect(firstLevel.Or(menuToggle).First).ToBeVisibleAsync(new() { Timeout = 20_000 });
            if (await menuLink.CountAsync() > 0) return;

            try
            {
                if (await firstLevel.CountAsync() == 0)
                {
                    await menuToggle.First.ClickAsync();
                    await Expect(firstLevel).ToBeVisibleAsync(new() { Timeout = 5_000 });
                }
                if (groupLink is not null) await groupLink.ClickAsync(new() { Timeout = 5_000 });
                await Expect(menuLink).ToBeVisibleAsync(new() { Timeout = 5_000 });
                return;
            }
            catch (Exception ex) when (attempt < attempts && ex is PlaywrightException or TimeoutException)
            {
                // La voce non è comparsa: si riprova dalla pagina com'è adesso.
            }
        }
    }
}
