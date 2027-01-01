// ==============================
// NAMESPACE
// ==============================

namespace Selene.Application.Sessions;




// ==============================
// INTERFACE
// ==============================

/// <summary>
/// Sessions of the users.
/// </summary>
public interface ISessionService
{
    #region Methods

    /// <summary>
    /// Signs in a user on a device.
    /// </summary>
    /// <param name="username">
    /// Name used to sign in. Surrounding spaces are ignored.
    /// </param>
    /// <param name="password">
    /// Plain password.
    /// </param>
    /// <param name="deviceName">
    /// Name of the device or browser.
    /// </param>
    /// <param name="cancellationToken">
    /// Token to cancel the operation.
    /// </param>
    /// <returns>
    /// The new session, or <see langword="null"/> if the username or the password is wrong, or the
    /// user is disabled.
    /// </returns>
    Task<CreatedSession?> SignInAsync(
        string username,
        string password,
        string deviceName,
        CancellationToken cancellationToken
    );
    /// <summary>
    /// Finds the valid session of a token and extends it if needed.
    /// </summary>
    /// <param name="token">
    /// Plain token sent by the client.
    /// </param>
    /// <param name="cancellationToken">
    /// Token to cancel the operation.
    /// </param>
    /// <returns>
    /// The session, or <see langword="null"/> if it does not exist, has expired or its user is
    /// disabled.
    /// </returns>
    Task<ActiveSession?> AuthenticateAsync(string token, CancellationToken cancellationToken);
    /// <summary>
    /// Ends the session of a token.
    /// </summary>
    /// <param name="token">
    /// Plain token sent by the client.
    /// </param>
    /// <param name="cancellationToken">
    /// Token to cancel the operation.
    /// </param>
    Task SignOutAsync(string token, CancellationToken cancellationToken);

    #endregion
}
