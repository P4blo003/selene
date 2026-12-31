// ==============================
// USINGS
// ==============================

// Standard:
using Microsoft.EntityFrameworkCore.Storage.ValueConversion;




// ==============================
// NAMESPACE
// ==============================

namespace Selene.Infrastructure.Persistence.Converters;




// ==============================
// CLASS
// ==============================

/// <summary>
/// Marks the dates read from SQLite as UTC, because SALite does not store the time zone.
/// </summary>
public sealed class UtcDateTimeConverter : ValueConverter<DateTime, DateTime>
{
    #region Constructors

    /// <summary>
    /// Initializes the converter.
    /// </summary>
    public UtcDateTimeConverter()
        : base(
            convertToProviderExpression: value => value,
            convertFromProviderExpression: value => DateTime.SpecifyKind(value, DateTimeKind.Utc)
        )
    { }

    #endregion
}
