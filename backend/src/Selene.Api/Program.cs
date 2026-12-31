// ==============================
// USINGS
// ==============================

// Standard:
using Microsoft.EntityFrameworkCore;

// Internal:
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
        builder.Services.AddControllers();
        builder.Services.AddOpenApi();

        WebApplication app = builder.Build();

        if (app.Environment.IsDevelopment())
        {
            app.MapOpenApi();
        }

        app.UseHttpsRedirection();
        app.UseAuthorization();
        app.MapControllers();

        await MigrateDatabaseAsync(app: app);

        await app.RunAsync();
    }

    #endregion
}
