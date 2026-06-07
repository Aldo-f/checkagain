# CheckAgain

AI-powered GitHub commit analysis and edit suggestions using FreeLLMAPI.

## Documentation

See the full documentation in the Obsidian vault: `/mnt/HDD1/nextcloud/data/aldo/files/Obsidian/Projects/CheckAgain/README.md`

This public documentation is also available at: https://aldo-f.github.io/checkagain/

## Quick Start

1. Copy `.env.example` to `.env` and fill in the required values:
   - `FREELLAPI_URL`: Your FreeLLMAPI endpoint (e.g., `https://freellm.aldof.duckdns.org`)
   - `FREELLAPI_API_KEY`: Your FreeLLMAPI API key
   - `FREELLM_MODEL`: Optional model name (default: `llama3`)
   - `GITHUB_TOKEN`: GitHub personal access token with repo scope
   - `WEBHOOK_SECRET`: Secret for validating GitHub webhooks
   - `PORT`: Port to run the server on (default: `3000`)

2. Install dependencies:
   ```bash
   npm install
   ```

3. Build the TypeScript code:
   ```bash
   npm run build
   ```

4. Start the server:
   ```bash
   npm start
   ```

## Development

- Run tests: `npm test`
- Run in development mode: `npm run dev` (if you set up a dev script)
- Lint: `npm run lint` (if you set up a lint script)

## Docker

Build and run with Docker Compose (includes Traefik labels for automatic exposure):

```bash
docker compose up --build
```

The service will be available at `https://checkagain.dev.aldof.duckdns.org/webhook` (assuming the DNS record points to your Traefik instance).

## License

ISC