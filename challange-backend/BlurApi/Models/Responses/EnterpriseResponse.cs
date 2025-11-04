using System.Text.Json.Serialization;

namespace BlurApi.Models.Responses
{
    public class EnterpriseResponse
    {
        [JsonPropertyName("id")] public Guid Id { get; set; }
        [JsonPropertyName("title")] public string Title { get; set; } = default!;
        [JsonPropertyName("phone")] public string Phone { get; set; } = default!;
        [JsonPropertyName("email")] public string Email { get; set; } = default!;
        [JsonPropertyName("balance")] public decimal Balance { get; set; }
        [JsonPropertyName("verified")] public bool Verified { get; set; }
        [JsonPropertyName("address")] public string? Address { get; set; }
        [JsonPropertyName("tax_number")] public string TaxNumber { get; set; } = default!;
        [JsonPropertyName("tax_address")] public TaxAddressResp TaxAddress { get; set; } = new();
        [JsonPropertyName("created_at")] public DateTimeOffset CreatedAt { get; set; }
        [JsonPropertyName("disabled")] public bool Disabled { get; set; }

        public class TaxAddressResp
        {
            [JsonPropertyName("province")] public string Province { get; set; } = default!;
            [JsonPropertyName("district")] public string District { get; set; } = default!;
        }
    }
}
