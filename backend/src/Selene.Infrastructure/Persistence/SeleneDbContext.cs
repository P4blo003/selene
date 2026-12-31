// ==============================
// USINGS
// ==============================

// Standard:
using Microsoft.EntityFrameworkCore;

// Internal:
using Selene.Domain.Sessions;
using Selene.Domain.Users;
using Selene.Infrastructure.Persistence.Converters;




// ==============================
// NAMESPACE
// ==============================

namespace Selene.Infrastructure.Persistence;




// ==============================
// CLASS
// ==============================

/// <summary>
/// Access to the SQLite database of Selene.
/// </summary>
public sealed class SeleneDbContext : DbContext
{
    #region Properties

    /// <summary>
    /// People who can sign in.
    /// </summary>
    public DbSet<User> Users => this.Set<User>();
    /// <summary>
    /// Signed-in devices of the users.
    /// </summary>
    public DbSet<Session> Sessions => this.Set<Session>();

    #endregion


    #region Constructors

    /// <summary>
    /// Initializes the context.
    /// </summary>
    /// <param name="options">
    /// Options of the context, such as the path of the database.
    /// </param>
    public SeleneDbContext(DbContextOptions<SeleneDbContext> options) : base(options: options) { }

    #endregion


    #region Methods

    /// <summary>
    /// Applies every entity configuration defined in this project.
    /// </summary>
    /// <param name="modelBuilder">
    /// Builder of the database model.
    /// </param>
    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.ApplyConfigurationsFromAssembly(assembly: typeof(SeleneDbContext).Assembly);
    }
    /// <summary>
    /// Defines the rules shared by every entity.
    /// </summary>
    /// <param name="configurationBuilder">
    /// Builder of the model conventions.
    /// </param>
    protected override void ConfigureConventions(ModelConfigurationBuilder configurationBuilder)
    {
        configurationBuilder
            .Properties<DateTime>()
            .HaveConversion<UtcDateTimeConverter>();
    }

    #endregion
}
