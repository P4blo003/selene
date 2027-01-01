// ==============================
// NAMESPACE
// ==============================

namespace Selene.Domain.Sessions;




// ==============================
// CLASS
// ==============================

/// <summary>
/// Signed-in device of a user.
/// </summary>
public sealed class Session
{
    #region Constants

    /// <summary>
    /// Maximum number of characters allowed in <see cref="DeviceName"/>.
    /// </summary>
    public const int DeviceNameMaxLength = 100;
    /// <summary>
    /// Days without use after which a session expires.
    /// </summary>
    public const int LifetimeDays = 30;
    /// <summary>
    /// Minimum hours between two renewals, to avoid a database write in every request.
    /// </summary>
    public const int RenewalIntervalHours = 1;

    #endregion


    #region Properties

    /// <summary>
    /// Internal identifier, assigned by the database. Never exposed by
    /// the API.
    /// </summary>
    public int Id { get; private set; }
    /// <summary>
    /// Public identifier (GUID v7), the only one exposed by the API.
    /// </summary>
    public Guid PublicId { get; private set; }
    /// <summary>
    /// Internal identifier of the user who owns the session.
    /// </summary>
    public int UserId { get; private set; }
    /// <summary>
    /// Name of the device or browser, shown to the user.
    /// </summary>
    public string DeviceName { get; private set; }
    /// <summary>
    /// Hash of the session token. The plain token is never stored.
    /// </summary>
    public string TokenHash { get; private set; }
    /// <summary>
    /// Last time the session was renewed, in UTC.
    /// </summary>
    public DateTime LastSeenAt { get; private set; }
    /// <summary>
    /// Time from which the session is no longer valid, in UTC.
    /// </summary>
    public DateTime ExpiresAt { get; private set; }

    #endregion


    #region Constructors

    /// <summary>
    /// Initializes a session without dates.
    /// </summary>
    /// <param name="userId">
    /// Internal identifier of the user, already validated.
    /// </param>
    /// <param name="deviceName">
    /// Name of the device, already validated.
    /// </param>
    /// <param name="tokenHash">
    /// Hash of the session token.
    /// </param>
    private Session(int userId, string deviceName, string tokenHash)
    {
        this.UserId = userId;
        this.DeviceName = deviceName;
        this.TokenHash = tokenHash;

        this.PublicId = Guid.CreateVersion7();
    }

    #endregion


    #region Methods

    /// <summary>
    /// Creates a new session that starts now.
    /// </summary>
    /// <param name="userId">
    /// Internal identifier of the user, already saved.
    /// </param>
    /// <param name="deviceName">
    /// Name of the device. Surrounding spaces are removed.
    /// </param>
    /// <param name="tokenHash">
    /// Hash of the session token, never the plain token.
    /// </param>
    /// <param name="utcNow">
    /// Current time, in UTC.
    /// </param>
    /// <returns>
    /// New session, not saved yet.
    /// </returns>
    /// <exception cref="ArgumentException">
    /// A text is empty or only white space.
    /// </exception>
    /// <exception cref="ArgumentOutOfRangeException">
    /// The user identifier is not positive, or the device name is longer
    /// than <see cref="DeviceNameMaxLength"/>.
    /// </exception>
    public static Session NewSession(
        int userId,
        string deviceName,
        string tokenHash,
        DateTime utcNow
    )
    {
        ArgumentOutOfRangeException.ThrowIfNegativeOrZero(value: userId);

        ArgumentException.ThrowIfNullOrWhiteSpace(argument: deviceName);
        ArgumentException.ThrowIfNullOrWhiteSpace(argument: tokenHash);

        string trimmedDeviceName = deviceName.Trim();

        ArgumentOutOfRangeException.ThrowIfGreaterThan(
            value: trimmedDeviceName.Length,
            other: Session.DeviceNameMaxLength,
            paramName: nameof(deviceName)
        );

        Session session = new Session(
            userId: userId,
            deviceName: trimmedDeviceName,
            tokenHash: tokenHash
        );

        session.Renew(utcNow: utcNow);

        return session;
    }

    /// <summary>
    /// Extends the session for another <see cref="LifetimeDays"/> days.
    /// </summary>
    /// <param name="utcNow">
    /// Current time, in UTC.
    /// </param>
    public void Renew(DateTime utcNow)
    {
        this.LastSeenAt = utcNow;
        this.ExpiresAt = utcNow.AddDays(Session.LifetimeDays);
    }

    /// <summary>
    /// Checks whether the session is no longer valid.
    /// </summary>
    /// <param name="utcNow">
    /// Current time, in UTC.
    /// </param>
    /// <returns>
    /// <see langword="true"/> if the session has expired; otherwise,
    /// <see langword="false"/>.
    /// </returns>
    public bool IsExpired(DateTime utcNow)
    {
        return utcNow >= this.ExpiresAt;
    }

    /// <summary>
    /// Checks whether enough time has passed to renew the session.
    /// </summary>
    /// <param name="utcNow">
    /// Current time, in UTC.
    /// </param>
    /// <returns>
    /// <see langword="true"/> if the session should be renewed; otherwise,
    /// <see langword="false"/>.
    /// </returns>
    public bool NeedsRenewal(DateTime utcNow)
    {
        return utcNow >= this.LastSeenAt.AddHours(Session.RenewalIntervalHours);
    }

    #endregion
}
