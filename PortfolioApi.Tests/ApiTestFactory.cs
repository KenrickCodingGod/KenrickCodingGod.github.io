
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.TestHost;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using PortfolioApi.Data;

namespace PortfolioApi.Tests;

public class ApiTestFactory : WebApplicationFactory<Program>
{
    private readonly string _databaseId = Guid.NewGuid().ToString();

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.UseSetting(
            "ConnectionStrings:PortfolioDatabase",
            "TestDatabaseOnly");

        builder.ConfigureTestServices(services =>
        {
            services.RemoveAll<DbContextOptions<PortfolioDbContext>>();
            services.RemoveAll<IDbContextOptionsConfiguration<PortfolioDbContext>>();

            services.RemoveAll<DbContextOptions<AuthDbContext>>();
            services.RemoveAll<IDbContextOptionsConfiguration<AuthDbContext>>();

            services.AddDbContext<PortfolioDbContext>(options =>
                options.UseInMemoryDatabase("portfolio-" + _databaseId));

            services.AddDbContext<AuthDbContext>(options =>
                options.UseInMemoryDatabase("identity-" + _databaseId));
        });
    }
}
