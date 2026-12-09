using System.Net;
using System.Net.Http.Json;
using Microsoft.AspNetCore.Antiforgery;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.DataProtection;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Hosting.Server;
using Microsoft.AspNetCore.Hosting.Server.Features;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Options;
using PortfolioAPI.Security;

namespace PortfolioAPI.Tests;

public class CookieSecurityTests
{
    [Fact]
    public async Task WriteRequiresMatchingTokenAndCookie()
    {
        var builder = WebApplication.CreateBuilder();
        builder.Services.AddDataProtection().UseEphemeralDataProtectionProvider();
        builder.WebHost.UseUrls("http://127.0.0.1:0");
        builder.Services.AddPortfolioSecurity(development: true)
            .AddControllers().AddApplicationPart(typeof(CsrfProbeController).Assembly);
        await using var app = builder.Build();
        app.MapControllers();
        await app.StartAsync();
        try
        {
            var url = app.Services.GetRequiredService<IServer>().Features
                .Get<IServerAddressesFeature>()!.Addresses.Single();
            using var client = new HttpClient(new HttpClientHandler { UseCookies = true })
                { BaseAddress = new Uri(url) };
            Assert.Equal(HttpStatusCode.BadRequest, (await client.PostAsync("/csrf-probe", null)).StatusCode);
            var token = await client.GetFromJsonAsync<TokenResponse>("/csrf-probe");
            client.DefaultRequestHeaders.Add("X-CSRF-TOKEN", "invalid");
            Assert.Equal(HttpStatusCode.BadRequest, (await client.PostAsync("/csrf-probe", null)).StatusCode);
            client.DefaultRequestHeaders.Remove("X-CSRF-TOKEN");
            client.DefaultRequestHeaders.Add("X-CSRF-TOKEN", token!.Token);
            Assert.Equal(HttpStatusCode.OK, (await client.PostAsync("/csrf-probe", null)).StatusCode);
            using var withoutCookie = new HttpClient { BaseAddress = new Uri(url) };
            withoutCookie.DefaultRequestHeaders.Add("X-CSRF-TOKEN", token.Token);
            Assert.Equal(HttpStatusCode.BadRequest, (await withoutCookie.PostAsync("/csrf-probe", null)).StatusCode);
        }
        finally { await app.StopAsync(); }
    }

    [Fact]
    public void ProductionCookiesRequireHttpsAndAreHttpOnly()
    {
        var services = new ServiceCollection();
        services.AddLogging();
        services.AddPortfolioSecurity(development: false);
        using var provider = services.BuildServiceProvider();
        var auth = provider.GetRequiredService<IOptionsMonitor<CookieAuthenticationOptions>>()
            .Get(IdentityConstants.ApplicationScheme);
        var csrf = provider.GetRequiredService<IOptions<AntiforgeryOptions>>().Value;
        Assert.True(auth.Cookie.HttpOnly);
        Assert.Equal(CookieSecurePolicy.Always, auth.Cookie.SecurePolicy);
        Assert.True(csrf.Cookie.HttpOnly);
        Assert.Equal(CookieSecurePolicy.Always, csrf.Cookie.SecurePolicy);
    }

    public record TokenResponse(string Token);
}

[ApiController]
[Route("csrf-probe")]
public class CsrfProbeController : ControllerBase
{
    [HttpGet]
    public IActionResult Token([FromServices] IAntiforgery antiforgery) =>
        Ok(new { token = antiforgery.GetAndStoreTokens(HttpContext).RequestToken });
    [HttpPost]
    public IActionResult Write() => Ok();
}
