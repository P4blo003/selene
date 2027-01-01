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

namespace Selene.Api.Setup;




// ==============================
// CLASS
// ==============================

/// <summary>
/// Data of the first administrator.
/// </summary>
public sealed class CreateAdministratorRequest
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

    #endregion
}
