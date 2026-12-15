// tails /tmp/rmtv.log and pipes it into an HTTP SSE stream listening on port 8099.
// daemonizes, returning to caller once the server is listening.
// exits once the first HTTP connection closes.

var net = require('net');
var spawn = require('child_process').spawn;

function objMerge() {
  var out = {};
  for (var i = 0; i < arguments.length; i++) {
    var src = arguments[i];
    for (var k in src) { out[k] = src[k]; }
  }
  return out;
}

if (!process.env.LOGSTREAM_DAEMON) {
  var child = spawn(process.execPath, [__filename], {
    detached: true,
    stdio: ['ignore', 'ignore', 'ignore', 'ipc'],
    env: objMerge(process.env, { LOGSTREAM_DAEMON: '1' })
  });
  child.on('message', function (m) {
    if (m === 'listening') {
      console.log('listening');
      child.disconnect();
      child.unref();
      process.exit(0);
    }
    if (m && m.error) {
      console.error('logstream: ' + m.error);
      process.exit(1);
    }
  });
  child.on('close', function (code, sig) {
    console.error('logstream: daemon died before listening (' + (sig || 'exit ' + code) + ')');
    process.exit(1);
  });
  return;
}

process.on('uncaughtException', function (err) {
  try { process.send({ error: err.code ? err.message : err.stack }); } catch (e) {}
  setTimeout(function () { process.exit(1); }, 100);
});

var server = net.createServer(function (c) {
  server.close();
  c.write(
    'HTTP/1.0 200 OK\r\n' +
    'Content-Type: text/event-stream\r\n' +
    'Cache-Control: no-cache\r\n' +
    'Access-Control-Allow-Origin: *\r\n\r\n'
  );

  var tail = spawn('tail', ['-n', '+1', '-f', '/tmp/rmtv.log']);
  var rest = '';
  tail.stdout.on('data', function (d) {
    var lines = (rest + d).split('\n');
    rest = lines.pop();
    lines.forEach(function (l) { c.write('data: ' + l + '\n\n'); });
  });

  c.on('error', function () {});
  c.on('close', function () { tail.kill(); });
});

server.listen(8099, function () {
  process.send('listening');
  process.disconnect();
});
