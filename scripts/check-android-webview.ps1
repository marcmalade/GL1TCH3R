param(
    [int]$Port = 9222,
    [switch]$ProbeOnly,
    [switch]$ReleaseTest
)

$ErrorActionPreference = 'Stop'
$pages = @(Invoke-RestMethod -Uri "http://127.0.0.1:$Port/json")
$page = $pages | Where-Object {
    $_.title -eq 'GL1TCH3R' -or $_.url -eq 'https://localhost/'
} | Select-Object -First 1
if (-not $page) { throw 'WebView GL1TCH3R introuvable.' }

$socket = [System.Net.WebSockets.ClientWebSocket]::new()
$uri = [Uri]$page.webSocketDebuggerUrl
$socket.ConnectAsync($uri, [Threading.CancellationToken]::None).GetAwaiter().GetResult() | Out-Null
$script:messageId = 0
$script:events = [Collections.Generic.List[object]]::new()

function Send-Cdp {
    param([string]$Method, [hashtable]$Params = @{})
    $script:messageId += 1
    $requestId = $script:messageId
    $payload = @{ id = $requestId; method = $Method; params = $Params } | ConvertTo-Json -Compress -Depth 12
    $bytes = [Text.Encoding]::UTF8.GetBytes($payload)
    $segment = [ArraySegment[byte]]::new($bytes)
    $socket.SendAsync(
        $segment,
        [Net.WebSockets.WebSocketMessageType]::Text,
        $true,
        [Threading.CancellationToken]::None
    ).GetAwaiter().GetResult() | Out-Null

    while ($true) {
        $buffer = [byte[]]::new(1048576)
        $stream = [IO.MemoryStream]::new()
        do {
            $receiveSegment = [ArraySegment[byte]]::new($buffer)
            $receiveTimeout = [Threading.CancellationTokenSource]::new(15000)
            $received = $socket.ReceiveAsync(
                $receiveSegment,
                $receiveTimeout.Token
            ).GetAwaiter().GetResult()
            $receiveTimeout.Dispose()
            $stream.Write($buffer, 0, $received.Count)
        } while (-not $received.EndOfMessage)
        $message = [Text.Encoding]::UTF8.GetString($stream.ToArray()) | ConvertFrom-Json
        if ($message.id -eq $requestId) {
            if ($message.error) { throw ($message.error | ConvertTo-Json -Compress) }
            return $message.result
        }
        if ($message.method) { $script:events.Add($message) }
    }
}

Send-Cdp 'Runtime.enable' | Out-Null
Send-Cdp 'Log.enable' | Out-Null

if ($ReleaseTest) {
    $releaseCheck = Send-Cdp 'Runtime.evaluate' @{
        expression = @'
(() => {
  const app = window.__GL1TCH3R_TEST__;
  const slider = document.querySelector('#release');
  const output = document.querySelector('#release-value');
  if (!app?.audio || !slider || !output) throw new Error('Contrôle Release indisponible.');
  const samples = [40, 160, 800].map((value) => {
    slider.value = String(value);
    slider.dispatchEvent(new Event('input', { bubbles: true }));
    const saved = JSON.parse(localStorage.getItem('gl1tch3r-settings') || '{}');
    return {
      requested: value,
      audioReleaseMs: app.audio.releaseMs,
      output: output.value,
      persisted: saved.releaseMs
    };
  });
  slider.value = '160';
  slider.dispatchEvent(new Event('input', { bubbles: true }));
  return JSON.stringify({ samples, restored: app.audio.releaseMs });
})()
'@
        returnByValue = $true
    }
    $releaseCheck.result.value
    $socket.Dispose()
    exit 0
}

if ($ProbeOnly) {
    $probe = Send-Cdp 'Runtime.evaluate' @{
        expression = @'
JSON.stringify({
  title: document.title,
  readyState: document.readyState,
  href: location.href,
  bodyChildren: document.body?.children.length || 0,
  diagnostics: Boolean(window.__GL1TCH3R_TEST__?.engine),
  programs: window.__GL1TCH3R_TEST__?.engine
    ? [...window.__GL1TCH3R_TEST__.engine.scenePrograms.keys()].sort()
    : [],
  canvas: window.__GL1TCH3R_TEST__?.engine
    ? [window.__GL1TCH3R_TEST__.engine.width, window.__GL1TCH3R_TEST__.engine.height]
    : [],
  qualityScale: window.__GL1TCH3R_TEST__?.engine?.qualityScale,
  adaptiveScale: window.__GL1TCH3R_TEST__?.engine?.adaptiveScale,
  frameIntervalEma: window.__GL1TCH3R_TEST__?.engine
    ? Number(window.__GL1TCH3R_TEST__.engine.frameIntervalEma.toFixed(2))
    : null,
  webglError: window.__GL1TCH3R_TEST__?.engine?.gl?.getError()
})
'@
        returnByValue = $true
    }
    $probe.result.value
    $socket.Dispose()
    exit 0
}

$exercise = @'
(async () => {
  const app = window.__GL1TCH3R_TEST__;
  if (!app?.engine) throw new Error('Diagnostics GL1TCH3R indisponibles.');
  document.querySelector('#close-source')?.click();
  const models = [];
  const groupReadyMs = [];
  for (let group = 0; group < 3; group += 1) {
    for (let attempt = 0; attempt < 256; attempt += 1) {
      app.engine.randomize(`V18-CDP-${group}-${attempt}`);
      if (Math.floor(app.engine.config.model / 25) === group) break;
    }
    models.push(app.engine.config.model);
    const started = performance.now();
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    groupReadyMs.push(Number((performance.now() - started).toFixed(1)));
  }
  await new Promise((resolve) => setTimeout(resolve, 350));
  const gl = app.engine.gl;
  return JSON.stringify({
    title: document.title,
    readyState: document.readyState,
    models,
    groupReadyMs,
    programs: [...app.engine.scenePrograms.keys()].sort(),
    unavailablePrograms: [...app.engine.unavailableSceneVariants],
    parallelShaderCompile: Boolean(app.engine.parallelShaderCompile),
    canvas: [app.engine.width, app.engine.height],
    qualityScale: app.engine.qualityScale,
    adaptiveScale: app.engine.adaptiveScale,
    frameIntervalEma: Number(app.engine.frameIntervalEma.toFixed(2)),
    webglError: gl.getError(),
    errorVisible: document.querySelector('#error')?.classList.contains('is-visible') || false,
    errorText: document.querySelector('#error')?.textContent || '',
    sourceOpen: !document.querySelector('#source-sheet')?.hidden
  });
})()
'@

$evaluation = Send-Cdp 'Runtime.evaluate' @{
    expression = $exercise
    awaitPromise = $true
    returnByValue = $true
}
$snapshot = $evaluation.result.value | ConvertFrom-Json

$errors = @($script:events | Where-Object {
    $_.method -eq 'Runtime.exceptionThrown' -or
    $_.method -eq 'Log.entryAdded' -or
    ($_.method -eq 'Runtime.consoleAPICalled' -and $_.params.type -eq 'error')
})

[pscustomobject]@{
    Snapshot = $snapshot
    RuntimeErrorCount = $errors.Count
    RuntimeErrors = $errors
} | ConvertTo-Json -Depth 14

$socket.Dispose()
