// ==============================
// NAMESPACE
// ==============================

namespace Selene.Domain.Users;




// ==============================
// CLASS
// ==============================

/// <summary>
/// Rules that every password must follow.
/// </summary>
public static class PasswordPolicy
{
    #region Constants

    /// <summary>
    /// Minimum number of characters required in a password.
    /// </summary>
    public const int MinLength = 12;

    #endregion
}
