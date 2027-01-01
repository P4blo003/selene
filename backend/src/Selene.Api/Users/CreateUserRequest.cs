// ==============================
// USINGS
// ==============================

// Standard:
using System.ComponentModel.DataAnnotations;

// Internal:
using Selene.Domain.Users;




// ==============================
// NAMESPACE
// ==============================

namespace Selene.Api.Users;




// ==============================
// CLASS
// ==============================

/// <summary>
/// Data of a new user.
/// </summary>
public sealed class CreateUserRequest
{
    #region Properties

    /// <summary>
    /// Name used to sign in.
    /// </summary>
    [Required]
    [StringLength(maximumLength: User.UsernameMaxLength)]
    public required string Username { get; init; }
    /// <summary>
    /// Plain password. It is never saved or logged.
    /// </summary>
    // Spaces are valid characters. MinLength already rejects an empty password.
    [Required(AllowEmptyStrings = true)]
    [MinLength(length: PasswordPolicy.MinLength)]
    public required string Password { get; init; }
    /// <summary>
    /// Whether the user can manage the server.
    /// </summary>
    public required bool IsAdministrator { get; init; }
    /// <summary>
    /// Whether the user can see adult (+18) and unclassified content.
    /// </summary>
    public required bool CanViewAdult { get; init; }

    #endregion
}
