# 只读收集代理接管证据。输出中不包含命令行、订阅地址或 PAC URL。
$clientPattern = 'clash|mihomo|v2ray|xray|sing[- ]?box|hiddify|nekoray|nekobox|throne|shadowsocks|flclash|sparkle|surge|surfboard|proxifier|happ proxy|stash'
$uninstallKeys = @(
    'HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall\*'
    'HKLM:\Software\Microsoft\Windows\CurrentVersion\Uninstall\*'
    'HKLM:\Software\WOW6432Node\Microsoft\Windows\CurrentVersion\Uninstall\*'
)
$installed = Get-ItemProperty -Path $uninstallKeys -ErrorAction SilentlyContinue |
    Where-Object { $_.DisplayName -match $clientPattern } |
    Select-Object DisplayName, DisplayVersion -Unique
$running = Get-Process | Where-Object { $_.ProcessName -match $clientPattern } |
    Select-Object ProcessName, Id
$services = Get-Service | Where-Object { $_.Name -match $clientPattern -or $_.DisplayName -match $clientPattern } |
    Select-Object Name, Status

$settings = Get-ItemProperty -LiteralPath 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Internet Settings' -ErrorAction SilentlyContinue
$manual = $settings.ProxyEnable -eq 1
# 只检查已配置的本机端口，远程地址及其凭据不进入报告。
function Get-EndpointEvidence([string]$value, [string]$source) {
    if ($value -notmatch '^[a-z][a-z0-9+.-]*://') { $value = 'http://' + $value }
    $uri = $null
    if (-not [uri]::TryCreate($value, [UriKind]::Absolute, [ref]$uri)) { return }
    if (-not $uri.IsLoopback -or $uri.Port -le 0) {
        return [pscustomobject]@{ Source = $source; LocalTcpEndpoint = $false }
    }
    $expectedAddresses = @($uri.DnsSafeHost, '0.0.0.0', '::')
    if ($uri.DnsSafeHost -eq 'localhost') { $expectedAddresses += '127.0.0.1', '::1' }
    $listeners = Get-NetTCPConnection -LocalPort $uri.Port -State Listen -ErrorAction SilentlyContinue |
        Where-Object { $_.LocalAddress -in $expectedAddresses }
    $owners = foreach ($listener in $listeners) {
        Get-Process -Id $listener.OwningProcess -ErrorAction SilentlyContinue | Select-Object ProcessName, Id
    }
    [pscustomobject]@{ Source = $source; LocalTcpEndpoint = $true; Port = $uri.Port; Owners = @($owners | Sort-Object Id -Unique) }
}
$endpoints = @(
    if ($manual) {
        foreach ($entry in ($settings.ProxyServer -split ';')) {
            $address = ($entry.Trim() -replace '^(http|https|ftp|socks)=', '')
            if ($address) { Get-EndpointEvidence $address 'ManualProxy' }
        }
    }
    if ($settings.AutoConfigURL) { Get-EndpointEvidence $settings.AutoConfigURL 'PACHost' }
)
[pscustomobject]@{
    InstalledCandidates = @($installed | Where-Object { $_ })
    RunningCandidates = @($running | Where-Object { $_ })
    ServiceCandidates = @($services | Where-Object { $_ } | Select-Object Name, @{Name='State'; Expression={$_.Status.ToString()}})
    ManualProxyEnabled = $manual
    ExplicitPacConfigured = [bool]$settings.AutoConfigURL
    Endpoints = $endpoints
} | ConvertTo-Json -Depth 5
