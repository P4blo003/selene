// ==============================
// NAMESPACE
// ==============================

namespace Selene.Api.Sessions;




// ==============================
// RECORD
// ==============================

/// <summary>
/// User who is signed in.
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
public sealed record CurrentUserResponse(Guid Id, string Username, bool IsAdministrator);
