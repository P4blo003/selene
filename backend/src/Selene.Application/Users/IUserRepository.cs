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
    /// <summary>
    /// Gets every user, ordered by name.
    /// </summary>
    /// <param name="cancellationToken">
    /// Token to cancel the operation.
    /// </param>
    /// <returns>
    /// Every user.
    /// </returns>
    Task<IReadOnlyList<User>> GetAllAsync(CancellationToken cancellationToken);
    /// <summary>
    /// Finds a user by the public identifier.
    /// </summary>
    /// <param name="publicId">
    /// Public identifier of the user.
    /// </param>
    /// <param name="cancellationToken">
    /// Token to cancel the operation.
    /// </param>
    /// <returns>
    /// The user, or <see langword="null"/> if it does not exist.
    /// </returns>
    Task<User?> FindByPublicIdAsync(Guid publicId, CancellationToken cancellationToken);
    /// <summary>
    /// Saves a new user, unless the name is taken.
    /// </summary>
    /// <param name="user">
    /// User to save.
    /// </param>
    /// <param name="cancellationToken">
    /// Token to cancel the operation.
    /// </param>
    /// <returns>
    /// <see cref="UserError.UsernameTaken"/>, or <see langword="null"/> if the user was saved.
    /// </returns>
    Task<UserError?> AddAsync(User user, CancellationToken cancellationToken);
    /// <summary>
    /// Saves the name and the permissions of a user, and ends the sessions if it is disabled. The
    /// checks and the changes are a single atomic operation.
    /// </summary>
    /// <param name="user">
    /// Changed user.
    /// </param>
    /// <param name="cancellationToken">
    /// Token to cancel the operation.
    /// </param>
    /// <returns>
    /// <see cref="UserError.NotFound"/>, <see cref="UserError.UsernameTaken"/>,
    /// <see cref="UserError.LastAdministrator"/>, or <see langword="null"/> if it was saved.
    /// </returns>
    Task<UserError?> UpdateAsync(User user, CancellationToken cancellationToken);
    /// <summary>
    /// Saves a new password and ends the sessions of the user, in a single atomic operation.
    /// </summary>
    /// <param name="id">
    /// Internal identifier of the user.
    /// </param>
    /// <param name="passwordHash">
    /// Hash of the new password.
    /// </param>
    /// <param name="keptTokenHash">
    /// Token hash of the session that stays open, or <see langword="null"/> to end all of them.
    /// </param>
    /// <param name="cancellationToken">
    /// Token to cancel the operation.
    /// </param>
    /// <returns>
    /// <see cref="UserError.NotFound"/>, or <see langword="null"/> if it was saved.
    /// </returns>
    Task<UserError?> UpdatePasswordAsync(
        int id,
        string passwordHash,
        string? keptTokenHash,
        CancellationToken cancellationToken
    );
    /// <summary>
    /// Removes a user with all their data. The check and the change are a single atomic operation.
    /// </summary>
    /// <param name="id">
    /// Internal identifier of the user.
    /// </param>
    /// <param name="cancellationToken">
    /// Token to cancel the operation.
    /// </param>
    /// <returns>
    /// <see cref="UserError.NotFound"/>, <see cref="UserError.LastAdministrator"/>, or
    /// <see langword="null"/> if it was removed.
    /// </returns>
    Task<UserError?> RemoveAsync(int id, CancellationToken cancellationToken);

    #endregion
}
