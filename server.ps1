# Robust Local HTTP Server with Audio Range Support & Exception Resilience
$port = 8080
$prefix = "http://localhost:$port/"
$baseDir = $PSScriptRoot

$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add($prefix)

try {
    $listener.Start()
    Write-Host "Love Letter server running at: $prefix"
    Write-Host "Audio streaming with range seeking enabled."

    while ($listener.IsListening) {
        try {
            $context = $listener.GetContext()
            $request = $context.Request
            $response = $context.Response

            $urlPath = $request.Url.LocalPath.TrimStart('/')
            if ([string]::IsNullOrEmpty($urlPath) -or $urlPath -eq '/') {
                $urlPath = "index.html"
            }

            $filePath = Join-Path $baseDir $urlPath

            if (Test-Path $filePath -PathType Leaf) {
                $fileInfo = New-Object System.IO.FileInfo($filePath)
                $fileLength = $fileInfo.Length

                $ext = [System.IO.Path]::GetExtension($filePath).ToLower()
                $mime = switch ($ext) {
                    ".html" { "text/html; charset=utf-8" }
                    ".css"  { "text/css; charset=utf-8" }
                    ".js"   { "application/javascript; charset=utf-8" }
                    ".mp3"  { "audio/mpeg" }
                    ".svg"  { "image/svg+xml" }
                    ".jpg"  { "image/jpeg" }
                    ".jpeg" { "image/jpeg" }
                    ".png"  { "image/png" }
                    Default { "application/octet-stream" }
                }

                $response.ContentType = $mime
                $response.AddHeader("Accept-Ranges", "bytes")

                $rangeHeader = $request.Headers["Range"]
                if ($ext -eq ".mp3" -and $rangeHeader -match "bytes=(\d+)-(\d*)") {
                    $start = [long]$matches[1]
                    $end = if ($matches[2]) { [long]$matches[2] } else { $fileLength - 1 }
                    if ($end -ge $fileLength) { $end = $fileLength - 1 }
                    $length = $end - $start + 1

                    $response.StatusCode = 206
                    $response.AddHeader("Content-Range", "bytes $start-$end/$fileLength")
                    $response.ContentLength64 = $length

                    $fs = [System.IO.File]::OpenRead($filePath)
                    try {
                        $fs.Seek($start, [System.IO.SeekOrigin]::Begin) | Out-Null
                        $buffer = New-Object byte[] 65536
                        $remaining = $length
                        while ($remaining -gt 0) {
                            $readCount = [int][Math]::Min($buffer.Length, $remaining)
                            $bytesRead = $fs.Read($buffer, 0, $readCount)
                            if ($bytesRead -le 0) { break }
                            $response.OutputStream.Write($buffer, 0, $bytesRead)
                            $remaining -= $bytesRead
                        }
                    } finally {
                        $fs.Dispose()
                    }
                } else {
                    $response.StatusCode = 200
                    $response.ContentLength64 = $fileLength
                    $fs = [System.IO.File]::OpenRead($filePath)
                    try {
                        $fs.CopyTo($response.OutputStream)
                    } finally {
                        $fs.Dispose()
                    }
                }
            } else {
                $response.StatusCode = 404
                $err = [System.Text.Encoding]::UTF8.GetBytes("Not Found")
                $response.OutputStream.Write($err, 0, $err.Length)
            }
            $response.Close()
        } catch {
            # Client closed connection early or aborted audio seek - safely ignore and continue
            try { $response.Close() } catch {}
        }
    }
} finally {
    $listener.Stop()
}
