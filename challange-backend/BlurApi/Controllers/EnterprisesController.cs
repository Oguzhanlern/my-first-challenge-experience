using System.Data.Common;
using BlurApi.Data;
using BlurApi.Models;
using BlurApi.Models.Requests;
using BlurApi.Models.Responses;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;

namespace BlurApi.Controllers
{
    public record PagedResult<T>(IEnumerable<T> Items, int Total, int Page, int PageSize);

    [ApiController]
    [Route("api/[controller]")]
    public class EnterprisesController : ControllerBase
    {
        private readonly AppDbContext _db;
        public EnterprisesController(AppDbContext db) => _db = db;

        // === CREATE (POST) ===
        [HttpPost]
        public async Task<ActionResult<EnterpriseResponse>> Create([FromBody] CreateEnterpriseRequest req)
        {
            var entity = new Enterprise
            {
                Id = Guid.NewGuid(),
                Title = req.Title.Trim(),
                Phone = req.Phone,
                Email = req.Email.Trim(),
                Balance = Math.Round(req.Balance, 2),
                Verified = true, // default verified
                Address = string.IsNullOrWhiteSpace(req.Address) ? null : req.Address,
                TaxNumber = req.TaxNumber,
                TaxAddressProvince = req.TaxAddress.Province.Trim(),
                TaxAddressDistrict = req.TaxAddress.District.Trim(),
            };

            _db.Enterprises.Add(entity);

            try
            {
                await _db.SaveChangesAsync();
            }
            catch (DbUpdateException ex) when (IsUniqueViolation(ex))
            {
                return Conflict(new { message = "Email veya Vergi No zaten kayıtlı." });
            }

            return Created($"/api/enterprises/{entity.Id}", ToResponse(entity));
        }

        // === LIST (GET) ===
        [HttpGet]
        public async Task<ActionResult<PagedResult<EnterpriseResponse>>> List(
            [FromQuery] string? search = null,
            [FromQuery] int page = 1,
            [FromQuery(Name = "pageSize")] int pageSize = 10,
            [FromQuery] string? sortBy = "CreatedAt",   // Title | Balance | CreatedAt | Verified | Disabled
            [FromQuery] string? sortDir = "desc"        // asc | desc
        )
        {
            if (page < 1) page = 1;
            if (pageSize < 1 || pageSize > 100) pageSize = 10;

            var q = _db.Enterprises.AsNoTracking().AsQueryable();

            if (!string.IsNullOrWhiteSpace(search))
            {
                search = search.Trim();
                q = q.Where(e =>
                    e.Title.Contains(search) ||
                    e.Email.Contains(search) ||
                    e.TaxNumber.Contains(search));
            }

            var total = await q.CountAsync();

            bool desc = string.Equals(sortDir, "desc", StringComparison.OrdinalIgnoreCase);
            q = (sortBy ?? "").ToLower() switch
            {
                "title"    => desc ? q.OrderByDescending(e => e.Title)    : q.OrderBy(e => e.Title),
                "balance"  => desc ? q.OrderByDescending(e => e.Balance)  : q.OrderBy(e => e.Balance),
                "verified" => desc ? q.OrderByDescending(e => e.Verified) : q.OrderBy(e => e.Verified),
                "disabled" => desc ? q.OrderByDescending(e => e.Disabled) : q.OrderBy(e => e.Disabled),
                _          => desc ? q.OrderByDescending(e => e.CreatedAt): q.OrderBy(e => e.CreatedAt),
            };

            var items = await q
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .Select(e => ToResponse(e))
                .ToListAsync();

            return Ok(new PagedResult<EnterpriseResponse>(items, total, page, pageSize));
        }

        // === GET BY ID ===
        [HttpGet("{id:guid}")]
        public async Task<ActionResult<EnterpriseResponse>> GetById([FromRoute] Guid id)
        {
            var e = await _db.Enterprises.FindAsync(id);
            if (e is null)
                return NotFound(new { message = "Şirket bulunamadı." });

            return Ok(ToResponse(e));
        }

        // === TOGGLE DISABLED (PATCH) ===
        [HttpPatch("{id:guid}/toggle-disabled")]
        public async Task<ActionResult<EnterpriseResponse>> ToggleDisabled([FromRoute] Guid id)
        {
            var e = await _db.Enterprises.FindAsync(id);
            if (e is null)
                return NotFound(new { message = "Şirket bulunamadı." });

            e.Disabled = !e.Disabled;
            await _db.SaveChangesAsync();

            return Ok(ToResponse(e));
        }

        // === DELETE ===
        [HttpDelete("{id:guid}")]
        public async Task<IActionResult> Delete([FromRoute] Guid id)
        {
            var e = await _db.Enterprises.FindAsync(id);
            if (e is null)
                return NotFound(new { message = "Şirket bulunamadı." });

            _db.Enterprises.Remove(e);
            await _db.SaveChangesAsync();

            return NoContent();
        }

        // === Helpers ===
        private static bool IsUniqueViolation(DbUpdateException ex)
        {
            if (ex.InnerException is SqlException sqlEx)
                return sqlEx.Number is 2601 or 2627;
            if (ex.InnerException is DbException dbEx &&
                dbEx.Message.Contains("IX_Enterprises", StringComparison.OrdinalIgnoreCase))
                return true;
            return false;
        }

        private static EnterpriseResponse ToResponse(Enterprise e) => new()
        {
            Id = e.Id,
            Title = e.Title,
            Phone = e.Phone,
            Email = e.Email,
            Balance = e.Balance,
            Verified = e.Verified,
            Address = e.Address,
            TaxNumber = e.TaxNumber,
            TaxAddress = new EnterpriseResponse.TaxAddressResp
            {
                Province = e.TaxAddressProvince,
                District = e.TaxAddressDistrict
            },
            CreatedAt = e.CreatedAt,
            Disabled = e.Disabled
        };
    }
}
