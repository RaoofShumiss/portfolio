# Raoof Portfolio — opdracht 5

React met Vite gebruikt de bestaande ASP.NET Core-API en SQL Server. Projecten en blogposts komen uit de database. De HTML-bestanden in de hoofdmap zijn het eerdere portfolio; de nieuwe app staat in `Frontend`.

## Lokaal starten

Benodigd: Node.js 22.12 of nieuwer met npm, .NET 10 SDK en SQL Server Express.

1. Start SQL Server Express (`SQLEXPRESS`). De connection string in `PortfolioAPI/PortfolioAPI/appsettings.json` gebruikt Windows-authenticatie en database `PortfolioDb`. Pas de servernaam aan als jouw instance anders heet. De API past bij starten de bestaande migrations toe en maakt de rollen Gast, Editor en Admin aan.
2. Open een terminal in de hoofdmap van deze repository:

   ```powershell
   cd PortfolioAPI/PortfolioAPI
   dotnet run --launch-profile https
   ```

   API: `https://localhost:7225`. Swagger: `https://localhost:7225/swagger`.

3. Open een tweede terminal in de hoofdmap:

   ```powershell
   cd Frontend
   npm install
   npm run dev
   ```

   Open de lokale URL uit Vite, normaal `http://localhost:5173`.

Vite stuurt `/api` en `/auth` door naar `https://localhost:7225`. Deze paden sluiten aan bij de bestaande controllers. Bij een andere backendpoort pas je de twee targets in `Frontend/vite.config.js` aan. `secure: false` is alleen voor het lokale ontwikkelcertificaat. De browser stuurt Identity-cookies mee met `credentials: 'include'`.

## Accounts en rollen

Registreer via React en log daarna in. Nieuwe accounts krijgen altijd Gast. Registratie geeft geen keuze voor een hogere rol. Gebruik voor lokale controles aparte accounts voor Gast, Editor en Admin en kies zelf wachtwoorden; zet die niet in Git.

Om een testaccount Editor of Admin te maken, open je `PortfolioAPI/scripts/SetUserRole.sql` in SQL Server Management Studio. Kies `PortfolioDb`, vul het geregistreerde e-mailadres en de gewenste rol in en voer het script uit. Log daarna uit en opnieuw in. Het bestaande script kan de rol ook terugzetten naar Gast.

| Gebruiker | Lezen | Toevoegen, wijzigen en verwijderen |
| --- | --- | --- |
| Niet ingelogd | Ja | Nee, API geeft 401 |
| Gast | Ja | Nee, API geeft 403 |
| Editor | Ja | Ja |
| Admin | Ja | Ja |

`GET /auth/me` geeft het e-mailadres en de rollen van de huidige gebruiker. `AuthContext` vraagt deze route ook na herladen op. `POST /auth/logout` beëindigt de sessie. De React-knoppen gebruiken `canEdit`; de API controleert onafhankelijk daarvan de bestaande `CanEdit`-policy.

## Opbouw volgens les 9 en 10

| Bestand of map | Verantwoordelijkheid |
| --- | --- |
| `Frontend/src/main.jsx` | StrictMode, BrowserRouter en AuthProvider |
| `Frontend/src/App.jsx` | Navigatie en routes, inclusief onbekende routes |
| `Frontend/src/pages/ProjectsPage.jsx` en `BlogsPage.jsx` | Lijst, schermstatus en CRUD-acties |
| `Frontend/src/pages/ProjectPage.jsx` en `BlogPage.jsx` | Detail ophalen met useParams en useEffect |
| `Frontend/src/components` | Kaarten met props en formulieren met useState en callbacks |
| `Frontend/src/api/client.js` | Gedeelde fetch-aanroep en HTTP-fouten |
| `Frontend/src/api/projects.js` en `blogs.js` | GET, POST, PUT en DELETE |
| `Frontend/src/api/auth.js` en `auth/AuthContext.jsx` | Aanmelden, afmelden en gedeelde gebruiker |

De routes zijn `/projects`, `/projects/:projectId`, `/blogs`, `/blogs/:blogId`, `/login` en `/register`. De homepage bevat de introductie uit het bestaande portfolio.

De lijsten tonen loading, empty, success of error. Details behandelen ook 404. Een AbortController in useEffect annuleert een vorig verzoek bij vertrek of een ander id, zoals in les 9. `editing` is undefined voor een gesloten formulier, null voor toevoegen en een object voor wijzigen, zoals in MovieLab. De formulieren gebruiken labels, HTML-validatie en een korte eigen invoercontrole. De API blijft DTO-validatie uitvoeren. Verwijderen vraagt `window.confirm`; busy voorkomt dubbele klikken tijdens opslaan of verwijderen.

De enige toegevoegde frontenddependency is `react-router`. Er zijn geen extra formulier-, state-, styling- of API-bibliotheken toegevoegd.

## Eén leesverzoek en één schrijfactie

```text
ProjectsPage → getProjects → apiRequest → GET /api/projects
    → ProjectsController → ProjectService → AppDbContext → SQL Server
    → JSON-response → setProjects → ProjectCard via props

ProjectForm → onSave → saveProject → createProject → apiRequest
    → POST /api/projects met JSON en Identity-cookie
    → Identity herkent de gebruiker (UseAuthentication)
    → CanEdit controleert Editor/Admin (UseAuthorization)
    → DTO-validatie → ProjectsController → ProjectService
    → AppDbContext.SaveChangesAsync → SQL Server
    → 201 Created → opnieuw GET → bijgewerkte lijst en succesmelding
```

Blogposts volgen dezelfde route via BlogsController en BlogService. PUT wijzigt een bestaand id en geeft hier 200 met JSON terug; DELETE geeft 204 zonder body. Dit sluit aan op de bestaande backend, ook waar het MovieLab-voorbeeld een andere response gebruikt.

## Controleren en bewijs verzamelen

Vanuit `Frontend`:

```powershell
npm run build
```

Vanuit `PortfolioAPI` (stop de API wanneer een build het uitvoerbestand vergrendelt):

```powershell
dotnet test PortfolioAPI.slnx
```

De bestaande suite bevat 20 controller-unit-tests met handgemaakte mocks. Deze tests bewijzen niet de browserflow, cookies of SQL-opslag; controleer die afzonderlijk.

Gecontroleerd tijdens deze implementatie (3 december 2026): `npm run build` geslaagd; `dotnet test PortfolioAPI.slnx` 20 geslaagd, 0 mislukt, 0 overgeslagen. In de browser zijn de bestaande lijsten en details, onbekende ids/routes, registratie als Gast, login, herladen, verborgen beheerknoppen voor Gast en logout gecontroleerd. Zonder login geven `/auth/me` en POST naar beide inhoudstypen 401. CRUD vanuit React is voor projecten en blogposts als Editor uitgevoerd; na herladen waren toevoegingen en wijzigingen bewaard en verwijderde tests verdwenen. Annuleren van de verwijderbevestiging en de foutmelding bij een gestopte API zijn ook gecontroleerd. De Admin-flow en een rechtstreekse 403-controle als Gast zijn nog niet afgerond. Het tijdelijke testaccount is teruggezet naar Gast. De .NET-restore gaf bestaande NU1902/NU1903-waarschuwingen voor de transitieve package System.Security.Cryptography.Pkcs 9.0.11; de tests slagen. Backendpackages zijn in deze opdracht niet gewijzigd.

Volg voor de screenshots deze volgorde:

1. Open projecten en blogposts zonder aanmelding en klik door naar hun details. Open ook `/projects/2147483647`, `/blogs/2147483647` en een onbekende React-route. Een mislukte aanvraag kun je zien door de API tijdelijk te stoppen en een lijst te openen. Een lege lijst hoeft niet door bestaande gegevens te verwijderen getest te worden; gebruik daarvoor zo nodig een aparte lege testdatabase.
2. Registreer een Gast, log in, herlaad en log uit. Open DevTools → Network → Fetch/XHR om `/auth/me` en de GET-responses aan te wijzen.
3. Test vanuit de DevTools-console onderstaande aanvraag eerst zonder aanmelding (401), daarna als Gast (403). Dit is een test van de bestaande beveiligde route; bij deze twee rollen wordt niets toegevoegd:

   ```javascript
   fetch('/api/blogs', {
     method: 'POST',
     credentials: 'include',
     headers: { 'Content-Type': 'application/json' },
     body: JSON.stringify({
       titel: 'Rechtencontrole',
       inhoud: 'Deze aanvraag moet geweigerd worden.',
       publicatiedatum: '2026-12-03T00:00:00'
     })
   }).then(response => console.log(response.status));
   ```

4. Log in als Editor. Voeg via React een herkenbaar testproject en een testblogpost toe, herlaad, wijzig beide en herlaad opnieuw. Controleer dat de gegevens bewaard zijn. Test ongeldige invoer, Annuleren en het annuleren van de verwijderbevestiging. Verwijder vervolgens alleen je tests en controleer na herladen dat ze weg zijn.
5. Herhaal de schrijfacties met een Admin-account. Controleer in Network de methodes, request-body en HTTP-status. Beheerknoppen mogen bij Gast en zonder aanmelding niet zichtbaar zijn.
6. Voeg de build- en testuitvoer toe aan het bewijs, samen met het bovenstaande schema en een korte eigen toelichting.

Brightspace vraagt één PDF met naam, studentnummer, klas, datum, repositorylink en screenshots. Repository: https://github.com/RaoofShumiss/portfolio. Controleer zelf dat de docent toegang heeft. Boulder vraagt het ingevulde proces-/ontwikkelingsverslag met echte uren per LU, bronnen, AI-gebruik en ontvangen/verwerkte feedback. De opdracht vraagt minimaal 6 commits verspreid over minimaal 3 weken; deze geschiedenis moet het werkelijke verloop weerspiegelen.

## Cookies en CSRF vóór deployment

De lokale koppeling gebruikt Identity-cookies. Wachtwoorden en sleutels worden niet in frontendbestanden of localStorage opgeslagen. Vóór publicatie moeten HTTPS, Secure/HttpOnly/SameSite, de definitieve frontend/API-adressen en eventuele CORS-instellingen worden gecontroleerd. Voor schrijfacties met cookies moet CSRF-bescherming worden ingericht en getest. De lokale Vite-proxy is geen productieconfiguratie; deze opdracht publiceert de app niet.

## Bronnen en AI-gebruik

De implementatie volgt les 9 (componenten, props, state, useEffect, AbortController en React Router) en les 10 (MovieLab-formulieren, CRUD, API-bestanden, AuthContext, Identity-cookies en rollen), toegepast op de bestaande DTOs en routes.

Codex heeft op verzoek de React-code geschreven, `/auth/me` toegevoegd, de loginresponse geschikt gemaakt voor de JSON-client en deze README opgesteld. Codex heeft ook build/tests en lokale controles uitgevoerd. Dit is AI-gegenereerde code en moet als zodanig per bewijsstuk worden vermeld. De student moet zelf de code nalopen, de scenario's herhalen en de werking kunnen uitleggen. Eigen controlemomenten, uren, feedback en de instelling voor AI-codeaanvulling zijn niet door Codex vastgesteld en mogen niet als voltooid worden ingevuld.

