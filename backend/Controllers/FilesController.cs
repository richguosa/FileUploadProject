using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Amazon.S3;
using Amazon.S3.Model;
using Microsoft.Data.SqlClient;

namespace FileUploadAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class FilesController : ControllerBase
{
    private readonly IConfiguration _configuration;
    private readonly IAmazonS3 _s3Client;
    private readonly string _intakeBucket;
    private readonly string _retrievalBucket;
    private readonly string _connectionString;

    public FilesController(IConfiguration configuration, IAmazonS3 s3Client)
    {
        _configuration = configuration;
        _s3Client = s3Client;
        _intakeBucket = _configuration["AWS:S3:IntakeBucketName"]!;
        _retrievalBucket = _configuration["AWS:S3:RetrievalBucketName"]!;
        _connectionString = _configuration.GetConnectionString("DefaultConnection")!;
    }

    /// <summary>
    /// 產生 S3 presigned upload URL，前端直接上傳到 intake bucket
    /// </summary>
    [HttpPost("presigned-upload-url")]
    public IActionResult GetPresignedUploadUrl([FromBody] PresignedUploadRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.FileName))
            return BadRequest(new { message = "檔案名稱不可為空" });

        var s3Key = $"{DateTime.UtcNow:yyyyMMddHHmmss}_{request.FileName}";

        var presignRequest = new GetPreSignedUrlRequest
        {
            BucketName = _intakeBucket,
            Key = s3Key,
            Verb = HttpVerb.PUT,
            Expires = DateTime.UtcNow.AddMinutes(15),
            ContentType = string.IsNullOrEmpty(request.ContentType) ? "application/octet-stream" : request.ContentType
        };

        var url = _s3Client.GetPreSignedURL(presignRequest);

        return Ok(new { uploadUrl = url, s3Key });
    }

    /// <summary>
    /// 前端上傳完成後，通知 backend 將檔案資訊寫入 DB
    /// </summary>
    [HttpPost("register")]
    public async Task<IActionResult> RegisterFile([FromBody] RegisterFileRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.S3Key) || string.IsNullOrWhiteSpace(request.FileName))
            return BadRequest(new { message = "缺少必要欄位" });

        using var conn = new SqlConnection(_connectionString);
        await conn.OpenAsync();

        var sql = @"INSERT INTO Files (FileName, S3Key, FileSize, ContentType, UploadedAt)
                    VALUES (@FileName, @S3Key, @FileSize, @ContentType, @UploadedAt)";

        using var cmd = new SqlCommand(sql, conn);
        cmd.Parameters.AddWithValue("@FileName", request.FileName);
        cmd.Parameters.AddWithValue("@S3Key", request.S3Key);
        cmd.Parameters.AddWithValue("@FileSize", request.FileSize);
        cmd.Parameters.AddWithValue("@ContentType", request.ContentType ?? "application/octet-stream");
        cmd.Parameters.AddWithValue("@UploadedAt", DateTime.UtcNow);

        await cmd.ExecuteNonQueryAsync();

        return Ok(new { message = "檔案資訊已儲存" });
    }

    /// <summary>
    /// 查詢 DB 回傳檔案清單
    /// </summary>
    [HttpGet("list")]
    public async Task<IActionResult> GetFileList()
    {
        var files = new List<object>();

        using var conn = new SqlConnection(_connectionString);
        await conn.OpenAsync();

        var sql = "SELECT Id, FileName, S3Key, FileSize, ContentType, UploadedAt FROM Files ORDER BY UploadedAt DESC";
        using var cmd = new SqlCommand(sql, conn);
        using var reader = await cmd.ExecuteReaderAsync();

        while (await reader.ReadAsync())
        {
            files.Add(new
            {
                id = reader.GetInt32(0),
                name = reader.GetString(1),
                s3Key = reader.GetString(2),
                size = reader.GetInt64(3),
                contentType = reader.GetString(4),
                uploadDate = reader.GetDateTime(5)
            });
        }

        return Ok(files);
    }

    /// <summary>
    /// 從 retrieval bucket 檢查檔案是否存在，存在則回傳 presigned download URL
    /// </summary>
    [HttpGet("presigned-download-url/{s3Key}")]
    public async Task<IActionResult> GetPresignedDownloadUrl(string s3Key)
    {
        try
        {
            // 檢查檔案是否存在於 retrieval bucket
            await _s3Client.GetObjectMetadataAsync(_retrievalBucket, s3Key);
        }
        catch (AmazonS3Exception ex) when (ex.StatusCode == System.Net.HttpStatusCode.NotFound)
        {
            return NotFound(new { message = "檔案尚未通過掃描或不存在，請稍後再試" });
        }

        var presignRequest = new GetPreSignedUrlRequest
        {
            BucketName = _retrievalBucket,
            Key = s3Key,
            Verb = HttpVerb.GET,
            Expires = DateTime.UtcNow.AddMinutes(15)
        };

        var url = _s3Client.GetPreSignedURL(presignRequest);

        return Ok(new { downloadUrl = url });
    }
}

public record PresignedUploadRequest(string FileName, string? ContentType);
public record RegisterFileRequest(string FileName, string S3Key, long FileSize, string? ContentType);
