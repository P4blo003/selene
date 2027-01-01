// ==============================
// USINGS
// ==============================

// Internal:
using Selene.Application.Sessions;
using Selene.Domain.Users;




// ==============================
// NAMESPACE
// ==============================

namespace Selene.Application.Users;




// ==============================
// CLASS
// ==============================

/// <inheritdoc cref="IUserService"/>
public sealed class UserService : IUserService
{
    #region Fields

    /// <summary>
    /// Access to the saved users.
    /// </summary>
    private readonly IUserRepository _users;
    /// <summary>
    /// Protects and checks the passwords.
    /// </summary>
    private readonly IPasswordHasher _passwordHasher;

    #endregion


    #region Constructors

    /// <summary>
    /// Initializes the service.
    /// </summary>
    /// <param name="users">
    /// Access to the saved users.
    /// </param>
    /// <param name="passwordHasher">
    /// Protects and checks the passwords.
    /// </param>
    public UserService(IUserRepository users, IPasswordHasher passwordHasher)
    {
        this._users = users;
        this._passwordHasher = passwordHasher;
    }

    #endregion


    #region Methods

    /// <summary>
    /// Calculates the hash of a new password.
    /// </summary>
    /// <param name="password">
    /// Plain password.
    /// </param>
    /// <returns>
    /// Hash ready to be saved.
    /// </returns>
    /// <exception cref="ArgumentOutOfRangeException">
    /// The password is too short.
    /// </exception>
    private string HashNewPassword(string password)
    {
        ArgumentOutOfRangeException.ThrowIfLessThan(
            value: password.Length,
            other: PasswordPolicy.MinLength,
            paramName: nameof(password)
        );

        return this._passwordHasher.Hash(password: password);
    }

    /// <inheritdoc/>
    public Task<IReadOnlyList<User>> GetAllAsync(CancellationToken cancellationToken)
    {
        return this._users.GetAllAsync(cancellationToken: cancellationToken);
    }

    /// <inheritdoc/>
    public Task<User?> FindAsync(Guid userId, CancellationToken cancellationToken)
    {
        return this._users.FindByPublicIdAsync(
            publicId: userId,
            cancellationToken: cancellationToken
        );
    }

    /// <inheritdoc/>
    public async Task<UserResult> CreateAsync(
        string username,
        string password,
        bool isAdministrator,
        bool canViewAdult,
        CancellationToken cancellationToken
    )
    {
        User user = User.NewUser(
            username: username,
            passwordHash: this.HashNewPassword(password: password),
            isAdministrator: isAdministrator,
            canViewAdult: canViewAdult
        );

        UserError? error = await this._users.AddAsync(
            user: user,
            cancellationToken: cancellationToken
        );

        return new UserResult(User: error is null ? user : null, Error: error);
    }

    /// <inheritdoc/>
    public async Task<UserResult> UpdateAsync(
        Guid userId,
        Guid currentUserId,
        string username,
        bool isAdministrator,
        bool isDisabled,
        bool canViewAdult,
        CancellationToken cancellationToken
    )
    {
        if (userId == currentUserId && (!isAdministrator || isDisabled))
        {
            return new UserResult(User: null, Error: UserError.OwnAccount);
        }

        User? user = await this.FindAsync(userId: userId, cancellationToken: cancellationToken);

        if (user is null)
        {
            return new UserResult(User: null, Error: UserError.NotFound);
        }

        user.Update(
            username: username,
            isAdministrator: isAdministrator,
            isDisabled: isDisabled,
            canViewAdult: canViewAdult
        );

        UserError? error = await this._users.UpdateAsync(
            user: user,
            cancellationToken: cancellationToken
        );

        return new UserResult(User: error is null ? user : null, Error: error);
    }

    /// <inheritdoc/>
    public async Task<UserError?> ResetPasswordAsync(
        Guid userId,
        Guid currentUserId,
        string password,
        CancellationToken cancellationToken
    )
    {
        // Their own password needs the current one, in case someone finds the session open.
        if (userId == currentUserId)
        {
            return UserError.OwnAccount;
        }

        User? user = await this.FindAsync(userId: userId, cancellationToken: cancellationToken);

        if (user is null)
        {
            return UserError.NotFound;
        }

        return await this._users.UpdatePasswordAsync(
            id: user.Id,
            passwordHash: this.HashNewPassword(password: password),
            keptTokenHash: null,
            cancellationToken: cancellationToken
        );
    }

    /// <inheritdoc/>
    public async Task<UserError?> ChangeOwnPasswordAsync(
        Guid userId,
        string currentPassword,
        string newPassword,
        string token,
        CancellationToken cancellationToken
    )
    {
        User? user = await this.FindAsync(userId: userId, cancellationToken: cancellationToken);

        if (user is null)
        {
            return UserError.NotFound;
        }

        if (!this._passwordHasher.Verify(password: currentPassword, hash: user.PasswordHash))
        {
            return UserError.WrongPassword;
        }

        return await this._users.UpdatePasswordAsync(
            id: user.Id,
            passwordHash: this.HashNewPassword(password: newPassword),
            keptTokenHash: SessionToken.Hash(token: token),
            cancellationToken: cancellationToken
        );
    }

    /// <inheritdoc/>
    public async Task<UserError?> DeleteAsync(
        Guid userId,
        Guid currentUserId,
        CancellationToken cancellationToken
    )
    {
        if (userId == currentUserId)
        {
            return UserError.OwnAccount;
        }

        User? user = await this.FindAsync(userId: userId, cancellationToken: cancellationToken);

        if (user is null)
        {
            return UserError.NotFound;
        }

        return await this._users.RemoveAsync(id: user.Id, cancellationToken: cancellationToken);
    }

    #endregion
}
