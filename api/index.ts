import { createApiApp } from '../server/app.ts';

const app = createApiApp();

// Vercel's default API body parser is 1 MB; audio upload requests need a larger,
// but still platform-safe, payload allowance. Express applies the same cap.
export const config = {
  api: {
    bodyParser: {
      sizeLimit: '4.5mb',
    },
  },
};

export default app;
