// ==============================
// USINGS
// ==============================

// Standard:
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;

// Internal:
using Selene.Api.Sessions;
using Selene.Application.Users;




// ==============================
// NAMESPACE
// ==============================

namespace Selene.Api.Users;




// ==============================
// CLASS
// ==============================

/// <summary>
/// Endpoints of the account of the current user.
/// </summary>
[ApiController]
[Route(template: "api/account")]
public sealed class AccountController : ControllerBase
{
    #region Fields

    /// <summary>
    /// Management of the users.
    /// </summary>
    private readonly IUserService _users;

    #endregion


    #region Constructors

    /// <summary>
    /// Initializes the controller.
    /// </summary>
    /// <param name="users">
    /// Management of the users.
    /// </param>
    public AccountController(IUserService users)
    {
        this._users = users;
    }

    #endregion


    #region Methods

    /// <summary>
    /// Changes the password of the current user.
    /// </summary>
    /// <param name="request">
    /// Current and new passwords.
    /// </param>
    /// <param name="cancellationToken">
    /// Token to cancel the operation.
    /// </param>
    /// <returns>
    /// 204 if it was changed, 400 if the new password is not valid, 403 if the current one is
    /// wrong, or 429 if there were too many attempts.
    /// </returns>
    [HttpPut(template: "password")]
    // The same limit as signing in, because it can also be used to guess a password.
    [EnableRateLimiting(policyName: SignInRateLimit.PolicyName)]
    [ProducesResponseType(statusCode: StatusCodes.Status204NoContent)]
    [ProducesResponseType<ValidationProblemDetails>(statusCode: StatusCodes.Status400BadRequest)]
    [ProducesResponseType<ProblemDetails>(statusCode: StatusCodes.Status401Unauthorized)]
    [ProducesResponseType<ProblemDetails>(statusCode: StatusCodes.Status403Forbidden)]
    [ProducesResponseType<ProblemDetails>(statusCode: StatusCodes.Status429TooManyRequests)]
    public async Task<IActionResult> ChangePasswordAsync(
        ChangeOwnPasswordRequest request,
        CancellationToken cancellationToken
    )
    {
        UserError? error = await this._users.ChangeOwnPasswordAsync(
            userId: this.User.GetUserId(),
            currentPassword: request.CurrentPassword,
            newPassword: request.NewPassword,
            // Without a token, there would be no session.
            token: SessionCookie.Read(request: this.Request)!,
            cancellationToken: cancellationToken
        );

        return error is null
            ? this.NoContent()
            : UserProblem.Create(controller: this, error: error.Value);
    }

    #endregion
}
