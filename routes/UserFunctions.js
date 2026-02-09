import { hash as passwordHash, verify as verifyPassword } from "@node-rs/argon2";
import { randomBytes } from "node:crypto";

export async function loginHandler(request, reply, fastify) {
    const { username, password } = request.body;

    const user = await fastify.prisma.users.findFirst({
        select: {
            password: true,
            access_token: true
        },
        where: {
            username: username
        }
    });

    if (user == null) {
        reply.status(400).send();
        return;
    }

    if (!(await verifyPassword(user.password, password))) {
        reply.status(400).send();
        return;
    }

    return {
        accessToken: user.access_token
    };
}

export async function signupHandler(request, reply, fastify) {
    const { firstName, lastName, school: schoolString, username, email, password } = request.body;

    const schoolIdFromString = await fastify.prisma.school.findFirst({
        select: {
            school_id: true
        },
        where: {
            school_name: schoolString
        }
    });

    if (schoolIdFromString === null) {
        reply.status(400).send();
        return;
    }

    const user = await fastify.prisma.users.create({
        data: {
            username,
            email,
            password: await passwordHash(password),
            first_name: firstName,
            last_name: lastName,
            school_id: schoolIdFromString.school_id,
            access_token: randomBytes(64).toString("hex")
        }
    });

    return {
        accessToken: user.access_token
    };
}

export async function getCurrentUserHandler(request, reply, fastify) {
    reply.status(401);
    return;
}

export async function getUserByIdHandler(request, reply, fastify) {
    reply.status(401);
    return;
}

export async function updateUserHandler(request, reply, fastify) {
    reply.status(401);
    return;
}

export async function deleteUserHandler(request, reply, fastify) {
    reply.status(401);
    return;
}