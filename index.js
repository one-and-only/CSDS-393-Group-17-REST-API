import Fastify from 'fastify'
import spec from "./api-spec.json" with { type: "json" }
import oasFastify from '@aurora-interactive/oas-fastify';
import { prisma } from './lib/prisma.js'

import * as UserFuctions from "./UserFunctions.js";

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
