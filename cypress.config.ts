import { defineConfig } from "cypress";
import { prisma } from './lib/prisma.js';

export default defineConfig({
  e2e: {
    setupNodeEvents(on, config) {
      on('task', {
        // drop test artifacts
        async reseedUsersTable() {
          await prisma.$executeRaw`DELETE FROM users WHERE user_id != 2;`;
          await prisma.$executeRaw`UPDATE users SET is_soft_deleted = 0, first_name = 'Unit', last_name = 'Test', username = 'UnitTester' WHERE user_id = 2;`;

          return true;
        },

        async reseedCategoriesTable() {
          await prisma.category.deleteMany({
            where: {
              category_id: {
                notIn: [1, 2, 3, 4]
              }
            }
          });

          await prisma.$executeRaw`REPLACE INTO Category (category_id, category_name, category_weight, category_description) VALUES (1, 'Academic', 3, 'Studying for an exam, completing coursework, etc.')`;

          return true;
        },

        async reseedUserActivityTable() {
          await prisma.user_Activity.deleteMany({
            where: {
              activity_id: {
                not: 1
              }
            }
          });

          await prisma.$executeRaw`REPLACE INTO User_Activity (activity_id, user_id, category_name, activity_deadline, details) VALUES (1, 2, 'Professional', '2026-03-01 23:59:00', '')`;

          return true;
        }
      })
    },
    baseUrl: "http://localhost:3000/api/v1/"
  },
});
