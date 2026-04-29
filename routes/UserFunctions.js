import { hash as passwordHash, verify as verifyPassword } from "@node-rs/argon2";
import { randomBytes } from "node:crypto";

/**
 * get user's profile
 * @param prisma 
 * @param {number} userId 
 * @param {string} accessToken 
 */
async function getUserProfile(prisma, userId = null, accessToken = null) {
    return await prisma.users.findFirst({
        where: {
            access_token: accessToken ?? undefined,
            user_id: userId ?? undefined,
            is_soft_deleted: false
        },
        select: {
            user_id: true,
            username: true,
            first_name: true,
            last_name: true,
            email: true,
            school: {
                select: {
                    school_id: true,
                    school_name: true
                }
            }
        }
    });
}

/**
 * API route handler to login
 * @param request 
 * @param reply 
 * @param fastify 
 */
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

/**
 * API route handler to sign up
 * @param request 
 * @param reply 
 * @param fastify 
 */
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

/**
 * API route handler to get current user info
 * @param request 
 * @param reply 
 * @param fastify 
 */
export async function getCurrentUserHandler(request, reply, fastify) {
    if (typeof request.headers.authorization !== "string") {
        reply.status(401);
        return;
    }

    const accessToken = request.headers.authorization.substring(7); // raw Authorization header to just the token part
    const user = await getUserProfile(fastify.prisma, null, accessToken);

    if (user === null) {
        reply.status(401);
        return;
    }

    return {
        userId: user.user_id,
        firstName: user.first_name,
        lastName: user.last_name,
        schoolId: user.school.school_id,
        email: user.email,
        username: user.username,
        schoolName: user.school.school_name
    };
}

/**
 * API route handler to get public user by ID
 * @param request 
 * @param reply 
 * @param fastify 
 */
export async function getUserByIdHandler(request, reply, fastify) {
    const userId = request.params.id;
    if (typeof userId !== "number") {
        reply.status(404);
        return;
    }

    const user = await getUserProfile(fastify.prisma, userId, null);
    if (user === null) {
        reply.status(404);
        return;
    }

    return {
        userId: user.user_id,
        firstName: user.first_name,
        lastName: user.last_name,
        schoolId: user.school.school_id,
        email: user.email,
        username: user.username,
        schoolName: user.school.school_name
    };
}

/**
 * API route handler to update user profile
 * @param request 
 * @param reply 
 * @param fastify 
 */
export async function updateUserHandler(request, reply, fastify) {
    if (typeof request.params.id !== "number") {
        reply.status(404);
        return;
    }

    if (typeof request.headers.authorization !== "string") {
        reply.status(401);
        return;
    }

    // check for empty body
    // empty body means there's nothing to update
    if (Object.keys(request.body).length === 0) {
        reply.status(400);
        return;
    }

    const userInfo = await fastify.prisma.users.findFirst({
        select: {
            user_id: true,
            username: true,
            first_name: true,
            last_name: true,
            email: true,
            school: {
                select: {
                    school_id: true,
                    school_name: true,
                }
            }
        },
        where: {
            access_token: request.headers.authorization.substring(7)
        }
    });

    if (userInfo === null) {
        reply.status(401);
        return;
    }

    if (userInfo.user_id != request.params.id) {
        reply.status(404);
        return;
    }

    const targetUsername = request.body.username ?? userInfo.username;
    const targetFirstName = request.body.firstName ?? userInfo.first_name;
    const targetLastName = request.body.lastName ?? userInfo.last_name;

    await fastify.prisma.users.update({
        data: {
            username: targetUsername,
            first_name: targetFirstName,
            last_name: targetLastName
        },
        where: {
            user_id: userInfo.user_id
        }
    });

    return {
        userId: userInfo.user_id,
        username: targetUsername,
        firstName: targetFirstName,
        lastName: targetLastName,
        email: userInfo.email,
        schoolId: userInfo.school.school_id,
        schoolName: userInfo.school.school_name
    };
}

/**
 * API route handler to soft-delete user
 * @param request 
 * @param reply 
 * @param fastify 
 */
export async function deleteUserHandler(request, reply, fastify) {
    if (typeof request.params.id !== "number") {
        reply.status(404);
        return;
    }

    if (typeof request.headers.authorization !== "string") {
        reply.status(401);
        return;
    }

    const userInfo = await fastify.prisma.users.findFirst({
        select: {
            user_id: true,
        },
        where: {
            access_token: request.headers.authorization.substring(7)
        }
    });

    if (userInfo === null) {
        reply.status(401);
        return;
    }

    if (userInfo.user_id != request.params.id) {
        reply.status(404);
        return;
    }

    await fastify.prisma.users.update({
        data: {
            is_soft_deleted: true
        },
        where: {
            user_id: userInfo.user_id
        }
    });

    return;
}