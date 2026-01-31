export async function loginHandler(request, reply, fastify) {
    console.log(fastify.prisma);
    reply.status(400).send();
    return;
    // return {"received_message": "testMessage"};
}