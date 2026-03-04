using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace FileUploadAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class FilesController : ControllerBase
{
    private readonly IConfiguration _configuration;
    private readonly string _uploadPath;

    public FilesController(IConfiguration configuration)
    {
        _configuration = configuration;
        _uploadPath = Path.Combine(Directory.GetCurrentDirectory(), 
            _configuration["FileStorage:TempFolder"]!);
    }

    [HttpPost("upload")]
    public async Task<IActionResult> Upload(IFormFile file)
    {
        if (file == null || file.Length == 0)
        {
            return BadRequest(new { message = "請選擇檔案" });
        }

        var fileName = $"{DateTime.Now:yyyyMMddHHmmss}_{file.FileName}";
        var filePath = Path.Combine(_uploadPath, fileName);

        using (var stream = new FileStream(filePath, FileMode.Create))
        {
            await file.CopyToAsync(stream);
        }

        return Ok(new { 
            message = "檔案上傳成功", 
            fileName = fileName,
            size = file.Length 
        });
    }

    [HttpGet("list")]
    public IActionResult GetFileList()
    {
        var files = Directory.GetFiles(_uploadPath)
            .Select(path => new FileInfo(path))
            .Select(info => new
            {
                name = info.Name,
                size = info.Length,
                uploadDate = info.CreationTime
            })
            .OrderByDescending(f => f.uploadDate)
            .ToList();

        return Ok(files);
    }

    [HttpGet("download/{fileName}")]
    public IActionResult Download(string fileName)
    {
        var filePath = Path.Combine(_uploadPath, fileName);

        if (!System.IO.File.Exists(filePath))
        {
            return NotFound(new { message = "檔案不存在" });
        }

        var fileBytes = System.IO.File.ReadAllBytes(filePath);
        return File(fileBytes, "application/octet-stream", fileName);
    }
}
