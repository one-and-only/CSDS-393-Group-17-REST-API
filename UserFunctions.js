import { hash as passwordHash, verify as verifyPassword } from "@node-rs/argon2";

export async function loginHandler(request, reply, fastify) {
    const { username, password } = request.body;

    const user = await prisma.users.findFirst({
        include: {
            password: true,
            accessToken: true
        },
        where: {
            username: username
        }
    });

    if (user == null) {
        res.status(400).send();
        return;
    }

    if (!(await verifyPassword(user.password, password))) {
        res.status(400).send();
        return;
    }

    return {
        accessToken: user.accessToken
    };
}