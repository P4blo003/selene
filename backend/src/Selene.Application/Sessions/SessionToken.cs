// ==============================
// USINGS
// ==============================

// Standard:
using System.Buffers.Text;
using System.Security.Cryptography;
using System.Text;




// ==============================
// NAMESPACE
// ==============================

namespace Selene.Application.Sessions;




// ==============================
// CLASS
// ==============================

/// <summary>
/// Creates the secret tokens that identify the sessions.
/// </summary>
public static class SessionToken
{
    #region Constants

    /// <summary>
    /// Size of a token, in random bytes.
    /// </summary>
    private const int Size = 32;

    #endregion


    #region Methods

    /// <summary>
    /// Creates a random token.
    /// </summary>
    /// <returns>
    /// Plain token, which only the client keeps.
    /// </returns>
    public static string Create()
    {
        return Base64Url.EncodeToString(source: RandomNumberGenerator.GetBytes(count: Size));
    }

    /// <summary>
    /// Calculates the hash of a token. A fast hash is enough, because a random token cannot be
    /// guessed like a password.
    /// </summary>
    /// <param name="token">
    /// Plain token.
    /// </param>
    /// <returns>
    /// Hash to save in the database.
    /// </returns>
    public static string Hash(string token)
    {
        byte[] hash = SHA256.HashData(source: Encoding.UTF8.GetBytes(s: token));

        return Convert.ToHexString(inArray: hash);
    }

    #endregion
}
