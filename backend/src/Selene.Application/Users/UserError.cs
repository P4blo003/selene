// ==============================
// NAMESPACE
// ==============================

namespace Selene.Application.Users;




// ==============================
// ENUM
// ==============================

/// <summary>
/// Reasons why an operation with a user is rejected.
/// </summary>
public enum UserError
{
    /// <summary>
    /// The user does not exist.
    /// </summary>
    NotFound,
    /// <summary>
    /// Another user has the same name.
    /// </summary>
    UsernameTaken,
    /// <summary>
    /// Administrators cannot do this to themselves.
    /// </summary>
    OwnAccount,
    /// <summary>
    /// The server would have no active administrator.
    /// </summary>
    LastAdministrator,
    /// <summary>
    /// The current password is wrong.
    /// </summary>
    WrongPassword
}
