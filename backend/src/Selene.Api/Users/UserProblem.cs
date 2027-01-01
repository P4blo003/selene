// ==============================
// USINGS
// ==============================

// Standard:
using Microsoft.AspNetCore.Mvc;

// Internal:
using Selene.Application.Users;




// ==============================
// NAMESPACE
// ==============================

namespace Selene.Api.Users;




// ==============================
// CLASS
// ==============================

/// <summary>
/// Converts the errors of the users into responses.
/// </summary>
public static class UserProblem
{
    #region Constants

    /// <summary>
    /// Field with the code of the error, so the clients can show their own message.
    /// </summary>
    private const string CodeField = "code";

    #endregion


    #region Methods

    /// <summary>
    /// Creates a response for a change that is not allowed.
    /// </summary>
    /// <param name="controller">
    /// Controller that answers.
    /// </param>
    /// <param name="code">
    /// Code of the contract.
    /// </param>
    /// <param name="title">
    /// Short summary of the error.
    /// </param>
    /// <returns>
    /// 409 with the code.
    /// </returns>
    private static ObjectResult Conflict(ControllerBase controller, string code, string title)
    {
        return controller.Problem(
            statusCode: StatusCodes.Status409Conflict,
            title: title,
            extensions: new Dictionary<string, object?> { [CodeField] = code }
        );
    }

    /// <summary>
    /// Creates the response of an error.
    /// </summary>
    /// <param name="controller">
    /// Controller that answers.
    /// </param>
    /// <param name="error">
    /// Reason why the operation was rejected.
    /// </param>
    /// <returns>
    /// 403, 404 or 409, in the Problem Details format.
    /// </returns>
    public static ObjectResult Create(ControllerBase controller, UserError error)
    {
        return error switch
        {
            UserError.NotFound => controller.Problem(
                statusCode: StatusCodes.Status404NotFound,
                title: "The user does not exist."
            ),
            UserError.WrongPassword => controller.Problem(
                statusCode: StatusCodes.Status403Forbidden,
                title: "The current password is wrong."
            ),
            UserError.UsernameTaken => Conflict(
                controller: controller,
                code: "usernameTaken",
                title: "Another user has the same name."
            ),
            UserError.OwnAccount => Conflict(
                controller: controller,
                code: "ownAccount",
                title: "Administrators cannot do this to themselves."
            ),
            UserError.LastAdministrator => Conflict(
                controller: controller,
                code: "lastAdministrator",
                title: "The server needs an active administrator."
            ),
            _ => throw new ArgumentOutOfRangeException(paramName: nameof(error))
        };
    }

    #endregion
}
