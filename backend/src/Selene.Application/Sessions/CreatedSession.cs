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
/// Session of a user who has just signed in.
/// </summary>
/// <param name="User">
/// User who owns the session.
/// </param>
/// <param name="Token">
/// Plain token. It cannot be recovered later.
/// </param>
public sealed record CreatedSession(User User, string Token);
