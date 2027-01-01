// ==============================
// USINGS
// ==============================

// Standard:
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage;

// Internal:
using Selene.Application.Users;
using Selene.Domain.Users;




// ==============================
// NAMESPACE
// ==============================

namespace Selene.Infrastructure.Persistence.Repositories;




// ==============================
// CLASS
// ==============================

/// <summary>
/// Access to the users saved in SQLite.
/// </summary>
public sealed class UserRepository : IUserRepository
{
    #region Fields

    /// <summary>
    /// Access to the database.
    /// </summary>
    private readonly SeleneDbContext _context;

    #endregion


    #region Constructors

    /// <summary>
    /// Initializes the repository.
    /// </summary>
    /// <param name="context">
    /// Access to the database.
    /// </param>
    public UserRepository(SeleneDbContext context)
    {
        this._context = context;
    }

    #endregion


    #region Methods

    /// <inheritdoc/>
    public Task<bool> AnyAsync(CancellationToken cancellationToken)
    {
        return this._context.Users.AnyAsync(cancellationToken: cancellationToken);
    }
    /// <inheritdoc/>
    public Task<User?> FindByIdAsync(int id, CancellationToken cancellationToken)
    {
        return this._context.Users
            .AsNoTracking()
            .SingleOrDefaultAsync(
                predicate: user => user.Id == id,
                cancellationToken: cancellationToken
            );
    }
    /// <inheritdoc/>
    public Task<User?> FindByUsernameAsync(string username, CancellationToken cancellationToken)
    {
        // The collation of the column ignores the case.
        return this._context.Users
            .AsNoTracking()
            .SingleOrDefaultAsync(
                predicate: user => user.Username == username,
                cancellationToken: cancellationToken
            );
    }
    /// <inheritdoc/>
    public async Task<bool> TryAddFirstAsync(User user, CancellationToken cancellationToken)
    {
        // SQLite locks the writes here, so a second request has to wait.
        await using IDbContextTransaction transaction =
            await this._context.Database.BeginTransactionAsync(cancellationToken: cancellationToken);

        if (await this.AnyAsync(cancellationToken: cancellationToken))
        {
            return false;
        }

        this._context.Users.Add(entity: user);

        await this._context.SaveChangesAsync(cancellationToken: cancellationToken);
        await transaction.CommitAsync(cancellationToken: cancellationToken);

        return true;
    }

    #endregion
}
