import Fastify from 'fastify';
import oasFastify from '@aurora-interactive/oas-fastify';
import { prisma } from './lib/prisma.js';
import { load as yamlLoad } from 'js-yaml';
import { readFileSync } from 'node:fs';

import * as UserFuctions from "./routes/UserFunctions.js";
import * as SchoolFunctions from "./routes/SchoolFunctions.js";
import * as CategoryFunctions from "./routes/CategoryFunctions.js";

const spec = yamlLoad(readFileSync("./api-spec.yaml"));

// workaround for fastify spec -> route registrar
spec.$id = '$';

const fastify = Fastify({
  logger: false
});

const handler = {
  userLogin: UserFuctions.loginHandler,
  userSignup: UserFuctions.signupHandler,
  getCurrentUser: UserFuctions.getCurrentUserHandler,
  getUserById: UserFuctions.getUserByIdHandler,
  updateUser: UserFuctions.updateUserHandler,
  deleteUser: UserFuctions.deleteUserHandler,
  listSchools: SchoolFunctions.listSchoolsHandler,
  getSchoolById: SchoolFunctions.getSchoolByIdHandler,
  getTopSchools: SchoolFunctions.getTopSchoolsHandler,
  listCategories: CategoryFunctions.listCategoriesHandler,
  createCategory: CategoryFunctions.createCategoryHandler,
  updateCategory: CategoryFunctions.updateCategoryHandler,
  deleteCategory: CategoryFunctions.deleteCategoryHandler
};

fastify.register(oasFastify, { spec, handler });

fastify.prisma = prisma;

try {
  await fastify.listen({ port: 3000 })
} catch (err) {
  console.log(err);
  process.exit(1)
}
