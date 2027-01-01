// ==============================
// USINGS
// ==============================

// Standard:
using System.Globalization;
using System.Security.Cryptography;
using System.Text;
using System.Text.RegularExpressions;

// External:
using Konscious.Security.Cryptography;

// Internal:
using Selene.Application.Users;




// ==============================
// NAMESPACE
// ==============================

namespace Selene.Infrastructure.Security;




// ==============================
// CLASS
// ==============================

/// <summary>
/// Protects the passwords with Argon2id.
/// </summary>
public sealed partial class Argon2idPasswordHasher : IPasswordHasher
{
    #region Constants

    /// <summary>
    /// Size of the random salt, in bytes.
    /// </summary>
    private const int SaltSize = 16;
    /// <summary>
    /// Size of the hash, in bytes.
    /// </summary>
    private const int HashSize = 32;
    /// <summary>
    /// Memory used to calculate a hash, in KiB (19 MiB).
    /// </summary>
    private const int MemorySize = 19456;
    /// <summary>
    /// Number of passes over the memory.
    /// </summary>
    private const int Iterations = 2;
    /// <summary>
    /// Number of parallel lanes.
    /// </summary>
    private const int Parallelism = 1;

    #endregion


    #region Methods

    /// <summary>
    /// Encodes bytes as Base64 without padding, as the format of the hash requires.
    /// </summary>
    /// <param name="bytes">
    /// Bytes to encode.
    /// </param>
    /// <returns>
    /// Encoded text.
    /// </returns>
    private static string Encode(byte[] bytes)
    {
        return Convert.ToBase64String(inArray: bytes).TrimEnd(trimChar: '=');
    }

    /// <summary>
    /// Decodes a text returned by <see cref="Encode"/>.
    /// </summary>
    /// <param name="text">
    /// Text to decode.
    /// </param>
    /// <returns>
    /// Decoded bytes.
    /// </returns>
    private static byte[] Decode(string text)
    {
        // Base64 needs a length multiple of 4.
        int paddedLength = (text.Length + 3) / 4 * 4;

        return Convert.FromBase64String(s: text.PadRight(paddedLength, '='));
    }

    /// <summary>
    /// Gets the format of a saved hash.
    /// </summary>
    /// <returns>
    /// Regular expression with the parameters, the salt and the hash.
    /// </returns>
    [GeneratedRegex(
        @"^\$argon2id\$v=19\$m=(?<memory>\d+),t=(?<iterations>\d+),p=(?<lanes>\d+)"
            + @"\$(?<salt>[A-Za-z0-9+/]+)\$(?<hash>[A-Za-z0-9+/]+)$"
    )]
    private static partial Regex HashFormat();

    /// <summary>
    /// Runs Argon2id.
    /// </summary>
    /// <param name="password">
    /// Plain password.
    /// </param>
    /// <param name="salt">
    /// Random salt.
    /// </param>
    /// <param name="memorySize">
    /// Memory to use, in KiB.
    /// </param>
    /// <param name="iterations">
    /// Number of passes over the memory.
    /// </param>
    /// <param name="parallelism">
    /// Number of parallel lanes.
    /// </param>
    /// <param name="hashSize">
    /// Size of the hash, in bytes.
    /// </param>
    /// <returns>
    /// Hash of the password.
    /// </returns>
    private static byte[] Derive(
        string password,
        byte[] salt,
        int memorySize,
        int iterations,
        int parallelism,
        int hashSize
    )
    {
        using Argon2id argon2 = new Argon2id(password: Encoding.UTF8.GetBytes(s: password))
        {
            Salt = salt,
            MemorySize = memorySize,
            Iterations = iterations,
            DegreeOfParallelism = parallelism
        };

        return argon2.GetBytes(bc: hashSize);
    }

    /// <inheritdoc/>
    public string Hash(string password)
    {
        byte[] salt = RandomNumberGenerator.GetBytes(count: SaltSize);

        byte[] hash = Derive(
            password: password,
            salt: salt,
            memorySize: MemorySize,
            iterations: Iterations,
            parallelism: Parallelism,
            hashSize: HashSize
        );

        return $"$argon2id$v=19$m={MemorySize},t={Iterations},p={Parallelism}"
            + $"${Encode(bytes: salt)}${Encode(bytes: hash)}";
    }

    /// <inheritdoc/>
    public bool Verify(string password, string hash)
    {
        Match match = HashFormat().Match(input: hash);

        if (!match.Success)
        {
            throw new FormatException(message: "The password hash is not a valid Argon2id hash.");
        }

        byte[] expected = Decode(text: match.Groups["hash"].Value);

        // Uses the saved parameters, which may be older than the current ones.
        byte[] actual = Derive(
            password: password,
            salt: Decode(text: match.Groups["salt"].Value),
            memorySize: int.Parse(match.Groups["memory"].Value, CultureInfo.InvariantCulture),
            iterations: int.Parse(match.Groups["iterations"].Value, CultureInfo.InvariantCulture),
            parallelism: int.Parse(match.Groups["lanes"].Value, CultureInfo.InvariantCulture),
            hashSize: expected.Length
        );

        // Always takes the same time, so it does not reveal how much of the hash is correct.
        return CryptographicOperations.FixedTimeEquals(left: actual, right: expected);
    }

    #endregion
}
