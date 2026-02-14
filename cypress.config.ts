import { defineConfig } from "cypress";
import { prisma } from './lib/prisma.js';

export default defineConfig({
  e2e: {
    setupNodeEvents(on, config) {
      on('task', {
        async reseedDatabase(dbUserId) {
          // drop test artifacts
          await prisma.$executeRaw`DELETE FROM users WHERE user_id != 2;`;
          await prisma.$executeRaw`UPDATE users SET is_soft_deleted = 0 WHERE user_id = 2;`;

          return true;
        },
      })
    },
    baseUrl: "http://localhost:3000/api/v1/"
  },
});
