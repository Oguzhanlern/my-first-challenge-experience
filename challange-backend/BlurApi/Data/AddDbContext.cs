using BlurApi.Models; 
using Microsoft.EntityFrameworkCore;

namespace BlurApi.Data
{
    public static class AddDbContext
    {
        public static IServiceCollection AddAppDbContext(this IServiceCollection services, IConfiguration config)
        {
            services.AddDbContext<AppDbContext>(opt =>
                opt.UseSqlServer(config.GetConnectionString("Default")));
            return services;
        }
    }

    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

        public DbSet<Enterprise> Enterprises => Set<Enterprise>();

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            modelBuilder.Entity<Enterprise>(e =>
            {
                e.Property(x => x.Verified).HasDefaultValue(true);
                e.Property(x => x.Disabled).HasDefaultValue(false);
                e.Property(x => x.CreatedAt).HasDefaultValueSql("SYSUTCDATETIME()");

                e.HasIndex(x => x.Email).IsUnique();
                e.HasIndex(x => x.TaxNumber).IsUnique();
                e.HasIndex(x => x.Title);
            });
        }
    }
}
