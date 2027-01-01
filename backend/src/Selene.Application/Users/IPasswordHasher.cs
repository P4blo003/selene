// ==============================
// NAMESPACE
// ==============================

namespace Selene.Application.Users;




// ==============================
// INTERFACE
// ==============================

/// <summary>
/// Protects the passwords before they are saved.
/// </summary>
public interface IPasswordHasher
{
    #region Methods

    /// <summary>
    /// Calculate the hash of a password.
    /// </summary>
    /// <param name="password">
    /// Plain password.
    /// </param>
    /// <returns>
    /// Hash with its salt and parameters, ready to be saved.
    /// </returns>
    string Hash(string password);
    /// <summary>
    /// Checks a password against a saved hash.
    /// </summary>
    /// <param name="password">
    /// Plain password.
    /// </param>
    /// <param name="hash">
    /// Hash returned by <see cref="Hash"/>.
    /// </param>
    /// <returns>
    /// <see langword="true"/> if the password is correct; otherwise, <see langword="false"/>.
    /// </returns>
    /// <exception cref="FormatException">
    /// The hash does not have the expected format.
    /// </exception>
    bool Verify(string password, string hash);

    #endregion
}
