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
/// New password of the current user.
/// </summary>
public sealed class ChangeOwnPasswordRequest
{
    #region Properties

    /// <summary>
    /// Plain password in use. It is never saved or logged.
    /// </summary>
    [Required(AllowEmptyStrings = true)]
    public required string CurrentPassword { get; init; }
    /// <summary>
    /// New plain password. It is never saved or logged.
    /// </summary>
    // Spaces are valid characters. MinLength already rejects an empty password.
    [Required(AllowEmptyStrings = true)]
    [MinLength(length: PasswordPolicy.MinLength)]
    public required string NewPassword { get; init; }

    #endregion
}
