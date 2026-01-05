import { config } from 'dotenv';
import path from 'node:path';
import { defineConfig, env } from 'prisma/config';

config({ path: path.join(__dirname, '../../../.env.local') });

export default defineConfig({
  schema: path.join(__dirname, 'schema.prisma'),
  migrations: {
    path: path.join(__dirname, 'migrations'),
  },
  datasource: {
    url: process.env.USER_DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/user_db',
  },
});
