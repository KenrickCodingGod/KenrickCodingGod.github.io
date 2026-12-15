
# WPFW Opdracht 5 - Portfolio API en React

Deze applicatie bestaat uit een React-frontend en een ASP.NET Core Web API met een Azure SQL-database.

## Techniek

- Frontend: React, Vite en React Router
- Backend: ASP.NET Core (.NET 10)
- Database: Azure SQL en Entity Framework Core
- Authenticatie: ASP.NET Core Identity met cookies
- Rollen: Gast, Editor en Admin
- Tests: xUnit en EF Core InMemory

## Projectstructuur

- frontend/src/App.jsx: pagina's, routes en loginstatus
- frontend/src/api/: communicatie met de API
- frontend/src/components/ManageContent.jsx: CRUD-formulieren
- backend/Controllers/: HTTP-endpoints
- backend/Services/: CRUD-logica
- backend/DTOs/: request- en responseobjecten
- backend/Data/: databasecontexten
- backend/Security/RoleSeeder.cs: rollen initialiseren
- PortfolioApi.Tests/: HTTP-tests en servicetests

## Applicatie starten

Vereisten: .NET 10 SDK, Node.js, npm en toegang tot de Azure SQL-database.

De databaseverbinding wordt lokaal ingesteld met .NET User Secrets.

Ga naar de backendmap:

    cd backend

Stel de connectionstring in als dat nog niet gedaan is:

    dotnet user-secrets set "ConnectionStrings:PortfolioDatabase" "JOUW_CONNECTIONSTRING"

Start de backend:

    ASPNETCORE_ENVIRONMENT=Development dotnet run --urls http://localhost:5050

Swagger:

    http://localhost:5050/swagger

Open een tweede terminal vanuit de hoofdmap:

    cd frontend
    npm ci
    npm run dev

Frontend:

    http://localhost:5173

Vite stuurt API-verzoeken naar de backend op poort 5050.

## Authenticatie en rollen

Bij registratie krijgt iedere nieuwe gebruiker de rol Gast.

Gast kan projecten en blogposts bekijken, maar niet wijzigen.

Editor en Admin kunnen projecten en blogposts toevoegen, wijzigen en verwijderen.

De API gebruikt de centrale authorization policy CanManageContent.

De RoleSeeder maakt de rollen Gast, Editor en Admin aan als ze ontbreken.

Editor- en Admin-rollen worden apart toegekend via het lokale gebruikersbeheer of de database. Na een rolwijziging moet de gebruiker opnieuw inloggen.

## API-endpoints

Voor Projects en Blogposts:

- GET: alle gegevens ophalen
- GET op ID: één item ophalen
- POST: item toevoegen
- PUT: item wijzigen
- DELETE: item verwijderen

Authenticatie:

- POST /api/auth/register
- POST /api/auth/login
- GET /api/auth/me
- POST /api/auth/logout

GET is publiek toegankelijk.

POST, PUT en DELETE vereisen de rol Editor of Admin.

Niet ingelogd: 401 Unauthorized.
Ingelogd zonder rechten: 403 Forbidden.

## Tests

Voer vanuit de hoofdmap uit:

    dotnet test PortfolioApi.sln

Er zijn 14 HTTP-tests en 2 servicetests.

De tests gebruiken een aparte in-memory database zodat de echte Azure SQL-database niet wordt aangepast.

## React-build

Ga naar de frontendmap:

    cd frontend
    npm run build

De productiebuild wordt in de map dist geplaatst.

## Veiligheid

Wachtwoorden en connectionstrings worden niet in GitHub opgeslagen.

Authenticatie gebruikt Identity-cookies.

De backend controleert de rollen bij schrijfacties. Het verbergen van beheerknoppen in React is geen vervanging voor backendautorisatie.

## GitHub

https://github.com/KenrickCodingGod/KenrickCodingGod.github.io/tree/feature/wpfw-opdracht5
