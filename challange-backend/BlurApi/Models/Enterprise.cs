using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace BlurApi.Models;

public class Enterprise
{
    [Key]
    public Guid Id { get; set; }

    [Required, StringLength(200, MinimumLength = 2)]
    public string Title { get; set; } = default!;

    [Required, RegularExpression(@"^90\d{10}$")]
    [Column(TypeName = "char(12)")]
    public string Phone { get; set; } = default!;

    [Required, EmailAddress, StringLength(320)]
    public string Email { get; set; } = default!;

    [Column(TypeName = "decimal(18,2)")]
    [Range(0, 9999999999999999.99)]
    public decimal Balance { get; set; }

    public bool Verified { get; set; } = true;

    public string? Address { get; set; }

    [Required, RegularExpression(@"^\d{10}$")]
    [Column(TypeName = "char(10)")]
    public string TaxNumber { get; set; } = default!;

    [Required, StringLength(100)]
    public string TaxAddressProvince { get; set; } = default!;

    [Required, StringLength(100)]
    public string TaxAddressDistrict { get; set; } = default!;

    public DateTimeOffset CreatedAt { get; set; } = DateTimeOffset.UtcNow;

    public bool Disabled { get; set; } = false;
}
