// ==============================
// USINGS
// ==============================

// Internal:
using Selene.Application.Users;
using Selene.Domain.Users;




// ==============================
// NAMESPACE
// ==============================

namespace Selene.Application.Setup;




// ==============================
// CLASS
// ==============================

/// <inheritdoc cref="ISetupService"/>
public sealed class SetupService : ISetupService
{
    #region Fields

    /// <summary>
    /// Access to the saved users.
    /// </summary>
    private readonly IUserRepository _users;
    /// <summary>
    /// Protects the password of the administrator.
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
    /// Protects the password of the administrator.
    /// </param>
    public SetupService(IUserRepository users, IPasswordHasher passwordHasher)
    {
        this._users = users;
        this._passwordHasher = passwordHasher;
    }

    #endregion


    #region Methods

    /// <inheritdoc/>
    public Task<bool> IsCompletedAsync(CancellationToken cancellationToken)
    {
        return this._users.AnyAsync(cancellationToken: cancellationToken);
    }
    /// <inheritdoc/>
    public async Task<bool> TryCreateAdministratorAsync(
        string username,
        string password,
        CancellationToken cancellationToken
    )
    {
        ArgumentOutOfRangeException.ThrowIfLessThan(
            value: password.Length,
            other: PasswordPolicy.MinLength,
            paramName: nameof(password)
        );

        // Avoids an expensive hash when the setup is already completed.
        if (await this._users.AnyAsync(cancellationToken: cancellationToken))
        {
            return false;
        }

        User administrator = User.NewAdministrator(
            username: username,
            passwordHash: this._passwordHasher.Hash(password: password)
        );

        return await this._users.TryAddFirstAsync(
            user: administrator,
            cancellationToken: cancellationToken
        );
    }

    #endregion
}
