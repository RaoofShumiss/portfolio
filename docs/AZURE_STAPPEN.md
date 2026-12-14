# Azure-inrichting voor Portfolio

De workflow publiceert de website en de API naar Azure Container Apps Express. De database draait op Azure SQL.

## Bestaande resources

Hergebruik `rg-portfolio`, ACR `raoofportfolioacr` (Basic, Germany West Central) en SQL-server `raoof-portfolio-sql.database.windows.net`, database `PortfolioDb` (Denmark East). Kopieer de volledige ACR Login server uit Overview, inclusief gegenereerde suffix. Kies voor nieuwe resources een toegestane regio. Maak geen tweede registry of database.

De apps `portfolio-web` en `portfolio-api` delen de Express-omgeving `portfolio-env` in Italy North. Met interne ingress kreeg Nginx bij een verzoek aan de API een 404, terwijl beide apps gezond waren. [Express ondersteunt geen interne service discovery](https://learn.microsoft.com/en-us/azure/container-apps/express-overview). Daarom gebruikt de workflow voor beide apps externe HTTPS-ingress met doelpoort 8080 en staat Allow insecure connections uit. Dit wijkt af van de interne API uit de les.

Koppel de user-assigned managed identity `id-portfolio` aan beide apps. Geef deze identiteit AcrPull op de registry en gebruik haar voor het ophalen van images. Houd ACR admin uit.

## SQL en migrations

De API gaf geen uitgaande IP-adressen terug. Daarom staat naast het beheer-IP ook de firewallregel `AllowAzureServices` aan. Die laat ook verbindingen uit andere Azure-abonnementen toe. SQL-authenticatie blijft vereist. Maak op de API het secret `db-conn`:

```text
Server=tcp:raoof-portfolio-sql.database.windows.net,1433;Database=PortfolioDb;User ID=portfolioadmin;Password=<eigen wachtwoord>;Encrypt=True;TrustServerCertificate=False;Connection Timeout=60
```

Gebruik de handmatige migrationroute die de les expliciet toestaat. De eerste migrations zijn eerder handmatig toegepast. Voor nieuwe migrations: stel op je laptop tijdelijk `ConnectionStrings__DefaultConnection` in, zonder het wachtwoord in Git te zetten, en voer vanuit de projectroot uit:

```powershell
.\.tools\dotnet-ef.exe database update --project PortfolioAPI/PortfolioAPI/PortfolioAPI.csproj --context AppDbContext
```

Dit gebruikt de lokaal aanwezige EF-tool. Op een andere laptop is een passende EF 10-tool nodig. Verwijder daarna de tijdelijke variabele en beheerfirewallregel. Geen migration bundle of DB-secret in GitHub nodig. De API controleert bij starten ook op ontbrekende migrations en maakt de rollen; de huidige runtimeaccount heeft hiervoor schemarechten nodig.

De workflow stelt bij het publiceren van de API de volgende variabelen in:

| Naam | Waarde |
| --- | --- |
| ASPNETCORE_ENVIRONMENT | Production |
| ASPNETCORE_HTTP_PORTS | 8080 |
| ConnectionStrings__DefaultConnection | `secretref:db-conn` |
| ASPNETCORE_FORWARDEDHEADERS_ENABLED | true |

Azure beëindigt HTTPS vóór de container en overschrijft de header `X-Forwarded-Proto`. ASP.NET Core gebruikt die header om HTTPS te herkennen. De API is rechtstreeks bereikbaar. De API controleert daarom zelf de gebruikersrol bij het wijzigen van projecten en blogs en valideert het CSRF-token bij schrijfacties.

## GitHub OIDC

Maak de GitHub-environment `azure` en beperk deployments tot `main`. Maak in Azure de user-assigned managed identity `id-github-portfolio` met een federated credential voor `RaoofShumiss/portfolio` en environment `azure`. Geef deze identiteit Contributor op `rg-portfolio` en AcrPush op de ACR.

Environment variables in GitHub environment azure:

| Naam | Waarde |
| --- | --- |
| AZURE_CLIENT_ID | Client ID van `id-github-portfolio` |
| AZURE_TENANT_ID | Directory/tenant ID |
| AZURE_SUBSCRIPTION_ID | Subscription ID |
| RESOURCE_GROUP | rg-portfolio |
| ACR_NAME | raoofportfolioacr |
| ACR_LOGIN_SERVER | Exacte Login server uit ACR Overview |
| API_APP | Werkelijke naam van API Container App |
| WEB_APP | Werkelijke naam van web Container App |

Zet pas als alles klaarstaat de repository variable `ENABLE_AZURE_DEPLOYMENT` op `true`. Verify blijft zonder Azure werken. Alleen main mag na geslaagde verify publiceren. Images worden getagd met de commit-SHA. Publish en deploy gebruiken environment azure en OIDC.

## Proxy en beveiliging

React stuurt verzoeken naar dezelfde host als de website. Nginx stuurt `/api` en `/auth` door naar `API_ORIGIN`. Lokaal is dit `http://api:8080`. In Azure vraagt de workflow het publieke HTTPS-adres van de API op. Nginx controleert de certificaatketen. React-routes gebruiken index.html als fallback.

React vraagt voor iedere schrijfactie een token via GET /auth/csrf en stuurt X-CSRF-TOKEN. De API valideert onveilige controllerrequests, inclusief register/login/logout. Cookies zijn HttpOnly, in Production ook Secure. Live HTTPS, cookieflags en geweigerde CSRF-requests moeten nog worden gecontroleerd. Data Protection-sleutels zijn niet persistent: na een containervervanging kan opnieuw inloggen nodig zijn. Databasegegevens blijven bestaan.

## Bewijs en tweede release

Controleer online registratie/login/logout, Gast/Editor/Admin, lijsten/details/CRUD voor projecten en blogs, directe detailrefresh en ontbrekende/ongeldige CSRF-token (400). De workflow toont de publieke URL; voer deze functionele controles zelf uit.

Maak een item, bewaar URL/screenshot, wijzig zichtbare tekst en publiceer opnieuw. Bewaar beide succesvolle runlinks met commits en bewijs dat het item blijft bestaan. Voeg de publieke URL, scenarioresultaten, architectuur en twee ontwerpkeuzes toe aan de PDF. Beschrijf werkelijk AI-gebruik, bronnen, feedback en uren per LU. Vul resultaten pas in na uitvoering.

## Bronnen

- Les 11/12 en Eenmalige Azure-inrichting: handmatige migrations en eigen databaseprovider zijn toegestaan.
- https://learn.microsoft.com/en-us/azure/container-apps/ingress-how-to
- https://learn.microsoft.com/en-us/aspnet/core/security/anti-request-forgery?view=aspnetcore-10.0
