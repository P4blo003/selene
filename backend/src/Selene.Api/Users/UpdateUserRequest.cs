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
/// New name and permissions of a user.
/// </summary>
public sealed class UpdateUserRequest
{
    #region Properties

    /// <summary>
    /// Name used to sign in.
    /// </summary>
    [Required]
    [StringLength(maximumLength: User.UsernameMaxLength)]
    public required string Username { get; init; }
    /// <summary>
    /// Whether the user can manage the server.
    /// </summary>
    public required bool IsAdministrator { get; init; }
    /// <summary>
    /// Whether the user is blocked from accessing the server.
    /// </summary>
    public required bool IsDisabled { get; init; }
    /// <summary>
    /// Whether the user can see adult (+18) and unclassified content.
    /// </summary>
    public required bool CanViewAdult { get; init; }

    #endregion
}
