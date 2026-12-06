
using Microsoft.EntityFrameworkCore;
using PortfolioApi.Data;
using PortfolioApi.Models;
using PortfolioApi.Services;
using Xunit;

namespace PortfolioApi.Tests;

public class ProjectServiceTests
{
    [Fact]
    public async Task GetByIdAsync_BestaandProject_GeeftProjectTerug()
    {
        // ARRANGE: aparte testdatabase en project voorbereiden
        var options = new DbContextOptionsBuilder<PortfolioDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;

        await using var context = new PortfolioDbContext(options);

        context.Projects.Add(new Project
        {
            Id = 7,
            Titel = "Testproject",
            Beschrijving = "Project voor servicetest",
            Categorie = "School",
            GitHubUrl = "https://github.com",
            Datum = new DateTime(2026, 12, 6)
        });

        await context.SaveChangesAsync();

        var service = new ProjectService(context);

        // ACT: rechtstreeks servicemethode aanroepen
        var result = await service.GetByIdAsync(7);

        // ASSERT: controleren of het juiste project terugkomt
        Assert.NotNull(result);
        Assert.Equal(7, result.Id);
        Assert.Equal("Testproject", result.Titel);
    }
}
