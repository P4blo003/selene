// ==============================
// USINGS
// ==============================

// Standard:
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

// Internal:
using Selene.Application.Sessions;
using Selene.Application.Users;
using Selene.Infrastructure.Persistence;
using Selene.Infrastructure.Persistence.Repositories;
using Selene.Infrastructure.Security;




// ==============================
// NAMESPACE
// ==============================

namespace Selene.Infrastructure;




// ==============================
// CLASS
// ==============================

/// <summary>
/// Registers the services of this project.
/// </summary>
public static class DependencyInjection
{
    #region Methods

    /// <summary>
    /// Add the SQLite database.
    /// </summary>
    /// <param name="services">
    /// Services of the application.
    /// </param>
    /// <param name="databasePath">
    /// Absolute path of the database file.
    /// </param>
    /// <returns>
    /// The same services, to chain calls.
    /// </returns>
    public static IServiceCollection AddInfrastructure(
        this IServiceCollection services,
        string databasePath
    )
    {
        SqliteConnectionStringBuilder connection =
            new SqliteConnectionStringBuilder { DataSource = databasePath };

        services.AddDbContext<SeleneDbContext>(
            optionsAction: options => options.UseSqlite(connection.ConnectionString)
        );

        services.AddScoped<IUserRepository, UserRepository>();
        services.AddScoped<ISessionRepository, SessionRepository>();

        services.AddSingleton<IPasswordHasher, Argon2idPasswordHasher>();

        return services;
    }

    #endregion
}
