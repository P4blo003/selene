// ==============================
// USINGS
// ==============================

// Standard:
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

// Internal:
using Selene.Domain.Users;




// ==============================
// NAMESPACE
// ==============================

namespace Selene.Infrastructure.Persistence.Configurations;




// ==============================
// CLASS
// ==============================

/// <summary>
/// Maps <see cref="User"/> to the Users table.
/// </summary>
public sealed class UserConfiguration : IEntityTypeConfiguration<User>
{
    #region Methods

    /// <summary>
    /// Configures the table, its constraints and its indexes.
    /// </summary>
    /// <param name="builder">
    /// Builder of the entity.
    /// </param>
    public void Configure(EntityTypeBuilder<User> builder)
    {
        builder.ToTable(
            name: "Users",
            buildAction: table => table.HasCheckConstraint(
                name: "CK_Users_Username_Length",
                sql: $"length(Username) <= {User.UsernameMaxLength}"
            )
        );

        builder.HasKey(keyExpression: user => user.Id);

        builder.HasIndex(indexExpression: user => user.PublicId).IsUnique();
        builder.HasIndex(indexExpression: user => user.Username).IsUnique();

        builder.Property(propertyExpression: user => user.Username)
            .HasMaxLength(maxLength: User.UsernameMaxLength)
            .UseCollation(collation: "NOCASE");
    }

    #endregion
}
