# pi-request-id

Pi package that displays the latest provider `x-request-id` response header below the editor.

The extension listens for Pi provider responses, reads the normalized `x-request-id` header, and updates a small widget below the input box. If a provider or transport does not expose that header, the extension leaves the current display unchanged and does not show a placeholder.

## Install

```bash
pi install https://github.com/kyle-li-dev/pi-request-id
```

For a private repository over SSH:

```bash
pi install git:git@github.com:kyle-li-dev/pi-request-id
```

## Development

```bash
npm install
npm run typecheck
pi -e ./extensions/index.ts
```
