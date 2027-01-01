// ==============================
// USINGS
// ==============================

// Internal:
using Selene.Domain.Users;




// ==============================
// NAMESPACE
// ==============================

namespace Selene.Application.Users;




// ==============================
// RECORD
// ==============================

/// <summary>
/// Result of saving a user.
/// </summary>
/// <param name="User">
/// Saved user, or <see langword="null"/> if it was rejected.
/// </param>
/// <param name="Error">
/// Why it was rejected, or <see langword="null"/> if it was saved.
/// </param>
public sealed record UserResult(User? User, UserError? Error);
