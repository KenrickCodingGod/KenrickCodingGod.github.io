
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build

WORKDIR /src

COPY backend/PortfolioApi.csproj backend/
RUN dotnet restore backend/PortfolioApi.csproj

COPY backend/ backend/

RUN dotnet publish backend/PortfolioApi.csproj -c Release -o /app/publish --no-restore

FROM mcr.microsoft.com/dotnet/aspnet:10.0

WORKDIR /app

ENV ASPNETCORE_URLS=http://+:8080

EXPOSE 8080

COPY --from=build /app/publish .

ENTRYPOINT ["dotnet", "PortfolioApi.dll"]
