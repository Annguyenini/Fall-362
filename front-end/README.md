Instruction
1. in /front-end
2. npm install ( if not install npm, pls install before continue)
3. check if /node_modules exists inside /front-end
4. to run dev server : npm run dev

## End-to-end tests

Set `TARGET_BACKEND` in `.env` to the backend URL used by the Vite `/api` proxy. Install the Playwright Chromium browser once with `npx playwright install chromium`, then run the frontend E2E suite with `npm run test:e2e`.
