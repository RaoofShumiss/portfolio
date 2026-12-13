# Azure-inrichting voor Portfolio

De workflow is voorbereid; een live deployment moet nog worden uitgevoerd en gecontroleerd. Volg de eenmalige inrichting uit les 11/12 met SQL Server als eigen databaseprovider.

## Bestaande resources

Hergebruik `rg-portfolio`, ACR `raoofportfolioacr` (Basic, Germany West Central) en SQL-server `raoof-portfolio-sql.database.windows.net`, database `PortfolioDb` (Denmark East). Kopieer de volledige ACR Login server uit Overview, inclusief gegenereerde suffix. Kies voor nieuwe resources een toegestane regio. Maak geen tweede registry of database.

Maak één gezamenlijke Consumption Container Apps environment, API met interne ingress en web met publieke HTTPS-ingress. Gebruik bij de eerste creatie de publieke quickstart-image met de daarbij passende poort. De workflow stelt daarna 8080 in. Beide apps: single revision, maximaal één replica, Allow insecure connections uit. Minimum nul kan een koude start geven. Gebruik geen Express environment met onverenigbare Azure Monitor-configuratie.

Geef iedere app een managed identity met AcrPull op de registry en configureer die identity voor het ophalen van images. Houd ACR admin uit.

## SQL en migrations

Beperk de SQL-firewall tot je eigen beheer-IP en de uitgaande IP-adressen van de API. Geen regel voor alle internetadressen. Maak op de API het secret `portfolio-db`:

```text
Server=tcp:raoof-portfolio-sql.database.windows.net,1433;Database=PortfolioDb;User ID=portfolioadmin;Password=<eigen wachtwoord>;Encrypt=True;TrustServerCertificate=False;Connection Timeout=60
```

Gebruik de handmatige migrationroute die de les expliciet toestaat. De eerste migrations zijn eerder handmatig toegepast. Voor nieuwe migrations: stel op je laptop tijdelijk `ConnectionStrings__DefaultConnection` in, zonder het wachtwoord in Git te zetten, en voer vanuit de projectroot uit:

```powershell
.\.tools\dotnet-ef.exe database update --project PortfolioAPI/PortfolioAPI/PortfolioAPI.csproj --context AppDbContext
```

Dit gebruikt de lokaal aanwezige EF-tool. Op een andere laptop is een passende EF 10-tool nodig. Verwijder daarna de tijdelijke variabele en beheerfirewallregel. Geen migration bundle of DB-secret in GitHub nodig. De API controleert bij starten ook op ontbrekende migrations en maakt de rollen; de huidige runtimeaccount heeft hiervoor schemarechten nodig.

Stel eenmalig in de API Container App deze environment variables in, zoals in de les:

| Naam | Waarde |
| --- | --- |
| ASPNETCORE_ENVIRONMENT | Production |
| ASPNETCORE_HTTP_PORTS | 8080 |
| ConnectionStrings__DefaultConnection | Secret reference naar portfolio-db |
| ASPNETCORE_FORWARDEDHEADERS_ENABLED | true |

De workflow werkt daarna alleen images, ingress-poorten en het API-adres voor de frontend bij. `ASPNETCORE_FORWARDEDHEADERS_ENABLED=true` is uitsluitend bedoeld voor deze vertrouwde proxyopstelling met interne API-ingress. Maak de API niet publiek.

## GitHub OIDC

Maak environment `azure`, beperk deployment tot main. Maak volgens de les een Entra-appregistratie/service principal met federated credential voor jouw repository en environment azure. Contributor op rg-portfolio, AcrPush op de ACR. Als schoolrechten ontbreken, volg de ondersteuningsprocedure van de opleiding.

Environment variables in GitHub environment azure:

| Naam | Waarde |
| --- | --- |
| AZURE_CLIENT_ID | Application/client ID |
| AZURE_TENANT_ID | Directory/tenant ID |
| AZURE_SUBSCRIPTION_ID | Subscription ID |
| RESOURCE_GROUP | rg-portfolio |
| ACR_NAME | raoofportfolioacr |
| ACR_LOGIN_SERVER | Exacte Login server uit ACR Overview |
| API_APP | Werkelijke naam van API Container App |
| WEB_APP | Werkelijke naam van web Container App |

Zet pas als alles klaarstaat de repository variable `ENABLE_AZURE_DEPLOYMENT` op `true`. Verify blijft zonder Azure werken. Alleen main mag na geslaagde verify publiceren. Images worden getagd met de commit-SHA. Publish en deploy gebruiken environment azure en OIDC.

## Proxy en beveiliging

Frontend/nginx.conf is een runtime-template: alleen API_ORIGIN wordt vervangen. Lokaal is dit http://api:8080, op Azure de interne HTTPS-hostnaam die de workflow opvraagt. React-routes gebruiken index.html als fallback.

React vraagt voor iedere schrijfactie een token via GET /auth/csrf en stuurt X-CSRF-TOKEN. De API valideert onveilige controllerrequests, inclusief register/login/logout. Cookies zijn HttpOnly, in Production ook Secure. Live HTTPS, cookieflags en geweigerde CSRF-requests moeten nog worden gecontroleerd. Data Protection-sleutels zijn niet persistent: na een containervervanging kan opnieuw inloggen nodig zijn. Databasegegevens blijven bestaan.

## Bewijs en tweede release

Controleer online registratie/login/logout, Gast/Editor/Admin, lijsten/details/CRUD voor projecten en blogs, directe detailrefresh en ontbrekende/ongeldige CSRF-token (400). De workflow toont de publieke URL; voer deze functionele controles zelf uit.

Maak een item, bewaar URL/screenshot, wijzig zichtbare tekst en publiceer opnieuw. Bewaar beide succesvolle runlinks met commits en bewijs dat het item blijft bestaan. Voeg de publieke URL, scenarioresultaten, architectuur en twee ontwerpkeuzes toe aan de PDF. Beschrijf werkelijk AI-gebruik, bronnen, feedback en uren per LU. Vul resultaten pas in na uitvoering.

## Bronnen

- Les 11/12 en Eenmalige Azure-inrichting: handmatige migrations en eigen databaseprovider zijn toegestaan.
- https://learn.microsoft.com/en-us/azure/container-apps/ingress-how-to
- https://learn.microsoft.com/en-us/aspnet/core/security/anti-request-forgery?view=aspnetcore-10.0
