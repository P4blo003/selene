// ==============================
// USINGS
// ==============================

// Standard:
using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;

// Internal:
using Selene.Application.Sessions;




// ==============================
// NAMESPACE
// ==============================

namespace Selene.Api.Sessions;




// ==============================
// CLASS
// ==============================

/// <summary>
/// Endpoints of the session of the current user.
/// </summary>
[ApiController]
[Route(template: "api/session")]
public sealed class SessionController : ControllerBase
{
    #region Fields

    /// <summary>
    /// Sessions of the users.
    /// </summary>
    private readonly ISessionService _sessions;

    #endregion


    #region Constructors

    /// <summary>
    /// Initializes the controller.
    /// </summary>
    /// <param name="sessions">
    /// Sessions of the users.
    /// </param>
    public SessionController(ISessionService sessions)
    {
        this._sessions = sessions;
    }

    #endregion


    #region Methods

    /// <summary>
    /// Gets the user who is signed in.
    /// </summary>
    /// <returns>
    /// 200 with the user, or 401 if there is no valid session.
    /// </returns>
    [HttpGet]
    [ProducesResponseType<CurrentUserResponse>(statusCode: StatusCodes.Status200OK)]
    [ProducesResponseType<ProblemDetails>(statusCode: StatusCodes.Status401Unauthorized)]
    public ActionResult<CurrentUserResponse> GetCurrentUser()
    {
        return new CurrentUserResponse(
            Id: Guid.Parse(input: this.User.FindFirstValue(ClaimTypes.NameIdentifier)!),
            Username: this.User.FindFirstValue(ClaimTypes.Name)!,
            IsAdministrator: this.User.IsInRole(SessionAuthenticationHandler.AdministratorRole)
        );
    }
    /// <summary>
    /// Signs in and sends the session in a cookie.
    /// </summary>
    /// <param name="request">
    /// Data to sign in.
    /// </param>
    /// <param name="cancellationToken">
    /// Token to cancel the operation.
    /// </param>
    /// <returns>
    /// 200 with the user, 400 if the data is not valid, 401 if the username or the password is
    /// wrong, or 429 if there were too many attempts.
    /// </returns>
    [HttpPost]
    [AllowAnonymous]
    [EnableRateLimiting(policyName: SignInRateLimit.PolicyName)]
    [ProducesResponseType<CurrentUserResponse>(statusCode: StatusCodes.Status200OK)]
    [ProducesResponseType<ValidationProblemDetails>(statusCode: StatusCodes.Status400BadRequest)]
    [ProducesResponseType<ProblemDetails>(statusCode: StatusCodes.Status401Unauthorized)]
    [ProducesResponseType<ProblemDetails>(statusCode: StatusCodes.Status429TooManyRequests)]
    public async Task<ActionResult<CurrentUserResponse>> SignInAsync(
        SignInRequest request,
        CancellationToken cancellationToken
    )
    {
        CreatedSession? session = await this._sessions.SignInAsync(
            username: request.Username,
            password: request.Password,
            deviceName: request.DeviceName,
            cancellationToken: cancellationToken
        );

        if (session is null)
        {
            return this.Problem(
                statusCode: StatusCodes.Status401Unauthorized,
                title: "The username or the password is wrong."
            );
        }

        SessionCookie.Write(context: this.HttpContext, token: session.Token);

        return new CurrentUserResponse(
            Id: session.User.PublicId,
            Username: session.User.Username,
            IsAdministrator: session.User.IsAdministrator
        );
    }
    /// <summary>
    /// Ends the current session.
    /// </summary>
    /// <param name="cancellationToken">
    /// Token to cancel the operation.
    /// </param>
    /// <returns>
    /// 204 if the session was ended, or 401 if there was no valid session.
    /// </returns>
    [HttpDelete]
    [ProducesResponseType(statusCode: StatusCodes.Status204NoContent)]
    [ProducesResponseType<ProblemDetails>(statusCode: StatusCodes.Status401Unauthorized)]
    public async Task<IActionResult> SignOutAsync(CancellationToken cancellationToken)
    {
        string? token = SessionCookie.Read(request: this.Request);

        if (token is not null)
        {
            await this._sessions.SignOutAsync(token: token, cancellationToken: cancellationToken);
        }

        SessionCookie.Delete(context: this.HttpContext);

        return this.NoContent();
    }

    #endregion
}
