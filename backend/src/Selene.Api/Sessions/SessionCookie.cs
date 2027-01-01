// ==============================
// USINGS
// ==============================

// Internal:
using Selene.Domain.Sessions;




// ==============================
// NAMESPACE
// ==============================

namespace Selene.Api.Sessions;




// ==============================
// CLASS
// ==============================

/// <summary>
/// Cookie with the session token of the web client.
/// </summary>
public static class SessionCookie
{
    #region Constants

    /// <summary>
    /// Name of the cookie.
    /// </summary>
    private const string Name = "selene_session";

    #endregion


    #region Methods

    /// <summary>
    /// Gets the options shared by every operation with the cookie.
    /// </summary>
    /// <param name="request">
    /// Current request.
    /// </param>
    /// <returns>
    /// Options of a cookie that scripts and other websites cannot use.
    /// </returns>
    private static CookieOptions GetOptions(HttpRequest request)
    {
        return new CookieOptions
        {
            HttpOnly = true,
            SameSite = SameSiteMode.Strict,
            // Selene can also be used without HTTPS in a home network.
            Secure = request.IsHttps,
            IsEssential = true
        };
    }

    /// <summary>
    /// Reads the token of a request.
    /// </summary>
    /// <param name="request">
    /// Current request.
    /// </param>
    /// <returns>
    /// Plain token, or <see langword="null"/> if there is none.
    /// </returns>
    public static string? Read(HttpRequest request)
    {
        string? token = request.Cookies[Name];

        return string.IsNullOrEmpty(value: token) ? null : token;
    }

    /// <summary>
    /// Sends the token to the browser, which keeps it as long as the session lasts.
    /// </summary>
    /// <param name="context">
    /// Current request and response.
    /// </param>
    /// <param name="token">
    /// Plain token.
    /// </param>
    public static void Write(HttpContext context, string token)
    {
        CookieOptions options = GetOptions(request: context.Request);

        options.MaxAge = TimeSpan.FromDays(Session.LifetimeDays);

        context.Response.Cookies.Append(key: Name, value: token, options: options);
    }

    /// <summary>
    /// Removes the cookie from the browser.
    /// </summary>
    /// <param name="context">
    /// Current request and response.
    /// </param>
    public static void Delete(HttpContext context)
    {
        context.Response.Cookies.Delete(key: Name, options: GetOptions(request: context.Request));
    }

    #endregion
}
