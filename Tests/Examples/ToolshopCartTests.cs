using System.Globalization;
using System.Text.RegularExpressions;
using Microsoft.Playwright;
using Microsoft.Playwright.NUnit;
using NUnit.Framework;

namespace QualityLab.Tests.Examples;

/// <summary>
/// Esempio per il portfolio: un test automatico su "Practice Software Testing - Toolshop",
/// un negozio online creato apposta per esercitarsi, nella versione con bug messi di proposito.
/// Non riguarda mattiazanchin.com: è [Explicit], quindi non gira con gli altri test né in CI.
/// Si lancia a mano con:
///   dotnet test --filter "FullyQualifiedName~ToolshopCartTests"
/// Video e trace finiscono nella cartella indicata da QLP_RECORD (se manca: artifacts/toolshop).
/// </summary>
[Explicit("Esempio su un sito esterno di prova: solo a mano.")]
public partial class ToolshopCartTests : PageTest
{
    private const string Shop = "https://with-bugs.practicesoftwaretesting.com";

    private static string OutputDir =>
        Path.GetFullPath(Environment.GetEnvironmentVariable("QLP_RECORD") is { Length: > 0 } d ? d : "artifacts/toolshop");

    public override BrowserNewContextOptions ContextOptions() => new()
    {
        Locale = "en-GB",
        ViewportSize = new() { Width = 1280, Height = 800 },
        RecordVideoDir = Path.Combine(OutputDir, "video"),
        RecordVideoSize = new() { Width = 1280, Height = 800 },
    };

    [SetUp]
    public async Task StartRecording() =>
        await Context.Tracing.StartAsync(new() { Title = "Totale della riga nel carrello", Screenshots = true, Snapshots = true, Sources = true });

    [TearDown]
    public async Task SaveRecording()
    {
        await Context.Tracing.StopAsync(new() { Path = Path.Combine(OutputDir, "trace.zip") });
        // Il video si chiude solo con il contesto: lo chiudiamo qui e aspettiamo che sia scritto per intero,
        // altrimenti il processo dei test può terminare prima e lasciare un file troncato.
        var video = Page.Video;
        await Context.CloseAsync();
        if (video is not null) await video.SaveAsAsync(Path.Combine(OutputDir, "video.webm"));
    }

    [GeneratedRegex(@"[\d.]+")]
    private static partial Regex Amount { get; }

    private static decimal Money(string text) => decimal.Parse(Amount.Match(text).Value, CultureInfo.InvariantCulture);

    [Test]
    public async Task CartLineTotalIsPriceTimesQuantity()
    {
        const int quantity = 3;

        await Context.Tracing.GroupAsync("Apro il negozio e scelgo un prodotto");
        await Page.GotoAsync(Shop);
        await Page.Locator("[data-test=product-name]", new() { HasText = "Combination Pliers" }).First.ClickAsync();
        await Expect(Page.Locator("[data-test=product-name]")).ToHaveTextAsync("Combination Pliers");
        var unitPrice = Money(await Page.Locator("[data-test=unit-price]").InnerTextAsync());
        await Context.Tracing.GroupEndAsync();

        await Context.Tracing.GroupAsync("Lo aggiungo al carrello");
        await Page.Locator("[data-test=add-to-cart]").ClickAsync();
        await Expect(Page.Locator("[data-test=cart-quantity]")).ToHaveTextAsync("1");
        await Page.Locator("[data-test=nav-cart]").ClickAsync();
        await Expect(Page.Locator("[data-test=product-title]")).ToContainTextAsync("Combination Pliers");
        await Context.Tracing.GroupEndAsync();

        await Context.Tracing.GroupAsync($"Porto la quantità a {quantity}");
        var qty = Page.Locator("[data-test=product-quantity]");
        await qty.FillAsync(quantity.ToString(CultureInfo.InvariantCulture));
        await qty.PressAsync("Tab");
        var expected = (unitPrice * quantity).ToString("0.00", CultureInfo.InvariantCulture);
        // Il totale del carrello si aggiorna: il carrello ha registrato la nuova quantità.
        await Expect(Page.Locator("[data-test=cart-total]")).ToHaveTextAsync($"${expected}");
        await Context.Tracing.GroupEndAsync();

        await Context.Tracing.GroupAsync("Controllo il totale della riga");
        // Il totale della riga deve essere prezzo × quantità, come il totale del carrello.
        await Expect(Page.Locator("[data-test=line-price]")).ToHaveTextAsync($"${expected}", new() { Timeout = 5000 });
        await Context.Tracing.GroupEndAsync();
    }
}
