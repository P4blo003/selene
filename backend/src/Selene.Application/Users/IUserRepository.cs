// ==============================
// USINGS
// ==============================

// Internal:
using Selene.Domain.Users;




// ==============================
// NAMESPACE
// ==============================

namespace Selene.Application.Users;




// ==============================
// INTERFACE
// ==============================

/// <summary>
/// Access to the saved users.
/// </summary>
public interface IUserRepository
{
    #region Methods

    /// <summary>
    /// Checks whether there is at least one user.
    /// </summary>
    /// <param name="cancellationToken">
    /// Token to cancel the operation.
    /// </param>
    /// <returns>
    /// <see langword="true"/> if there is any user; otherwise, <see langword="false"/>.
    /// </returns>
    Task<bool> AnyAsync(CancellationToken cancellationToken);
    /// <summary>
    /// Finds a user by the internal identifier.
    /// </summary>
    /// <param name="id">
    /// Internal identifier of the user.
    /// </param>
    /// <param name="cancellationToken">
    /// Token to cancel the operation.
    /// </param>
    /// <returns>
    /// The user, or <see langword="null"/> if it does not exist.
    /// </returns>
    Task<User?> FindByIdAsync(int id, CancellationToken cancellationToken);
    /// <summary>
    /// Finds a user by name, without distinguishing upper and lower case.
    /// </summary>
    /// <param name="username">
    /// Name used to sign in, without surrounding spaces.
    /// </param>
    /// <param name="cancellationToken">
    /// Token to cancel the operation.
    /// </param>
    /// <returns>
    /// The user, or <see langword="null"/> if it does not exist.
    /// </returns>
    Task<User?> FindByUsernameAsync(string username, CancellationToken cancellationToken);
    /// <summary>
    /// Saves the user only if there are no others. The check and the save are a single
    /// atomic operation.
    /// </summary>
    /// <param name="user">
    /// User to save.
    /// </param>
    /// <param name="cancellationToken">
    /// Token to cancel the operation.
    /// </param>
    /// <returns>
    /// <see langword="true"/> if the user was saved; <see langword="false"/> if there was already
    /// another user.
    /// </returns>
    Task<bool> TryAddFirstAsync(User user, CancellationToken cancellationToken);

    #endregion
}
