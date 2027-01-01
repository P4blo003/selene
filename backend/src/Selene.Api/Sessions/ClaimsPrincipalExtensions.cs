// ==============================
// USINGS
// ==============================

// Standard:
using System.Security.Claims;




// ==============================
// NAMESPACE
// ==============================

namespace Selene.Api.Sessions;




// ==============================
// CLASS
// ==============================

/// <summary>
/// Reads the data that <see cref="SessionAuthenticationHandler"/> adds to the requests.
/// </summary>
public static class ClaimsPrincipalExtensions
{
    #region Methods

    /// <summary>
    /// Gets the identifier of the user who is signed in.
    /// </summary>
    /// <param name="principal">
    /// User of a request with a session.
    /// </param>
    /// <returns>
    /// Public identifier of the user.
    /// </returns>
    public static Guid GetUserId(this ClaimsPrincipal principal)
    {
        return Guid.Parse(input: principal.FindFirstValue(ClaimTypes.NameIdentifier)!);
    }

    #endregion
}
