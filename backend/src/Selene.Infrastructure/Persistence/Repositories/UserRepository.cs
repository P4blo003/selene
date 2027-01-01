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

    /// <summary>
    /// Checks whether someone can manage the server.
    /// </summary>
    /// <param name="cancellationToken">
    /// Token to cancel the operation.
    /// </param>
    /// <returns>
    /// <see langword="true"/> if there is an administrator who is not disabled; otherwise,
    /// <see langword="false"/>.
    /// </returns>
    private Task<bool> HasActiveAdministratorAsync(CancellationToken cancellationToken)
    {
        return this._context.Users.AnyAsync(
            predicate: user => user.IsAdministrator && !user.IsDisabled,
            cancellationToken: cancellationToken
        );
    }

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
    /// <inheritdoc/>
    public async Task<IReadOnlyList<User>> GetAllAsync(CancellationToken cancellationToken)
    {
        return await this._context.Users
            .AsNoTracking()
            .OrderBy(keySelector: user => user.Username)
            .ToListAsync(cancellationToken: cancellationToken);
    }
    /// <inheritdoc/>
    public Task<User?> FindByPublicIdAsync(Guid publicId, CancellationToken cancellationToken)
    {
        return this._context.Users
            .AsNoTracking()
            .SingleOrDefaultAsync(
                predicate: user => user.PublicId == publicId,
                cancellationToken: cancellationToken
            );
    }
    /// <inheritdoc/>
    public async Task<UserError?> AddAsync(User user, CancellationToken cancellationToken)
    {
        // SQLite locks the writes here, so the checks are still true when it is saved.
        await using IDbContextTransaction transaction =
            await this._context.Database.BeginTransactionAsync(cancellationToken: cancellationToken);

        bool isTaken = await this._context.Users.AnyAsync(
            predicate: other => other.Username == user.Username,
            cancellationToken: cancellationToken
        );

        if (isTaken)
        {
            return UserError.UsernameTaken;
        }

        this._context.Users.Add(entity: user);

        await this._context.SaveChangesAsync(cancellationToken: cancellationToken);
        await transaction.CommitAsync(cancellationToken: cancellationToken);

        return null;
    }
    /// <inheritdoc/>
    public async Task<UserError?> UpdateAsync(User user, CancellationToken cancellationToken)
    {
        // SQLite locks the writes here, so the checks are still true when it is saved.
        await using IDbContextTransaction transaction =
            await this._context.Database.BeginTransactionAsync(cancellationToken: cancellationToken);

        bool isTaken = await this._context.Users.AnyAsync(
            predicate: other => other.Id != user.Id && other.Username == user.Username,
            cancellationToken: cancellationToken
        );

        if (isTaken)
        {
            return UserError.UsernameTaken;
        }

        // Without the password, which could have changed since the user was read.
        int updated = await this._context.Users
            .Where(predicate: saved => saved.Id == user.Id)
            .ExecuteUpdateAsync(
                setPropertyCalls: setters => setters
                    .SetProperty(saved => saved.Username, user.Username)
                    .SetProperty(saved => saved.IsAdministrator, user.IsAdministrator)
                    .SetProperty(saved => saved.IsDisabled, user.IsDisabled)
                    .SetProperty(saved => saved.CanViewAdult, user.CanViewAdult),
                cancellationToken: cancellationToken
            );

        if (updated == 0)
        {
            return UserError.NotFound;
        }

        if (user.IsDisabled)
        {
            // If not, the old sessions would work again when the user is enabled.
            await this._context.Sessions
                .Where(predicate: session => session.UserId == user.Id)
                .ExecuteDeleteAsync(cancellationToken: cancellationToken);
        }

        if (!await this.HasActiveAdministratorAsync(cancellationToken: cancellationToken))
        {
            return UserError.LastAdministrator;
        }

        await transaction.CommitAsync(cancellationToken: cancellationToken);

        return null;
    }
    /// <inheritdoc/>
    public async Task<UserError?> UpdatePasswordAsync(
        int id,
        string passwordHash,
        string? keptTokenHash,
        CancellationToken cancellationToken
    )
    {
        await using IDbContextTransaction transaction =
            await this._context.Database.BeginTransactionAsync(cancellationToken: cancellationToken);

        int updated = await this._context.Users
            .Where(predicate: user => user.Id == id)
            .ExecuteUpdateAsync(
                setPropertyCalls: setters => setters
                    .SetProperty(user => user.PasswordHash, passwordHash),
                cancellationToken: cancellationToken
            );

        if (updated == 0)
        {
            return UserError.NotFound;
        }

        await this._context.Sessions
            .Where(predicate: session => session.UserId == id && session.TokenHash != keptTokenHash)
            .ExecuteDeleteAsync(cancellationToken: cancellationToken);
        await transaction.CommitAsync(cancellationToken: cancellationToken);

        return null;
    }
    /// <inheritdoc/>
    public async Task<UserError?> RemoveAsync(int id, CancellationToken cancellationToken)
    {
        // SQLite locks the writes here, so the checks are still true when it is saved.
        await using IDbContextTransaction transaction =
            await this._context.Database.BeginTransactionAsync(cancellationToken: cancellationToken);

        // The database also removes the rows that belong to the user.
        int removed = await this._context.Users
            .Where(predicate: user => user.Id == id)
            .ExecuteDeleteAsync(cancellationToken: cancellationToken);

        if (removed == 0)
        {
            return UserError.NotFound;
        }

        if (!await this.HasActiveAdministratorAsync(cancellationToken: cancellationToken))
        {
            return UserError.LastAdministrator;
        }

        await transaction.CommitAsync(cancellationToken: cancellationToken);

        return null;
    }

    #endregion
}
