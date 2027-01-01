// ==============================
// USINGS
// ==============================

// Standard:
using System.Security.Claims;
using System.Text.Encodings.Web;
using Microsoft.AspNetCore.Authentication;
using Microsoft.Extensions.Options;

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
/// Identifies the user of each request with the session token.
/// </summary>
public sealed class SessionAuthenticationHandler
    : AuthenticationHandler<AuthenticationSchemeOptions>
{
    #region Constants

    /// <summary>
    /// Name of the authentication scheme.
    /// </summary>
    public const string SchemeName = "Session";
    /// <summary>
    /// Role of the users who can manage the server.
    /// </summary>
    public const string AdministratorRole = "Administrator";

    #endregion


    #region Fields

    /// <summary>
    /// Sessions of the users.
    /// </summary>
    private readonly ISessionService _sessions;

    #endregion


    #region Constructors

    /// <summary>
    /// Initializes the handler.
    /// </summary>
    /// <param name="options">
    /// Options of the scheme.
    /// </param>
    /// <param name="logger">
    /// Creates the log of the handler.
    /// </param>
    /// <param name="encoder">
    /// Encodes the URLs.
    /// </param>
    /// <param name="sessions">
    /// Sessions of the users.
    /// </param>
    public SessionAuthenticationHandler(
        IOptionsMonitor<AuthenticationSchemeOptions> options,
        ILoggerFactory logger,
        UrlEncoder encoder,
        ISessionService sessions
    ) : base(options: options, logger: logger, encoder: encoder)
    {
        this._sessions = sessions;
    }

    #endregion


    #region Methods

    /// <summary>
    /// Checks the session of the request.
    /// </summary>
    /// <returns>
    /// Success with the user, failure if the session is not valid, or no result if there is none.
    /// </returns>
    protected override async Task<AuthenticateResult> HandleAuthenticateAsync()
    {
        string? token = SessionCookie.Read(request: this.Request);

        if (token is null)
        {
            return AuthenticateResult.NoResult();
        }

        ActiveSession? session = await this._sessions.AuthenticateAsync(
            token: token,
            cancellationToken: this.Context.RequestAborted
        );

        if (session is null)
        {
            return AuthenticateResult.Fail(failureMessage: "The session is not valid.");
        }

        if (session.WasRenewed)
        {
            // The cookie must last as long as the renewed session.
            SessionCookie.Write(context: this.Context, token: token);
        }

        List<Claim> claims =
        [
            new Claim(type: ClaimTypes.NameIdentifier, value: session.User.PublicId.ToString()),
            new Claim(type: ClaimTypes.Name, value: session.User.Username)
        ];

        if (session.User.IsAdministrator)
        {
            claims.Add(item: new Claim(type: ClaimTypes.Role, value: AdministratorRole));
        }

        ClaimsIdentity identity = new ClaimsIdentity(
            claims: claims,
            authenticationType: SchemeName
        );

        return AuthenticateResult.Success(
            ticket: new AuthenticationTicket(
                principal: new ClaimsPrincipal(identity: identity),
                authenticationScheme: SchemeName
            )
        );
    }

    #endregion
}
