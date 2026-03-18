import { defineConfig } from "cypress";
import { prisma } from './lib/prisma.js';

export default defineConfig({
  e2e: {
    setupNodeEvents(on, config) {
      on('task', {
        // drop test artifacts
        async reseedUsersTable() {
          return await prisma.$transaction([
            prisma.users.deleteMany({
              where: {
                user_id: {
                  notIn: [2, 3]
                }
              }
            }),
            prisma.$executeRaw`UPDATE users SET is_soft_deleted = 0, first_name = 'Unit', last_name = 'Test', username = 'UnitTester' WHERE user_id = 2;`,
            prisma.$executeRaw`UPDATE users SET is_soft_deleted = 0, first_name = 'Unit', last_name = 'Test Jr.', username = 'UnitTester2' WHERE user_id = 3;`,
          ]);
        },

        async reseedCategoriesTable() {
          return await prisma.$transaction([
            prisma.category.deleteMany({
              where: {
                category_id: {
                  notIn: [1, 2, 3, 4]
                }
              }
            }),
            prisma.$executeRaw`REPLACE INTO Category (category_id, category_name, category_weight, category_description) VALUES (1, 'Academic', 3, 'Studying for an exam, completing coursework, etc.');`
          ]);
        },

        async reseedUserActivityTable() {
          return await prisma.$transaction([
            prisma.user_Activity.deleteMany({
              where: {
                activity_id: {
                  not: 1
                }
              }
            }),
            prisma.$executeRaw`SET FOREIGN_KEY_CHECKS = 0;`,
            prisma.$executeRaw`REPLACE INTO User_Activity (activity_id, user_id, category_name, activity_deadline, details) VALUES (1, 2, 'Professional', '2026-03-01 23:59:00', '');`,
            prisma.$executeRaw`SET FOREIGN_KEY_CHECKS = 1;`
          ]);
        },

        async reseedUserActivityPostsTable() {
          return await prisma.$transaction([
            prisma.likes.deleteMany({}),
            prisma.$executeRaw`REPLACE INTO User_Activity_Posts (post_id, user_id, category_name, activity_id, post_date, post_status, caption) VALUES (1, 2, 'Professional', 1, '2026-02-28 22:15:02', 'public', 'This is a test post! Nothing much going on here...');`,
            prisma.$executeRaw`REPLACE INTO User_Activity_Posts (post_id, user_id, category_name, activity_id, post_date, post_status, caption) VALUES (2, 3, 'Professional', 1, '2026-02-28 22:15:02', 'public', 'This is a test post! Nothing much going on here...');`
          ])
        },

        // tasks used for friend request unit tests to work correctly
        async clearFriendRequestsTable() {
          return await prisma.$transaction([
            prisma.friend_Requests.deleteMany({})
          ])
        },

        async prepAcceptedFriendRequests() {
          const [res] = await prisma.$transaction([
            prisma.friend_Requests.create({
              data: {
                friend_request_id: 1,
                initiator_user_id: 2,
                target_user_id: 3,
                status: "accepted"
              }
            })
          ]);
          return !!res;
        },

        async prepPendingFriendRequests() {
          const [res] = await prisma.$transaction([
            prisma.friend_Requests.create({
              data: {
                friend_request_id: 1,
                initiator_user_id: 2,
                target_user_id: 3,
                status: "pending"
              }
            })
          ]);

          return !!res;
        }
      })
    },
    baseUrl: "http://localhost:3000/api/v1/"
  },
});
