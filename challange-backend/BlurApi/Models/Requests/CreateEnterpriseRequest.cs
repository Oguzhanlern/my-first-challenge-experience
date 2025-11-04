using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

namespace BlurApi.Models.Requests
{
    public class CreateEnterpriseRequest
    {
        [Required, StringLength(200, MinimumLength = 2)]
        [JsonPropertyName("title")]
        public string Title { get; set; } = default!;

        [Required, RegularExpression(@"^90\d{10}$")]
        [JsonPropertyName("phone")]
        public string Phone { get; set; } = default!;

        [Required, EmailAddress, StringLength(320)]
        [JsonPropertyName("email")]
        public string Email { get; set; } = default!;

        [Range(0, double.MaxValue)]
        [JsonPropertyName("balance")]
        public decimal Balance { get; set; }

        [JsonPropertyName("address")]
        public string? Address { get; set; }

        [Required, RegularExpression(@"^\d{10}$")]
        [JsonPropertyName("tax_number")]
        public string TaxNumber { get; set; } = default!;

        [Required]
        [JsonPropertyName("tax_address")]
        public TaxAddressDto TaxAddress { get; set; } = new();

        public class TaxAddressDto
        {
            [Required, StringLength(100, MinimumLength = 2)]
            [JsonPropertyName("province")]
            public string Province { get; set; } = default!;

            [Required, StringLength(100, MinimumLength = 2)]
            [JsonPropertyName("district")]
            public string District { get; set; } = default!;
        }
    }
}
