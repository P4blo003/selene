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
/// New password of another user.
/// </summary>
public sealed class ResetUserPasswordRequest
{
    #region Properties

    /// <summary>
    /// Plain password. It is never saved or logged.
    /// </summary>
    // Spaces are valid characters. MinLength already rejects an empty password.
    [Required(AllowEmptyStrings = true)]
    [MinLength(length: PasswordPolicy.MinLength)]
    public required string Password { get; init; }

    #endregion
}
