// ==============================
// NAMESPACE
// ==============================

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
    /// Checks a username and removes its surrounding spaces.
    /// </summary>
    /// <param name="username">
    /// Name used to sign in.
    /// </param>
    /// <returns>
    /// Name ready to be saved.
    /// </returns>
    /// <exception cref="ArgumentException">
    /// The username is empty or only white space.
    /// </exception>
    /// <exception cref="ArgumentOutOfRangeException">
    /// The username is longer than <see cref="UsernameMaxLength"/>.
    /// </exception>
    private static string NormalizeUsername(string username)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(argument: username);

        string trimmedUsername = username.Trim();

        ArgumentOutOfRangeException.ThrowIfGreaterThan(
            value: trimmedUsername.Length,
            other: User.UsernameMaxLength,
            paramName: nameof(username)
        );

        return trimmedUsername;
    }

    /// <summary>
    /// Creates a new user.
    /// </summary>
    /// <param name="username">
    /// Name used to sign in. Surrounding spaces are removed.
    /// </param>
    /// <param name="passwordHash">
    /// Hash of the password, never the plain password.
    /// </param>
    /// <param name="isAdministrator">
    /// Whether the user can manage the server.
    /// </param>
    /// <param name="canViewAdult">
    /// Whether the user can see adult (+18) and unclassified content.
    /// </param>
    /// <returns>
    /// New user, not saved yet.
    /// </returns>
    /// <exception cref="ArgumentException">
    /// A text is empty or only white space.
    /// </exception>
    /// <exception cref="ArgumentOutOfRangeException">
    /// The username is longer than <see cref="UsernameMaxLength"/>.
    /// </exception>
    public static User NewUser(
        string username,
        string passwordHash,
        bool isAdministrator,
        bool canViewAdult
    )
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(argument: passwordHash);

        return new User(
            username: NormalizeUsername(username: username),
            passwordHash: passwordHash
        )
        {
            IsAdministrator = isAdministrator,
            CanViewAdult = canViewAdult
        };
    }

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
        return NewUser(
            username: username,
            passwordHash: passwordHash,
            isAdministrator: true,
            canViewAdult: true
        );
    }

    /// <summary>
    /// Changes the name and the permissions.
    /// </summary>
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
    /// <exception cref="ArgumentException">
    /// The username is empty or only white space.
    /// </exception>
    /// <exception cref="ArgumentOutOfRangeException">
    /// The username is longer than <see cref="UsernameMaxLength"/>.
    /// </exception>
    public void Update(string username, bool isAdministrator, bool isDisabled, bool canViewAdult)
    {
        this.Username = NormalizeUsername(username: username);
        this.IsAdministrator = isAdministrator;
        this.IsDisabled = isDisabled;
        this.CanViewAdult = canViewAdult;
    }

    #endregion
}
