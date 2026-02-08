import Fastify from 'fastify';
import oasFastify from '@aurora-interactive/oas-fastify';
import { prisma } from './lib/prisma.js';
import { load as yamlLoad } from 'js-yaml';
import { readFileSync } from 'node:fs';

import * as UserFuctions from "./routes/UserFunctions.js";

const spec = yamlLoad(readFileSync("./api-spec.yaml"));

// workaround for fastify spec -> route registrar
spec.$id = '$';

const fastify = Fastify({
  logger: true
});

const handler = {
    userLogin: UserFuctions.loginHandler,
    userSignup: UserFuctions.signupHandler
};

fastify.register(oasFastify, { spec, handler });

fastify.prisma = prisma;

try {
  await fastify.listen({ port: 3000 })
} catch (err) {
  fastify.log.error(err)
  process.exit(1)
}
