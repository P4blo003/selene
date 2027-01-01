// ==============================
// USINGS
// ==============================

// Standard:
using System.Threading.RateLimiting;
using Microsoft.AspNetCore.RateLimiting;




// ==============================
// NAMESPACE
// ==============================

namespace Selene.Api.Sessions;




// ==============================
// CLASS
// ==============================

/// <summary>
/// Limits the attempts to sign in, to slow down password guessing.
/// </summary>
public static class SignInRateLimit
{
    #region Constants

    /// <summary>
    /// Name of the policy.
    /// </summary>
    public const string PolicyName = "SignIn";
    /// <summary>
    /// Attempts allowed from the same address in each window.
    /// </summary>
    private const int MaxAttempts = 10;
    /// <summary>
    /// Duration of a window, in minutes.
    /// </summary>
    private const int WindowMinutes = 1;

    #endregion


    #region Methods

    /// <summary>
    /// Adds the policy to the rate limiter.
    /// </summary>
    /// <param name="options">
    /// Options of the rate limiter.
    /// </param>
    public static void Configure(RateLimiterOptions options)
    {
        options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;

        options.AddPolicy(
            policyName: PolicyName,
            partitioner: context => RateLimitPartition.GetFixedWindowLimiter(
                partitionKey: context.Connection.RemoteIpAddress?.ToString() ?? string.Empty,
                factory: _ => new FixedWindowRateLimiterOptions
                {
                    PermitLimit = MaxAttempts,
                    Window = TimeSpan.FromMinutes(WindowMinutes)
                }
            )
        );
    }

    #endregion
}
