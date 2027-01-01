// ==============================
// USINGS
// ==============================

// Standard:
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;

// Internal:
using Selene.Api.Sessions;
using Selene.Application.Sessions;
using Selene.Application.Setup;
using Selene.Application.Users;
using Selene.Infrastructure;
using Selene.Infrastructure.Persistence;




// ==============================
// NAMESPACE
// ==============================

namespace Selene.Api;




// ==============================
// CLASS
// ==============================

/// <summary>
/// Entry point of the Selene server.
/// </summary>
public sealed class Program
{
    #region Constants

    /// <summary>
    /// Setting with the folder that contains the database.
    /// </summary>
    private const string DataDirectorySetting = "DataDirectory";
    /// <summary>
    /// Name of the database file.
    /// </summary>
    private const string DatabaseFileName = "selene.db";

    #endregion


    #region Constructors

    /// <summary>
    /// Prevents creating instances of this class.
    /// </summary>
    private Program() { }

    #endregion


    #region Methods

    /// <summary>
    /// Gets the path of the database and creates its folder if needed.
    /// </summary>
    /// <param name="builder">
    /// Builder that provides the settings.
    /// </param>
    /// <returns>
    /// Absolute path of the database file
    /// </returns>
    /// <exception cref="InvalidOperationException">
    /// The setting with the folder is missing.
    /// </exception>
    private static string GetDatabasePath(WebApplicationBuilder builder)
    {
        string dataDirectory =
            builder.Configuration[DataDirectorySetting]
            ?? throw new InvalidOperationException(
                message: $"The {DataDirectorySetting} setting is missing."
            );

        // A relative path starts at the project folder.
        string fullPath = Path.GetFullPath(
            path: dataDirectory,
            basePath: builder.Environment.ContentRootPath
        );

        Directory.CreateDirectory(path: fullPath);

        return Path.Combine(path1: fullPath, path2: DatabaseFileName);
    }

    /// <summary>
    /// Adds the sessions and the limits that protect the endpoints.
    /// </summary>
    /// <param name="services">
    /// Services of the application.
    /// </param>
    private static void AddSecurity(IServiceCollection services)
    {
        services
            .AddAuthentication(defaultScheme: SessionAuthenticationHandler.SchemeName)
            .AddScheme<AuthenticationSchemeOptions, SessionAuthenticationHandler>(
                authenticationScheme: SessionAuthenticationHandler.SchemeName,
                configureOptions: null
            );

        // Every endpoint needs a session unless it allows anonymous users.
        services
            .AddAuthorizationBuilder()
            .SetFallbackPolicy(
                policy: new AuthorizationPolicyBuilder().RequireAuthenticatedUser().Build()
            );

        services.AddRateLimiter(configureOptions: SignInRateLimit.Configure);
    }

    /// <summary>
    /// Creates the database or updates it to the latest version.
    /// </summary>
    /// <param name="app">
    /// Application that provides the database.
    /// </param>
    private static async Task MigrateDatabaseAsync(WebApplication app)
    {
        await using AsyncServiceScope scope = app.Services.CreateAsyncScope();

        SeleneDbContext context = scope.ServiceProvider.GetRequiredService<SeleneDbContext>();

        await context.Database.MigrateAsync();
    }

    /// <summary>
    /// Configures and runs the server until it is stopped.
    /// </summary>
    /// <param name="args">
    /// Command line arguments.
    /// </param>
    public static async Task Main(string[] args)
    {
        WebApplicationBuilder builder = WebApplication.CreateBuilder(args: args);

        builder.Services.AddInfrastructure(databasePath: GetDatabasePath(builder: builder));

        builder.Services.AddSingleton(implementationInstance: TimeProvider.System);
        builder.Services.AddScoped<ISetupService, SetupService>();
        builder.Services.AddScoped<ISessionService, SessionService>();
        builder.Services.AddScoped<IUserService, UserService>();

        AddSecurity(services: builder.Services);

        builder.Services.AddControllers();
        builder.Services.AddProblemDetails();
        builder.Services.AddOpenApi();

        WebApplication app = builder.Build();

        if (app.Environment.IsDevelopment())
        {
            app.MapOpenApi().AllowAnonymous();
        }

        // Errors without a body, such as 401, also use the Problem Details format.
        app.UseStatusCodePages();
        app.UseHttpsRedirection();
        app.UseRateLimiter();
        app.UseAuthentication();
        app.UseAuthorization();
        app.MapControllers();

        await MigrateDatabaseAsync(app: app);

        await app.RunAsync();
    }

    #endregion
}
