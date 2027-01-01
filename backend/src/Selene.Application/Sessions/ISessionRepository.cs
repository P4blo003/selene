// ==============================
// USINGS
// ==============================

// Internal:
using Selene.Domain.Sessions;




// ==============================
// NAMESPACE
// ==============================

namespace Selene.Application.Sessions;




// ==============================
// INTERFACE
// ==============================

/// <summary>
/// Access to the saved sessions.
/// </summary>
public interface ISessionRepository
{
    #region Methods

    /// <summary>
    /// Saves a new session.
    /// </summary>
    /// <param name="session">
    /// Session to save.
    /// </param>
    /// <param name="cancellationToken">
    /// Token to cancel the operation.
    /// </param>
    Task AddAsync(Session session, CancellationToken cancellationToken);
    /// <summary>
    /// Finds a session by the hash of its token.
    /// </summary>
    /// <param name="tokenHash">
    /// Hash of the session token.
    /// </param>
    /// <param name="cancellationToken">
    /// Token to cancel the operation.
    /// </param>
    /// <returns>
    /// The session, or <see langword="null"/> if it does not exist.
    /// </returns>
    Task<Session?> FindByTokenHashAsync(string tokenHash, CancellationToken cancellationToken);
    /// <summary>
    /// Saves the dates of a renewed session. Does nothing if it was removed meanwhile.
    /// </summary>
    /// <param name="session">
    /// Renewed session.
    /// </param>
    /// <param name="cancellationToken">
    /// Token to cancel the operation.
    /// </param>
    Task SaveRenewalAsync(Session session, CancellationToken cancellationToken);
    /// <summary>
    /// Removes a session. Does nothing if it does not exist.
    /// </summary>
    /// <param name="tokenHash">
    /// Hash of the session token.
    /// </param>
    /// <param name="cancellationToken">
    /// Token to cancel the operation.
    /// </param>
    Task RemoveAsync(string tokenHash, CancellationToken cancellationToken);
    /// <summary>
    /// Removes the sessions that are no longer valid.
    /// </summary>
    /// <param name="utcNow">
    /// Current time, in UTC.
    /// </param>
    /// <param name="cancellationToken">
    /// Token to cancel the operation.
    /// </param>
    Task RemoveExpiredAsync(DateTime utcNow, CancellationToken cancellationToken);

    #endregion
}
