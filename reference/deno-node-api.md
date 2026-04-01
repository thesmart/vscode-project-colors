# Deno Node.js Built-in API Reference

All modules use `node:` prefix: `import fs from 'node:fs'`

## File System

| Module             | Description                                                         |
| ------------------ | ------------------------------------------------------------------- |
| `node:fs`          | Sync/async file operations (read, write, watch, stat, mkdir, rm)    |
| `node:fs/promises` | Promise-based fs API — preferred for async code                     |
| `node:path`        | Cross-platform path manipulation (join, resolve, basename, extname) |

## Network & HTTP

| Module              | Description                                                    |
| ------------------- | -------------------------------------------------------------- |
| `node:http`         | HTTP/1.1 server and client (`createServer`, `request`, `get`)  |
| `node:https`        | HTTPS server and client with TLS                               |
| `node:http2`        | HTTP/2 server and client (multiplexed streams, server push)    |
| `node:net`          | TCP/IPC sockets (`createServer`, `createConnection`, `Socket`) |
| `node:dns`          | DNS resolution (`lookup`, `resolve`, `reverse`)                |
| `node:dns/promises` | Promise-based DNS API                                          |
| `node:dgram`        | UDP datagram sockets (`createSocket`)                          |
| `node:tls`          | TLS/SSL encrypted streams and secure server/client             |

## Process & System

| Module                | Description                                                           |
| --------------------- | --------------------------------------------------------------------- |
| `node:process`        | Process info, env, argv, stdin/stdout/stderr, exit, signals           |
| `node:os`             | OS info (cpus, memory, platform, hostname, tmpdir, networkInterfaces) |
| `node:child_process`  | Spawn subprocesses (`exec`, `execFile`, `spawn`, `fork`)              |
| `node:cluster`        | Multi-process clustering for load balancing                           |
| `node:worker_threads` | Thread-based parallelism (Worker, MessageChannel, SharedArrayBuffer)  |

## Crypto & Security

| Module        | Description                                                         |
| ------------- | ------------------------------------------------------------------- |
| `node:crypto` | Hashing, HMAC, encryption, decryption, key generation, certificates |

## Data & Streams

| Module                  | Description                                                       |
| ----------------------- | ----------------------------------------------------------------- |
| `node:stream`           | Readable, Writable, Transform, Duplex, pipeline, compose          |
| `node:stream/consumers` | Consume streams as arrayBuffer, blob, buffer, json, text          |
| `node:stream/promises`  | Promise-based stream utilities (pipeline, finished)               |
| `node:stream/web`       | Web Streams API (ReadableStream, WritableStream, TransformStream) |
| `node:buffer`           | Binary data handling with `Buffer` class                          |
| `node:zlib`             | Compression/decompression (gzip, deflate, brotli)                 |
| `node:string_decoder`   | Decode Buffer to string preserving multi-byte chars               |

## Utilities

| Module                 | Description                                                        |
| ---------------------- | ------------------------------------------------------------------ |
| `node:util`            | Utility functions (promisify, inspect, format, types, TextDecoder) |
| `node:util/types`      | Type-checking helpers (isArrayBuffer, isPromise, isProxy, etc.)    |
| `node:events`          | EventEmitter class — on, once, emit, removeListener                |
| `node:url`             | URL parsing/formatting (URL class, parse, format, fileURLToPath)   |
| `node:querystring`     | Query string encode/decode (parse, stringify, escape, unescape)    |
| `node:timers`          | Timer functions (setTimeout, setInterval, setImmediate)            |
| `node:timers/promises` | Promise-based timers (setTimeout, setInterval, scheduler.wait)     |
| `node:punycode`        | Punycode encoding for internationalized domain names (deprecated)  |
| `node:constants`       | OS and fs constants (re-exported from os.constants/fs.constants)   |
| `node:module`          | Module system utilities (`createRequire`, `builtinModules`)        |
| `node:sqlite`          | SQLite database interface                                          |

## Assertions & Testing

| Module                | Description                                                      |
| --------------------- | ---------------------------------------------------------------- |
| `node:assert`         | Assertion functions (ok, equal, deepEqual, throws, rejects)      |
| `node:assert/strict`  | Strict-mode assertions (uses === and deepStrictEqual by default) |
| `node:test`           | Built-in test runner (describe, it, test, mock)                  |
| `node:test/reporters` | Test output formatters (spec, dot, tap, junit)                   |

## Diagnostics & Debugging

| Module                     | Description                                                       |
| -------------------------- | ----------------------------------------------------------------- |
| `node:inspector`           | V8 inspector/debugger protocol integration                        |
| `node:inspector/promises`  | Promise-based inspector API                                       |
| `node:perf_hooks`          | Performance measurement (PerformanceObserver, mark, measure)      |
| `node:async_hooks`         | Track async resource lifecycle (AsyncLocalStorage, AsyncResource) |
| `node:diagnostics_channel` | Named channels for publishing/subscribing diagnostic data         |
| `node:trace_events`        | Trace event categories for performance tracing                    |

## Interactive & Runtime

| Module                   | Description                                                    |
| ------------------------ | -------------------------------------------------------------- |
| `node:readline`          | Line-by-line input from readable streams (createInterface)     |
| `node:readline/promises` | Promise-based readline API                                     |
| `node:repl`              | Read-Eval-Print Loop for interactive JS execution              |
| `node:vm`                | V8 virtual machine contexts for sandboxed code execution       |
| `node:tty`               | Terminal/TTY stream handling (isatty, WriteStream, ReadStream) |
| `node:v8`                | V8 engine API (serialize, deserialize, heap statistics)        |
| `node:domain`            | Error-handling domains (deprecated — use async_hooks instead)  |
| `node:wasi`              | WebAssembly System Interface                                   |
| `node:sea`               | Single Executable Application support                          |
| `node:console`           | Console output (log, warn, error, table, time, assert)         |

## Global Objects

Available in npm package scope without import:

- `Buffer` — binary data manipulation
- `process` — process info and environment
- `global` — global namespace object
- `__dirname` / `__filename` — module path info (use `import.meta.dirname` /
  `import.meta.filename` in ESM)
- Web standards: `fetch`, `URL`, `TextEncoder`, `TextDecoder`, `crypto`
