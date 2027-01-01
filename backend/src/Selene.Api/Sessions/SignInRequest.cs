// ==============================
// USINGS
// ==============================

// Standard:
using System.ComponentModel.DataAnnotations;

// Internal:
using Selene.Domain.Sessions;
using Selene.Domain.Users;




// ==============================
// NAMESPACE
// ==============================

namespace Selene.Api.Sessions;




// ==============================
// CLASS
// ==============================

/// <summary>
/// Data to sign in.
/// </summary>
public sealed class SignInRequest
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
    [Required(AllowEmptyStrings = true)]
    public required string Password { get; init; }
    /// <summary>
    /// Name of the device or browser, shown to the user.
    /// </summary>
    [Required]
    [StringLength(maximumLength: Session.DeviceNameMaxLength)]
    public required string DeviceName { get; init; }

    #endregion
}
