# Nominatim Reverse Geocode Tester

A small web tool for testing the reverse geocoding endpoint of a [Nominatim](https://nominatim.org/) server. Enter a latitude and longitude, and the tool shows the address Nominatim returns at each zoom level (0–18), along with response times and the raw JSON.

**Live site:** https://nominatim-tester.incursion.duckdns.org/

The project has no dependencies. It is a single Node.js server (`server.js`) and a single-page UI (`index.html`).

## Features

- Reverse geocode a `lat, lon` pair (paste values such as `12.97, 77.55`).
- Compare results across a chosen zoom range, 0 to 18.
- Choose extra output: `addressdetails`, `namedetails` and others.
- Set `accept-language` to test localized results.
- Check server health through Nominatim's `/status` endpoint.
- View the response time for each request and inspect the raw JSON.
- Override the Nominatim server URL from the page header.

## Requirements

- Node.js 18 or later (uses the built-in `fetch` and `AbortSignal.timeout`).
- A reachable Nominatim server.

## Usage

```sh
NOMINATIM_URL=http://127.0.0.1:8088 PORT=3999 node server.js
```

Open http://127.0.0.1:3999.

### Configuration

| Variable        | Default                  | Description                          |
| --------------- | ------------------------ | ------------------------------------ |
| `NOMINATIM_URL` | `http://127.0.0.1:8088`  | Base URL of the Nominatim server     |
| `PORT`          | `3999`                   | Port the tester listens on           |
| `TIMEOUT_MS`    | `10000`                  | Timeout for upstream requests (ms)   |

The server binds to `127.0.0.1` only.

## How it works

`server.js` serves the UI and proxies requests to Nominatim, which avoids browser CORS problems.

| Route                | Behavior                                                                  |
| -------------------- | ------------------------------------------------------------------------- |
| `GET /`              | Serves `index.html`                                                       |
| `GET /api/config`    | Returns the configured Nominatim URL as JSON                              |
| `GET /api/reverse`   | Proxies to `<NOMINATIM_URL>/reverse` with the same query string           |
| `GET /api/status`    | Proxies to `<NOMINATIM_URL>/status` with the same query string            |

Proxied responses include an `X-Elapsed-Ms` header with the upstream round-trip time, which the UI displays. If Nominatim cannot be reached, the proxy returns HTTP 502 with a JSON error. The server also sends `Access-Control-Allow-Origin: *`, so the page can be opened from another origin, such as a static file server.

## Files

- `server.js`: HTTP server and proxy.
- `index.html`: UI with inline CSS and JavaScript.
