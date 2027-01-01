// ==============================
// USINGS
// ==============================

// Internal:
using Selene.Domain.Users;




// ==============================
// NAMESPACE
// ==============================

namespace Selene.Api.Users;




// ==============================
// RECORD
// ==============================

/// <summary>
/// User, as the administrators see it.
/// </summary>
/// <param name="Id">
/// Public identifier of the user.
/// </param>
/// <param name="Username">
/// Name used to sign in.
/// </param>
/// <param name="IsAdministrator">
/// Whether the user can manage the server.
/// </param>
/// <param name="IsDisabled">
/// Whether the user is blocked from accessing the server.
/// </param>
/// <param name="CanViewAdult">
/// Whether the user can see adult (+18) and unclassified content.
/// </param>
public sealed record UserResponse(
    Guid Id,
    string Username,
    bool IsAdministrator,
    bool IsDisabled,
    bool CanViewAdult
)
{
    #region Methods

    /// <summary>
    /// Creates the response of a user.
    /// </summary>
    /// <param name="user">
    /// Saved user.
    /// </param>
    /// <returns>
    /// Data that the API exposes.
    /// </returns>
    public static UserResponse FromUser(User user)
    {
        return new UserResponse(
            Id: user.PublicId,
            Username: user.Username,
            IsAdministrator: user.IsAdministrator,
            IsDisabled: user.IsDisabled,
            CanViewAdult: user.CanViewAdult
        );
    }

    #endregion
}
