param([switch]$Changelog)
$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath (Join-Path $PSScriptRoot '..')
npm.cmd test
if ($LASTEXITCODE -ne 0) { throw "Build or tests failed" }

# Use the existing local OAuth session. Keep it out of files, logs and arguments.
$target = Get-Content -LiteralPath '.cloudflare.local.json' -Raw | ConvertFrom-Json
if ($target.accountId -notmatch '^[a-f0-9]{32}$' -or !$target.email) {
    throw "Check the accountId and email in .cloudflare.local.json"
}
$env:CLOUDFLARE_ACCOUNT_ID = $target.accountId
$env:WRANGLER_HIDE_BANNER = 'true'
$env:CLOUDFLARE_API_TOKEN = (npx.cmd --yes --offline wrangler auth token 2>$null | Out-String).Trim()
if ($LASTEXITCODE -ne 0 -or !$env:CLOUDFLARE_API_TOKEN -or $env:CLOUDFLARE_API_TOKEN -match '\s') {
    throw "Cloudflare login unavailable"
}
try {
    $identity = npx.cmd --yes --offline cf@1.2.0 auth whoami | ConvertFrom-Json
    if ($LASTEXITCODE -ne 0 -or $identity.email -ne $target.email) {
        throw "Unexpected Cloudflare account"
    }
    if ($Changelog) {
        node scripts/deploy-changelog.mjs
    } else {
        npx.cmd --yes --offline cf@1.2.0 deploy dist/client --dry-run
        if ($LASTEXITCODE -ne 0) { throw "Cloudflare dry run failed" }
        $config = Get-Content '.cloudflare/output/v1/workers/default/worker.config.json' -Raw | ConvertFrom-Json
        if ($config.name -ne 'stefan-radovanovic') { throw "Unexpected Worker" }
        npx.cmd --yes --offline cf@1.2.0 deploy dist/client
    }
    if ($LASTEXITCODE -ne 0) { throw "Deployment failed" }
} finally {
    Remove-Item Env:CLOUDFLARE_API_TOKEN
}
node scripts/verify-live.mjs
if ($LASTEXITCODE -ne 0) { throw "Verify the deployed site before marking updates published" }
