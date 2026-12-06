
using Microsoft.EntityFrameworkCore;
using PortfolioApi.Data;
using PortfolioApi.Services;
using Xunit;

namespace PortfolioApi.Tests;

public class BlogpostServiceTests
{
    [Fact]
    public async Task GetByIdAsync_OnbekendId_GeeftNull()
    {
        // Arrange
        var options = new DbContextOptionsBuilder<PortfolioDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;

        await using var context = new PortfolioDbContext(options);
        var service = new BlogpostService(context);

        // Act
        var result = await service.GetByIdAsync(999999);

        // Assert
        Assert.Null(result);
    }
}
