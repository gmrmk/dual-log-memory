# PostToolUse hook - captures the project into the memory store after a commit.
#
# Reads the hook payload from stdin. If the tool was Bash and the command
# contained a `git commit`, captures the project directory into the memory store
# under the namespace `example_project`. Silent on no match.
#
# Wired via .claude/settings.json -> hooks.PostToolUse.

$ErrorActionPreference = 'SilentlyContinue'

$raw = [Console]::In.ReadToEnd()
if (-not $raw) { exit 0 }

try {
    $payload = $raw | ConvertFrom-Json
} catch {
    exit 0
}

if ($payload.tool_name -ne 'Bash') { exit 0 }

$cmd = $payload.tool_input.command
if (-not $cmd) { exit 0 }
if ($cmd -notmatch 'git\s+commit') { exit 0 }

# Resolve project root from the hook script location.
$projectRoot = Resolve-Path (Join-Path $PSScriptRoot '..\..')
Set-Location $projectRoot

memory-store mine . --namespace example_project 2>&1 | Out-Null
exit 0
