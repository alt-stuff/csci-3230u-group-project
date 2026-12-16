import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const app = express();
const PORT = Number(process.env.PORT || 4242);

if (process.env.DEPLOY !== undefined || process.env.PAPER_CRITIC_DEPLOY !== undefined) {
  const frontendDirectory = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    '../../paper-critic/dist'
  );

  app.use(express.static(frontendDirectory));
}

app.use(express.json());

import { bookAPI } from "./book-api.js"
import { reviewAPI } from "./review-api.js"
import { profileAPI } from "./profile-api.js"
app.use('/api', bookAPI)
app.use('/api', reviewAPI)
app.use('/api', profileAPI)

if (process.env.DEPLOY !== undefined || process.env.PAPER_CRITIC_DEPLOY !== undefined) {
  const frontendDirectory = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    '../../paper-critic/dist'
  );

  app.get(/.*/, (req, res, next) => {
    if (req.method !== 'GET' || req.accepts('html') === false) {
      next();
      return;
    }

    res.sendFile(path.join(frontendDirectory, 'index.html'), (error) => {
      if (error) next(error);
    });
  });
}

app.listen(PORT, (error?: Error) => {
  if (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
  console.log(`Server running on http://localhost:${PORT}`);
});
