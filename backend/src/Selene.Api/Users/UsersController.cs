// ==============================
// USINGS
// ==============================

// Standard:
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

// Internal:
using Selene.Api.Sessions;
using Selene.Application.Users;
using Selene.Domain.Users;




// ==============================
// NAMESPACE
// ==============================

namespace Selene.Api.Users;




// ==============================
// CLASS
// ==============================

/// <summary>
/// Endpoints to manage the users. Only for administrators.
/// </summary>
[ApiController]
[Authorize(Roles = SessionAuthenticationHandler.AdministratorRole)]
[Route(template: "api/users")]
public sealed class UsersController : ControllerBase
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
    public UsersController(IUserService users)
    {
        this._users = users;
    }

    #endregion


    #region Methods

    /// <summary>
    /// Gets every user.
    /// </summary>
    /// <param name="cancellationToken">
    /// Token to cancel the operation.
    /// </param>
    /// <returns>
    /// 200 with the users, ordered by name.
    /// </returns>
    [HttpGet]
    [ProducesResponseType<IEnumerable<UserResponse>>(statusCode: StatusCodes.Status200OK)]
    [ProducesResponseType<ProblemDetails>(statusCode: StatusCodes.Status401Unauthorized)]
    [ProducesResponseType<ProblemDetails>(statusCode: StatusCodes.Status403Forbidden)]
    public async Task<ActionResult<IEnumerable<UserResponse>>> GetAllAsync(
        CancellationToken cancellationToken
    )
    {
        IReadOnlyList<User> users = await this._users.GetAllAsync(
            cancellationToken: cancellationToken
        );

        return this.Ok(value: users.Select(selector: UserResponse.FromUser));
    }
    /// <summary>
    /// Gets a user.
    /// </summary>
    /// <param name="userId">
    /// Public identifier of the user.
    /// </param>
    /// <param name="cancellationToken">
    /// Token to cancel the operation.
    /// </param>
    /// <returns>
    /// 200 with the user, or 404 if it does not exist.
    /// </returns>
    [HttpGet(template: "{userId:guid}")]
    [ProducesResponseType<UserResponse>(statusCode: StatusCodes.Status200OK)]
    [ProducesResponseType<ProblemDetails>(statusCode: StatusCodes.Status401Unauthorized)]
    [ProducesResponseType<ProblemDetails>(statusCode: StatusCodes.Status403Forbidden)]
    [ProducesResponseType<ProblemDetails>(statusCode: StatusCodes.Status404NotFound)]
    public async Task<ActionResult<UserResponse>> GetAsync(
        Guid userId,
        CancellationToken cancellationToken
    )
    {
        User? user = await this._users.FindAsync(
            userId: userId,
            cancellationToken: cancellationToken
        );

        return user is null
            ? UserProblem.Create(controller: this, error: UserError.NotFound)
            : UserResponse.FromUser(user: user);
    }
    /// <summary>
    /// Creates a user.
    /// </summary>
    /// <param name="request">
    /// Data of the user.
    /// </param>
    /// <param name="cancellationToken">
    /// Token to cancel the operation.
    /// </param>
    /// <returns>
    /// 201 with the user, 400 if the data is not valid, or 409 if the name is taken.
    /// </returns>
    [HttpPost]
    [ProducesResponseType<UserResponse>(statusCode: StatusCodes.Status201Created)]
    [ProducesResponseType<ValidationProblemDetails>(statusCode: StatusCodes.Status400BadRequest)]
    [ProducesResponseType<ProblemDetails>(statusCode: StatusCodes.Status401Unauthorized)]
    [ProducesResponseType<ProblemDetails>(statusCode: StatusCodes.Status403Forbidden)]
    [ProducesResponseType<ProblemDetails>(statusCode: StatusCodes.Status409Conflict)]
    public async Task<ActionResult<UserResponse>> CreateAsync(
        CreateUserRequest request,
        CancellationToken cancellationToken
    )
    {
        UserResult result = await this._users.CreateAsync(
            username: request.Username,
            password: request.Password,
            isAdministrator: request.IsAdministrator,
            canViewAdult: request.CanViewAdult,
            cancellationToken: cancellationToken
        );

        if (result.Error is not null)
        {
            return UserProblem.Create(controller: this, error: result.Error.Value);
        }

        UserResponse response = UserResponse.FromUser(user: result.User!);

        return this.Created(uri: $"/api/users/{response.Id}", value: response);
    }
    /// <summary>
    /// Changes the name and the permissions of a user.
    /// </summary>
    /// <param name="userId">
    /// Public identifier of the user.
    /// </param>
    /// <param name="request">
    /// New data of the user.
    /// </param>
    /// <param name="cancellationToken">
    /// Token to cancel the operation.
    /// </param>
    /// <returns>
    /// 200 with the user, 400 if the data is not valid, 404 if the user does not exist, or 409 if
    /// the change is not allowed.
    /// </returns>
    [HttpPut(template: "{userId:guid}")]
    [ProducesResponseType<UserResponse>(statusCode: StatusCodes.Status200OK)]
    [ProducesResponseType<ValidationProblemDetails>(statusCode: StatusCodes.Status400BadRequest)]
    [ProducesResponseType<ProblemDetails>(statusCode: StatusCodes.Status401Unauthorized)]
    [ProducesResponseType<ProblemDetails>(statusCode: StatusCodes.Status403Forbidden)]
    [ProducesResponseType<ProblemDetails>(statusCode: StatusCodes.Status404NotFound)]
    [ProducesResponseType<ProblemDetails>(statusCode: StatusCodes.Status409Conflict)]
    public async Task<ActionResult<UserResponse>> UpdateAsync(
        Guid userId,
        UpdateUserRequest request,
        CancellationToken cancellationToken
    )
    {
        UserResult result = await this._users.UpdateAsync(
            userId: userId,
            currentUserId: this.User.GetUserId(),
            username: request.Username,
            isAdministrator: request.IsAdministrator,
            isDisabled: request.IsDisabled,
            canViewAdult: request.CanViewAdult,
            cancellationToken: cancellationToken
        );

        return result.Error is null
            ? UserResponse.FromUser(user: result.User!)
            : UserProblem.Create(controller: this, error: result.Error.Value);
    }
    /// <summary>
    /// Sets a new password for another user.
    /// </summary>
    /// <param name="userId">
    /// Public identifier of the user.
    /// </param>
    /// <param name="request">
    /// New password.
    /// </param>
    /// <param name="cancellationToken">
    /// Token to cancel the operation.
    /// </param>
    /// <returns>
    /// 204 if it was changed, 400 if the password is not valid, 404 if the user does not exist, or
    /// 409 if it is the current user.
    /// </returns>
    [HttpPut(template: "{userId:guid}/password")]
    [ProducesResponseType(statusCode: StatusCodes.Status204NoContent)]
    [ProducesResponseType<ValidationProblemDetails>(statusCode: StatusCodes.Status400BadRequest)]
    [ProducesResponseType<ProblemDetails>(statusCode: StatusCodes.Status401Unauthorized)]
    [ProducesResponseType<ProblemDetails>(statusCode: StatusCodes.Status403Forbidden)]
    [ProducesResponseType<ProblemDetails>(statusCode: StatusCodes.Status404NotFound)]
    [ProducesResponseType<ProblemDetails>(statusCode: StatusCodes.Status409Conflict)]
    public async Task<IActionResult> ResetPasswordAsync(
        Guid userId,
        ResetUserPasswordRequest request,
        CancellationToken cancellationToken
    )
    {
        UserError? error = await this._users.ResetPasswordAsync(
            userId: userId,
            currentUserId: this.User.GetUserId(),
            password: request.Password,
            cancellationToken: cancellationToken
        );

        return error is null
            ? this.NoContent()
            : UserProblem.Create(controller: this, error: error.Value);
    }
    /// <summary>
    /// Deletes another user.
    /// </summary>
    /// <param name="userId">
    /// Public identifier of the user.
    /// </param>
    /// <param name="cancellationToken">
    /// Token to cancel the operation.
    /// </param>
    /// <returns>
    /// 204 if it was deleted, 404 if the user does not exist, or 409 if it is not allowed.
    /// </returns>
    [HttpDelete(template: "{userId:guid}")]
    [ProducesResponseType(statusCode: StatusCodes.Status204NoContent)]
    [ProducesResponseType<ProblemDetails>(statusCode: StatusCodes.Status401Unauthorized)]
    [ProducesResponseType<ProblemDetails>(statusCode: StatusCodes.Status403Forbidden)]
    [ProducesResponseType<ProblemDetails>(statusCode: StatusCodes.Status404NotFound)]
    [ProducesResponseType<ProblemDetails>(statusCode: StatusCodes.Status409Conflict)]
    public async Task<IActionResult> DeleteAsync(
        Guid userId,
        CancellationToken cancellationToken
    )
    {
        UserError? error = await this._users.DeleteAsync(
            userId: userId,
            currentUserId: this.User.GetUserId(),
            cancellationToken: cancellationToken
        );

        return error is null
            ? this.NoContent()
            : UserProblem.Create(controller: this, error: error.Value);
    }

    #endregion
}
