import 'dotenv/config';
import app from './app.js';
import { connectDatabase } from './config/db.js';

const port = process.env.PORT || 5000;

try {
  await connectDatabase();
  app.listen(port, () => console.log(`server is running on http://localhost:${port}`));
} catch (error) {
  console.error('Failed to start server:', error);
  process.exit(1);
}
