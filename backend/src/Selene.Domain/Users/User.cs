// ==============================
// NAMESPACE
// ==============================

// Internal:
namespace Selene.Domain.Users;




// ==============================
// CLASS
// ==============================

/// <summary>
/// Person who can sign in to Selene.
/// </summary>
public sealed class User
{
    #region Constants

    /// <summary>
    /// Maximum number of characters allowed in <see cref="Username"/>.
    /// </summary>
    public const int UsernameMaxLength = 100;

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
    /// Unique name used to sign in.
    /// </summary>
    public string Username { get; private set; }
    /// <summary>
    /// Hash of the password. The plain password is never stored.
    /// </summary>
    public string PasswordHash { get; private set; }
    /// <summary>
    /// Whether the user can manage the server.
    /// </summary>
    public bool IsAdministrator { get; private set; }
    /// <summary>
    /// Whether the user is blocked from accessing the server.
    /// </summary>
    public bool IsDisabled { get; private set; }
    /// <summary>
    /// Whether the user can see adult (+18) and unclassified content.
    /// </summary>
    public bool CanViewAdult { get; private set; }

    #endregion


    #region Constructors

    /// <summary>
    /// Initializes a user without any permissions.
    /// </summary>
    /// <param name="username">
    /// Name used to sign in, already validated.
    /// </param>
    /// <param name="passwordHash">
    /// Hash of the password.
    /// </param>
    private User(string username, string passwordHash)
    {
        this.Username = username;
        this.PasswordHash = passwordHash;

        this.PublicId = Guid.CreateVersion7();
    }

    #endregion


    #region Methods

    /// <summary>
    /// Creates a new administrator of the server, who can also see adult
    /// content.
    /// </summary>
    /// <param name="username">
    /// Name used to sign in. Surrounding spaces are removed.
    /// </param>
    /// <param name="passwordHash">
    /// Hash of the password, never the plain password.
    /// </param>
    /// <returns>
    /// New administrator, not saved yet.
    /// </returns>
    /// <exception cref="ArgumentException">
    /// An argument is empty or only white space.
    /// </exception>
    /// <exception cref="ArgumentOutOfRangeException">
    /// The username is longer than <see cref="UsernameMaxLength"/>.
    /// </exception>
    public static User NewAdministrator(string username, string passwordHash)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(argument: username);
        ArgumentException.ThrowIfNullOrWhiteSpace(argument: passwordHash);

        string trimmedUsername = username.Trim();

        ArgumentOutOfRangeException.ThrowIfGreaterThan(
            value: trimmedUsername.Length,
            other: User.UsernameMaxLength,
            paramName: nameof(username)
        );

        return new User(username: trimmedUsername, passwordHash: passwordHash)
        {
            IsAdministrator = true,
            CanViewAdult = true
        };
    }

    #endregion
}
