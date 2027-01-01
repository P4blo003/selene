// ==============================
// NAMESPACE
// ==============================

namespace Selene.Api.Setup;




// ==============================
// RECORD
// ==============================

/// <summary>
/// Status of the initial setup.
/// </summary>
/// <param name="IsCompleted">
/// Whether the first administrator already exists.
/// </param>
public sealed record SetupStatusResponse(bool IsCompleted);
