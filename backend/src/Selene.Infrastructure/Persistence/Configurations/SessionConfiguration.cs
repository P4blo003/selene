// ==============================
// USINGS
// ==============================

// Standard:
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

// Internal:
using Selene.Domain.Sessions;
using Selene.Domain.Users;




// ==============================
// NAMESPACE
// ==============================

namespace Selene.Infrastructure.Persistence.Configurations;




// ==============================
// CLASS
// ==============================

/// <summary>
/// Maps <see cref="Session"/> to the Sessions table.
/// </summary>
public sealed class SessionConfiguration : IEntityTypeConfiguration<Session>
{
    #region Methods

    /// <summary>
    /// Configures the table, its constraints and its indexes.
    /// </summary>
    /// <param name="builder">
    /// Builder of the entity.
    /// </param>
    public void Configure(EntityTypeBuilder<Session> builder)
    {
        builder.ToTable(
            name: "Sessions",
            buildAction: table => table.HasCheckConstraint(
                name: "CK_Sessions_DeviceName_Length",
                sql: $"length(DeviceName) <= {Session.DeviceNameMaxLength}"
            )
        );

        builder.HasKey(keyExpression: session => session.Id);

        builder.HasIndex(indexExpression: session => session.PublicId).IsUnique();
        builder.HasIndex(indexExpression: session => session.TokenHash).IsUnique();
        builder.HasIndex(indexExpression: session => session.UserId);

        builder.Property(propertyExpression: session => session.DeviceName)
            .HasMaxLength(maxLength: Session.DeviceNameMaxLength);

        builder.HasOne<User>()
            .WithMany()
            .HasForeignKey(foreignKeyExpression: session => session.UserId)
            .OnDelete(deleteBehavior: DeleteBehavior.Cascade);
    }

    #endregion
}
