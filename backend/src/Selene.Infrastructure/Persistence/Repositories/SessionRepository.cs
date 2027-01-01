// ==============================
// USINGS
// ==============================

// Standard:
using Microsoft.EntityFrameworkCore;

// Internal:
using Selene.Application.Sessions;
using Selene.Domain.Sessions;




// ==============================
// NAMESPACE
// ==============================

namespace Selene.Infrastructure.Persistence.Repositories;




// ==============================
// CLASS
// ==============================

/// <summary>
/// Access to the sessions saved in SQLite.
/// </summary>
public sealed class SessionRepository : ISessionRepository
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
    public SessionRepository(SeleneDbContext context)
    {
        this._context = context;
    }

    #endregion


    #region Methods

    /// <inheritdoc/>
    public async Task AddAsync(Session session, CancellationToken cancellationToken)
    {
        this._context.Sessions.Add(entity: session);

        await this._context.SaveChangesAsync(cancellationToken: cancellationToken);
    }
    /// <inheritdoc/>
    public Task<Session?> FindByTokenHashAsync(
        string tokenHash,
        CancellationToken cancellationToken
    )
    {
        return this._context.Sessions
            .AsNoTracking()
            .SingleOrDefaultAsync(
                predicate: session => session.TokenHash == tokenHash,
                cancellationToken: cancellationToken
            );
    }
    /// <inheritdoc/>
    public Task SaveRenewalAsync(Session session, CancellationToken cancellationToken)
    {
        return this._context.Sessions
            .Where(predicate: saved => saved.Id == session.Id)
            .ExecuteUpdateAsync(
                setPropertyCalls: setters => setters
                    .SetProperty(saved => saved.LastSeenAt, session.LastSeenAt)
                    .SetProperty(saved => saved.ExpiresAt, session.ExpiresAt),
                cancellationToken: cancellationToken
            );
    }
    /// <inheritdoc/>
    public Task RemoveAsync(string tokenHash, CancellationToken cancellationToken)
    {
        return this._context.Sessions
            .Where(predicate: session => session.TokenHash == tokenHash)
            .ExecuteDeleteAsync(cancellationToken: cancellationToken);
    }
    /// <inheritdoc/>
    public Task RemoveExpiredAsync(DateTime utcNow, CancellationToken cancellationToken)
    {
        return this._context.Sessions
            .Where(predicate: session => session.ExpiresAt <= utcNow)
            .ExecuteDeleteAsync(cancellationToken: cancellationToken);
    }

    #endregion
}
