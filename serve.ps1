# ============================================================
#  ULTIMATE TOY - Serveur local de secours (sans Node.js)
#  Clic droit > Exécuter avec PowerShell, puis ouvre http://localhost:8080
#  (pour jouer sur téléphone, utilise plutôt Lancer-le-jeu.bat avec Node.js)
# ============================================================
param([int]$Port = 8080)
$root = $PSScriptRoot
$types = @{ '.html' = 'text/html; charset=utf-8'; '.js' = 'text/javascript; charset=utf-8'; '.css' = 'text/css; charset=utf-8';
  '.json' = 'application/json'; '.webp' = 'image/webp'; '.png' = 'image/png'; '.svg' = 'image/svg+xml'; '.jpg' = 'image/jpeg'; '.jpeg' = 'image/jpeg' }
$l = New-Object System.Net.HttpListener
$l.Prefixes.Add("http://localhost:$Port/")
$l.Start()
Write-Host "ULTIMATE TOY : http://localhost:$Port  (Ctrl+C pour arreter)"
while ($l.IsListening) {
  $ctx = $l.GetContext()
  $p = [Uri]::UnescapeDataString($ctx.Request.Url.AbsolutePath)
  if ($p -eq '/') { $p = '/index.html' }
  $file = [IO.Path]::GetFullPath((Join-Path $root $p.TrimStart('/')))
  $res = $ctx.Response
  if ($file.StartsWith($root) -and (Test-Path $file -PathType Leaf)) {
    # fichier inchangé depuis la dernière visite : « 304 », le navigateur réutilise sa copie
    $lm = (Get-Item $file).LastWriteTimeUtc.ToString('R')
    $res.Headers.Add('Last-Modified', $lm)
    $res.Headers.Add('Cache-Control', 'no-cache')
    if ($ctx.Request.Headers['If-Modified-Since'] -eq $lm) { $res.StatusCode = 304; $res.Close(); continue }
    $bytes = [IO.File]::ReadAllBytes($file)
    $ext = [IO.Path]::GetExtension($file).ToLower()
    $res.ContentType = if ($types[$ext]) { $types[$ext] } else { 'application/octet-stream' }
    $res.OutputStream.Write($bytes, 0, $bytes.Length)
  } else { $res.StatusCode = 404 }
  $res.Close()
}
