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
/// Management of the users.
/// </summary>
public interface IUserService
{
    #region Methods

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
    /// Finds a user.
    /// </summary>
    /// <param name="userId">
    /// Public identifier of the user.
    /// </param>
    /// <param name="cancellationToken">
    /// Token to cancel the operation.
    /// </param>
    /// <returns>
    /// The user, or <see langword="null"/> if it does not exist.
    /// </returns>
    Task<User?> FindAsync(Guid userId, CancellationToken cancellationToken);
    /// <summary>
    /// Creates a user.
    /// </summary>
    /// <param name="username">
    /// Name used to sign in. Surrounding spaces are removed.
    /// </param>
    /// <param name="password">
    /// Plain password.
    /// </param>
    /// <param name="isAdministrator">
    /// Whether the user can manage the server.
    /// </param>
    /// <param name="canViewAdult">
    /// Whether the user can see adult (+18) and unclassified content.
    /// </param>
    /// <param name="cancellationToken">
    /// Token to cancel the operation.
    /// </param>
    /// <returns>
    /// The new user, or <see cref="UserError.UsernameTaken"/>.
    /// </returns>
    /// <exception cref="ArgumentException">
    /// The username is empty or only white space.
    /// </exception>
    /// <exception cref="ArgumentOutOfRangeException">
    /// The username is too long or the password is too short.
    /// </exception>
    Task<UserResult> CreateAsync(
        string username,
        string password,
        bool isAdministrator,
        bool canViewAdult,
        CancellationToken cancellationToken
    );
    /// <summary>
    /// Changes the name and the permissions of a user. Administrators cannot disable themselves or
    /// stop being administrators.
    /// </summary>
    /// <param name="userId">
    /// Public identifier of the user.
    /// </param>
    /// <param name="currentUserId">
    /// Public identifier of the administrator who makes the change.
    /// </param>
    /// <param name="username">
    /// Name used to sign in. Surrounding spaces are removed.
    /// </param>
    /// <param name="isAdministrator">
    /// Whether the user can manage the server.
    /// </param>
    /// <param name="isDisabled">
    /// Whether the user is blocked from accessing the server.
    /// </param>
    /// <param name="canViewAdult">
    /// Whether the user can see adult (+18) and unclassified content.
    /// </param>
    /// <param name="cancellationToken">
    /// Token to cancel the operation.
    /// </param>
    /// <returns>
    /// The changed user, or <see cref="UserError.NotFound"/>,
    /// <see cref="UserError.UsernameTaken"/>, <see cref="UserError.OwnAccount"/> or <see cref="UserError.LastAdministrator"/>.
    /// </returns>
    /// <exception cref="ArgumentException">
    /// The username is empty or only white space.
    /// </exception>
    /// <exception cref="ArgumentOutOfRangeException">
    /// The username is too long.
    /// </exception>
    Task<UserResult> UpdateAsync(
        Guid userId,
        Guid currentUserId,
        string username,
        bool isAdministrator,
        bool isDisabled,
        bool canViewAdult,
        CancellationToken cancellationToken
    );
    /// <summary>
    /// Sets a new password for another user and ends their sessions.
    /// </summary>
    /// <param name="userId">
    /// Public identifier of the user.
    /// </param>
    /// <param name="currentUserId">
    /// Public identifier of the administrator who makes the change.
    /// </param>
    /// <param name="password">
    /// New plain password.
    /// </param>
    /// <param name="cancellationToken">
    /// Token to cancel the operation.
    /// </param>
    /// <returns>
    /// <see cref="UserError.NotFound"/>, <see cref="UserError.OwnAccount"/>, or
    /// <see langword="null"/> if it was changed.
    /// </returns>
    /// <exception cref="ArgumentOutOfRangeException">
    /// The password is too short.
    /// </exception>
    Task<UserError?> ResetPasswordAsync(
        Guid userId,
        Guid currentUserId,
        string password,
        CancellationToken cancellationToken
    );
    /// <summary>
    /// Changes the password of the user who asks for it and ends their other sessions.
    /// </summary>
    /// <param name="userId">
    /// Public identifier of the user.
    /// </param>
    /// <param name="currentPassword">
    /// Plain password in use.
    /// </param>
    /// <param name="newPassword">
    /// New plain password.
    /// </param>
    /// <param name="token">
    /// Plain token of the current session, which stays open.
    /// </param>
    /// <param name="cancellationToken">
    /// Token to cancel the operation.
    /// </param>
    /// <returns>
    /// <see cref="UserError.NotFound"/>, <see cref="UserError.WrongPassword"/>, or
    /// <see langword="null"/> if it was changed.
    /// </returns>
    /// <exception cref="ArgumentOutOfRangeException">
    /// The password is too short.
    /// </exception>
    Task<UserError?> ChangeOwnPasswordAsync(
        Guid userId,
        string currentPassword,
        string newPassword,
        string token,
        CancellationToken cancellationToken
    );
    /// <summary>
    /// Deletes another user with all their data.
    /// </summary>
    /// <param name="userId">
    /// Public identifier of the user.
    /// </param>
    /// <param name="currentUserId">
    /// Public identifier of the administrator who makes the change.
    /// </param>
    /// <param name="cancellationToken">
    /// Token to cancel the operation.
    /// </param>
    /// <returns>
    /// <see cref="UserError.NotFound"/>, <see cref="UserError.OwnAccount"/>,
    /// <see cref="UserError.LastAdministrator"/>, or <see langword="null"/> if it was deleted.
    /// </returns>
    Task<UserError?> DeleteAsync(
        Guid userId,
        Guid currentUserId,
        CancellationToken cancellationToken
    );

    #endregion
}
