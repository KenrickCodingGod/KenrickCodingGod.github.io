
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PortfolioApi.DTOs;
using PortfolioApi.Services;

namespace PortfolioApi.Controllers;

[ApiController]
[Route("api/blogposts")]
public class BlogpostsController : ControllerBase
{
    private readonly BlogpostService _service;

    public BlogpostsController(BlogpostService service)
    {
        _service = service;
    }

    // Iedereen mag blogposts bekijken
    [HttpGet]
    [AllowAnonymous]
    public async Task<ActionResult<List<BlogpostResponseDto>>> GetAll()
    {
        return Ok(await _service.GetAllAsync());
    }

    // Iedereen mag een blogpost op ID bekijken
    [HttpGet("{id}")]
    [AllowAnonymous]
    public async Task<ActionResult<BlogpostResponseDto>> GetById(int id)
    {
        var blogpost = await _service.GetByIdAsync(id);

        if (blogpost == null)
            return NotFound();

        return Ok(blogpost);
    }

    // Alleen Editor en Admin mogen blogposts toevoegen
    [HttpPost]
    [Authorize(Roles = "Editor,Admin")]
    public async Task<ActionResult<BlogpostResponseDto>> Create(
        BlogpostCreateDto dto)
    {
        var blogpost = await _service.CreateAsync(dto);

        return CreatedAtAction(
            nameof(GetById),
            new { id = blogpost.Id },
            blogpost
        );
    }

    // Alleen Editor en Admin mogen blogposts wijzigen
    [HttpPut("{id}")]
    [Authorize(Roles = "Editor,Admin")]
    public async Task<IActionResult> Update(
        int id, BlogpostUpdateDto dto)
    {
        var updated = await _service.UpdateAsync(id, dto);

        if (!updated)
            return NotFound();

        return NoContent();
    }

    // Alleen Editor en Admin mogen blogposts verwijderen
    [HttpDelete("{id}")]
    [Authorize(Roles = "Editor,Admin")]
    public async Task<IActionResult> Delete(int id)
    {
        var deleted = await _service.DeleteAsync(id);

        if (!deleted)
            return NotFound();

        return NoContent();
    }
}
