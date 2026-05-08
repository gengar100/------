function Resolve-WeChatCliPath {
    if ($env:WECHAT_DEVTOOLS_CLI_PATH -and (Test-Path -LiteralPath $env:WECHAT_DEVTOOLS_CLI_PATH)) {
        return $env:WECHAT_DEVTOOLS_CLI_PATH
    }

    $directCandidates = @(
        'G:\Software\微信web开发者工具\cli.bat',
        'G:\Software\微信开发者工具\cli.bat',
        'C:\Program Files (x86)\Tencent\微信web开发者工具\cli.bat',
        'C:\Program Files\Tencent\微信web开发者工具\cli.bat',
        'C:\Program Files (x86)\Tencent\微信开发者工具\cli.bat',
        'C:\Program Files\Tencent\微信开发者工具\cli.bat'
    )

    foreach ($candidate in $directCandidates) {
        if ($candidate -and (Test-Path -LiteralPath $candidate)) {
            return $candidate
        }
    }

    $candidateRoots = @(
        'G:\Software',
        ${env:ProgramFiles(x86)},
        $env:ProgramFiles
    ) | Where-Object { $_ -and (Test-Path -LiteralPath $_) }

    foreach ($root in $candidateRoots) {
        $match = Get-ChildItem -Path $root -Filter 'cli.bat' -Recurse -ErrorAction SilentlyContinue |
            Select-Object -First 1 -ExpandProperty FullName
        if ($match) {
            return $match
        }
    }

    return $null
}

$script:WeappAutomationConfig = [ordered]@{
    WeChatCliPath = Resolve-WeChatCliPath
    ProjectRoot = (Join-Path $PSScriptRoot '..')
    MiniProgramProjectPath = (Join-Path $PSScriptRoot '..\unpackage\dist\dev\mp-weixin')
    AutoPort = 9420
    WsEndpoint = 'ws://127.0.0.1:9420'
    Language = 'zh'
}

function Get-WeappAutomationConfig {
    return [pscustomobject]$script:WeappAutomationConfig
}
