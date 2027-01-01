// ==============================
// NAMESPACE
// ==============================

namespace Selene.Application.Setup;




// ==============================
// INTERFACE
// ==============================

/// <summary>
/// Initial setup of the server.
/// </summary>
public interface ISetupService
{
    #region Methods

    /// <summary>
    /// Checks whether the setup is completed.
    /// </summary>
    /// <param name="cancellationToken">
    /// Token to cancel the operation.
    /// </param>
    /// <returns>
    /// <see langword="true"/> if there is already a user; otherwise, <see langword="false"/>.
    /// </returns>
    Task<bool> IsCompletedAsync(CancellationToken cancellationToken);
    /// <summary>
    /// Creates the first administrator, which completes the setup.
    /// </summary>
    /// <param name="username">
    /// Name used to sign in. Surrounding spaces are removed.
    /// </param>
    /// <param name="password">
    /// Plain password.
    /// </param>
    /// <param name="cancellationToken">
    /// Token to cancel the operation.
    /// </param>
    /// <returns>
    /// <see langword="true"/> if the administrator was created; <see langword="false"/> if the
    /// setup was already completed.
    /// </returns>
    /// <exception cref="ArgumentException">
    /// The username is empty or only white space.
    /// </exception>
    /// <exception cref="ArgumentOutOfRangeException">
    /// The username is too long or the password is too short.
    /// </exception>
    Task<bool> TryCreateAdministratorAsync(
        string username,
        string password,
        CancellationToken cancellationToken
    );

    #endregion
}
