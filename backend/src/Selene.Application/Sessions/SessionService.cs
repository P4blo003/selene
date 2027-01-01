// ==============================
// USINGS
// ==============================

// Internal:
using Selene.Application.Users;
using Selene.Domain.Sessions;
using Selene.Domain.Users;




// ==============================
// NAMESPACE
// ==============================

namespace Selene.Application.Sessions;




// ==============================
// CLASS
// ==============================

/// <inheritdoc cref="ISessionService"/>
public sealed class SessionService : ISessionService
{
    #region Fields

    /// <summary>
    /// Access to the saved sessions.
    /// </summary>
    private readonly ISessionRepository _sessions;
    /// <summary>
    /// Access to the saved users.
    /// </summary>
    private readonly IUserRepository _users;
    /// <summary>
    /// Checks the passwords.
    /// </summary>
    private readonly IPasswordHasher _passwordHasher;
    /// <summary>
    /// Provides the current time.
    /// </summary>
    private readonly TimeProvider _timeProvider;

    #endregion


    #region Constructors

    /// <summary>
    /// Initializes the service.
    /// </summary>
    /// <param name="sessions">
    /// Access to the saved sessions.
    /// </param>
    /// <param name="users">
    /// Access to the saved users.
    /// </param>
    /// <param name="passwordHasher">
    /// Checks the passwords.
    /// </param>
    /// <param name="timeProvider">
    /// Provides the current time.
    /// </param>
    public SessionService(
        ISessionRepository sessions,
        IUserRepository users,
        IPasswordHasher passwordHasher,
        TimeProvider timeProvider
    )
    {
        this._sessions = sessions;
        this._users = users;
        this._passwordHasher = passwordHasher;
        this._timeProvider = timeProvider;
    }

    #endregion


    #region Methods

    /// <inheritdoc/>
    public async Task<CreatedSession?> SignInAsync(
        string username,
        string password,
        string deviceName,
        CancellationToken cancellationToken
    )
    {
        User? user = await this._users.FindByUsernameAsync(
            username: username.Trim(),
            cancellationToken: cancellationToken
        );

        if (user is null)
        {
            // Takes as long as a wrong password, so the time does not reveal which users exist.
            this._passwordHasher.Hash(password: password);

            return null;
        }

        if (!this._passwordHasher.Verify(password: password, hash: user.PasswordHash)
            || user.IsDisabled)
        {
            return null;
        }

        DateTime utcNow = this._timeProvider.GetUtcNow().UtcDateTime;
        string token = SessionToken.Create();

        Session session = Session.NewSession(
            userId: user.Id,
            deviceName: deviceName,
            tokenHash: SessionToken.Hash(token: token),
            utcNow: utcNow
        );

        await this._sessions.RemoveExpiredAsync(
            utcNow: utcNow,
            cancellationToken: cancellationToken
        );
        await this._sessions.AddAsync(session: session, cancellationToken: cancellationToken);

        return new CreatedSession(User: user, Token: token);
    }

    /// <inheritdoc/>
    public async Task<ActiveSession?> AuthenticateAsync(
        string token,
        CancellationToken cancellationToken
    )
    {
        Session? session = await this._sessions.FindByTokenHashAsync(
            tokenHash: SessionToken.Hash(token: token),
            cancellationToken: cancellationToken
        );

        DateTime utcNow = this._timeProvider.GetUtcNow().UtcDateTime;

        if (session is null || session.IsExpired(utcNow: utcNow))
        {
            return null;
        }

        // Read in every request, so a disabled user loses the access at once.
        User? user = await this._users.FindByIdAsync(
            id: session.UserId,
            cancellationToken: cancellationToken
        );

        if (user is null || user.IsDisabled)
        {
            return null;
        }

        bool needsRenewal = session.NeedsRenewal(utcNow: utcNow);

        if (needsRenewal)
        {
            session.Renew(utcNow: utcNow);

            await this._sessions.SaveRenewalAsync(
                session: session,
                cancellationToken: cancellationToken
            );
        }

        return new ActiveSession(User: user, WasRenewed: needsRenewal);
    }

    /// <inheritdoc/>
    public Task SignOutAsync(string token, CancellationToken cancellationToken)
    {
        return this._sessions.RemoveAsync(
            tokenHash: SessionToken.Hash(token: token),
            cancellationToken: cancellationToken
        );
    }

    #endregion
}
