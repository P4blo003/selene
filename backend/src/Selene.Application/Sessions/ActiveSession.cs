// ==============================
// USINGS
// ==============================

// Internal:
using Selene.Domain.Users;




// ==============================
// NAMESPACE
// ==============================

namespace Selene.Application.Sessions;




// ==============================
// RECORD
// ==============================

/// <summary>
/// Valid session of a request.
/// </summary>
/// <param name="User">
/// User who owns the session.
/// </param>
/// <param name="WasRenewed">
/// Whether the session has just been extended.
/// </param>
public sealed record ActiveSession(User User, bool WasRenewed);
