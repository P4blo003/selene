// ==============================
// USINGS
// ==============================

// Standard:
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

// Internal:
using Selene.Application.Setup;




// ==============================
// NAMESPACE
// ==============================

namespace Selene.Api.Setup;




// ==============================
// CLASS
// ==============================

/// <summary>
/// Endpoints of the initial setup. They do not require signing in, because there are no users yet.
/// </summary>
[ApiController]
[AllowAnonymous]
[Route(template: "api/setup")]
public sealed class SetupController : ControllerBase
{
    #region Fields

    /// <summary>
    /// Initial setup of the server.
    /// </summary>
    private readonly ISetupService _setup;

    #endregion


    #region Constructors

    /// <summary>
    /// Initializes the controller.
    /// </summary>
    /// <param name="setup">
    /// Initial setup of the server.
    /// </param>
    public SetupController(ISetupService setup)
    {
        this._setup = setup;
    }

    #endregion


    #region Methods

    /// <summary>
    /// Gets the status of the setup.
    /// </summary>
    /// <param name="cancellationToken">
    /// Token to cancel the operation.
    /// </param>
    /// <returns>
    /// 200 with the status.
    /// </returns>
    [HttpGet]
    public async Task<ActionResult<SetupStatusResponse>> GetStatusAsync(
        CancellationToken cancellationToken
    )
    {
        bool isCompleted = await this._setup.IsCompletedAsync(cancellationToken: cancellationToken);

        return new SetupStatusResponse(IsCompleted: isCompleted);
    }
    /// <summary>
    /// Creates the first administrator.
    /// </summary>
    /// <param name="request">
    /// Data of the administrator.
    /// </param>
    /// <param name="cancellationToken">
    /// Token to cancel the operation.
    /// </param>
    /// <returns>
    /// 201 if it was created, 400 if the data is not valid, or 409 if the setup was already
    /// completed.
    /// </returns>
    [HttpPost]
    [ProducesResponseType(statusCode: StatusCodes.Status201Created)]
    [ProducesResponseType<ValidationProblemDetails>(statusCode: StatusCodes.Status400BadRequest)]
    [ProducesResponseType<ProblemDetails>(statusCode: StatusCodes.Status409Conflict)]
    public async Task<IActionResult> CreateAdministratorAsync(
        CreateAdministratorRequest request,
        CancellationToken cancellationToken
    )
    {
        bool wasCreated = await this._setup.TryCreateAdministratorAsync(
            username: request.Username,
            password: request.Password,
            cancellationToken: cancellationToken
        );

        if (!wasCreated)
        {
            return this.Problem(
                statusCode: StatusCodes.Status409Conflict,
                title: "The setup is already completed."
            );
        }

        return this.StatusCode(statusCode: StatusCodes.Status201Created);
    }

    #endregion
}
