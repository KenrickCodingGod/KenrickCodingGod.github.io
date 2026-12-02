
using System.Net;
using System.Net.Http.Json;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.DependencyInjection;
using Xunit;

namespace PortfolioApi.Tests;

public class ApiHttpTests
{
    private static object TestData(string route, string title)
    {
        if (route == "projects")
        {
            return new
            {
                titel = title,
                beschrijving = "Testbeschrijving",
                categorie = "School",
                gitHubUrl = "https://github.com",
                datum = "2026-12-01T20:00:00"
            };
        }

        return new
        {
            titel = title,
            inhoud = "Testinhoud",
            publicatiedatum = "2026-12-01T20:00:00"
        };
    }

    private static async Task<HttpClient> LoginAsAsync(
        ApiTestFactory factory,
        string role)
    {
        var client = factory.CreateClient();
        var email = $"{Guid.NewGuid():N}@example.com";
        var password = "Test" + Guid.NewGuid().ToString("N") + "!";

        using (var scope = factory.Services.CreateScope())
        {
            var manager = scope.ServiceProvider
                .GetRequiredService<UserManager<IdentityUser>>();

            var user = new IdentityUser
            {
                UserName = email,
                Email = email
            };

            var created = await manager.CreateAsync(user, password);
            Assert.True(created.Succeeded);

            var assigned = await manager.AddToRoleAsync(user, role);
            Assert.True(assigned.Succeeded);
        }

        var login = await client.PostAsJsonAsync(
            "/api/auth/login",
            new { email, password });

        Assert.Equal(HttpStatusCode.OK, login.StatusCode);

        return client;
    }

    [Theory]
    [InlineData("projects")]
    [InlineData("blogposts")]
    public async Task GetAll_IsPublic(string route)
    {
        // Arrange
        using var factory = new ApiTestFactory();
        using var client = factory.CreateClient();

        // Act
        var response = await client.GetAsync("/api/" + route);

        // Assert
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
    }

    [Theory]
    [InlineData("projects")]
    [InlineData("blogposts")]
    public async Task Post_WithoutLogin_Returns401(string route)
    {
        // Arrange
        using var factory = new ApiTestFactory();
        using var client = factory.CreateClient();

        // Act
        var response = await client.PostAsJsonAsync(
            "/api/" + route,
            TestData(route, "Geen toegang"));

        // Assert
        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }

    [Theory]
    [InlineData("projects")]
    [InlineData("blogposts")]
    public async Task Post_AsGuest_Returns403(string route)
    {
        // Arrange
        using var factory = new ApiTestFactory();
        using var client = await LoginAsAsync(factory, "Gast");

        // Act
        var response = await client.PostAsJsonAsync(
            "/api/" + route,
            TestData(route, "Gast test"));

        // Assert
        Assert.Equal(HttpStatusCode.Forbidden, response.StatusCode);
    }

    [Theory]
    [InlineData("projects")]
    [InlineData("blogposts")]
    public async Task GetById_UnknownId_Returns404(string route)
    {
        // Arrange
        using var factory = new ApiTestFactory();
        using var client = factory.CreateClient();

        // Act
        var response = await client.GetAsync(
            "/api/" + route + "/999999");

        // Assert
        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Theory]
    [InlineData("Editor", "projects")]
    [InlineData("Editor", "blogposts")]
    [InlineData("Admin", "projects")]
    [InlineData("Admin", "blogposts")]
    public async Task Crud_AsWriter_Works(string role, string route)
    {
        // Arrange
        using var factory = new ApiTestFactory();
        using var client = await LoginAsAsync(factory, role);
        var url = "/api/" + route;

        // Act: POST
        var created = await client.PostAsJsonAsync(
            url, TestData(route, "Originele titel"));

        // Assert: POST
        Assert.Equal(HttpStatusCode.Created, created.StatusCode);

        var json = await created.Content.ReadFromJsonAsync<
            System.Text.Json.JsonElement>();

        int id = json.GetProperty("id").GetInt32();
        var itemUrl = url + "/" + id;

        // Act + Assert: GET by ID
        var fetched = await client.GetAsync(itemUrl);
        Assert.Equal(HttpStatusCode.OK, fetched.StatusCode);

        var original = await fetched.Content.ReadFromJsonAsync<
            System.Text.Json.JsonElement>();

        Assert.Equal(
            "Originele titel",
            original.GetProperty("titel").GetString());

        // Act + Assert: PUT
        var updated = await client.PutAsJsonAsync(
            itemUrl, TestData(route, "Gewijzigde titel"));

        Assert.Equal(HttpStatusCode.NoContent, updated.StatusCode);

        var afterUpdate = await client.GetFromJsonAsync<
            System.Text.Json.JsonElement>(itemUrl);

        Assert.Equal(
            "Gewijzigde titel",
            afterUpdate.GetProperty("titel").GetString());

        // Act + Assert: DELETE
        var deleted = await client.DeleteAsync(itemUrl);
        Assert.Equal(HttpStatusCode.NoContent, deleted.StatusCode);

        var afterDelete = await client.GetAsync(itemUrl);
        Assert.Equal(HttpStatusCode.NotFound, afterDelete.StatusCode);
    }

    [Fact]
    public async Task Register_And_Login_Work()
    {
        // Arrange
        using var factory = new ApiTestFactory();
        using var client = factory.CreateClient();

        var email = $"{Guid.NewGuid():N}@example.com";
        var password = "Test" + Guid.NewGuid().ToString("N") + "!";

        // Act: registratie
        var registered = await client.PostAsJsonAsync(
            "/api/auth/register",
            new { email, password });

        // Assert: registratie
        Assert.Equal(HttpStatusCode.Created, registered.StatusCode);

        // Act: login
        var loggedIn = await client.PostAsJsonAsync(
            "/api/auth/login",
            new { email, password });

        // Assert: login
        Assert.Equal(HttpStatusCode.OK, loggedIn.StatusCode);

        var guestPost = await client.PostAsJsonAsync(
            "/api/projects",
            TestData("projects", "Gast mag dit niet"));

        Assert.Equal(HttpStatusCode.Forbidden, guestPost.StatusCode);
    }

    [Fact]
    public async Task Register_InvalidEmail_Returns400()
    {
        // Arrange
        using var factory = new ApiTestFactory();
        using var client = factory.CreateClient();

        // Act
        var response = await client.PostAsJsonAsync(
            "/api/auth/register",
            new { email = "ongeldig", password = "Test12345!" });

        // Assert
        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }
}