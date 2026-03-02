import { getUserAuthInfo, areUsersFriends } from "../lib/users.js";

export async function listFriendsHandler(request, reply, fastify) {
    const accessToken = (request.headers.authorization ?? "").substring(7);
    const userInfo = await getUserAuthInfo(fastify.prisma, accessToken);

    if (userInfo === null) {
        reply.status(401);
        return;
    }

    const targetUserCheck = await fastify.prisma.users.findFirst({
        where: {
            user_id: request.params.id
        },
        select: {
            user_id: true
        }
    });
    if (targetUserCheck === null) {
        reply.status(404);
        return;
    }

    const friendsList = await fastify.prisma.Friend_Requests.findMany({
        where: {
            OR: [
                { initiator_user_id: request.params.id, status: "accepted" },
                { target_user_id: request.params.id, status: "accepted" }
            ]
        },
        select: {
            users_Friend_Requests_initiator_user_idTousers: {
                select: {
                    user_id: true,
                    first_name: true,
                    last_name: true,
                    username: true,
                    email: true,
                    school: {
                        select: { school_id: true, school_name: true }
                    }
                }
            },
            users_Friend_Requests_target_user_idTousers: {
                select: {
                    user_id: true,
                    first_name: true,
                    last_name: true,
                    username: true,
                    email: true,
                    school: {
                        select: { school_id: true, school_name: true }
                    }
                }
            }
        }
    });

    return friendsList.map(friendEntry => {
        // determine which side of the relationship is the friend (not the current user)
        const friend = Number(friendEntry.users_Friend_Requests_initiator_user_idTousers.user_id) === request.params.id
            ? friendEntry.users_Friend_Requests_target_user_idTousers
            : friendEntry.users_Friend_Requests_initiator_user_idTousers;

        return {
            userId: Number(friend.user_id),
            firstName: friend.first_name,
            lastName: friend.last_name,
            username: friend.username,
            email: friend.email,
            schoolId: Number(friend.school.school_id),
            schoolName: friend.school.school_name,
        };
    });
}

export async function pendingFriendRequestsHandler(request, reply, fastify) {
    const accessToken = (request.headers.authorization ?? "").substring(7);
    const userInfo = await getUserAuthInfo(fastify.prisma, accessToken);

    if (userInfo === null) {
        reply.status(401);
        return;
    }

    const pendingFriendRequests = await fastify.prisma.Friend_Requests.findMany({
        where: {
            target_user_id: userInfo.user_id,
            status: "pending"
        },
        select: {
            users_Friend_Requests_initiator_user_idTousers: {
                select: {
                    user_id: true,
                    first_name: true,
                    last_name: true,
                    username: true,
                    email: true,
                    school: {
                        select: { school_id: true, school_name: true }
                    }
                }
            }
        }
    });

    return pendingFriendRequests.map(friendRequest => ({
        userId: Number(friendRequest.users_Friend_Requests_initiator_user_idTousers.user_id),
        firstName: friendRequest.users_Friend_Requests_initiator_user_idTousers.first_name,
        lastName: friendRequest.users_Friend_Requests_initiator_user_idTousers.last_name,
        username: friendRequest.users_Friend_Requests_initiator_user_idTousers.username,
        email: friendRequest.users_Friend_Requests_initiator_user_idTousers.email,
        schoolId: Number(friendRequest.users_Friend_Requests_initiator_user_idTousers.school.school_id),
        schoolName: friendRequest.users_Friend_Requests_initiator_user_idTousers.school.school_name,
    }));
}

export async function sendFriendRequestHandler(request, reply, fastify) {
    const accessToken = (request.headers.authorization ?? "").substring(7);
    const userInfo = await getUserAuthInfo(fastify.prisma, accessToken);

    if (userInfo === null) {
        reply.status(401);
        return;
    }

    const targetUserInfo = await fastify.prisma.users.findFirst({
        where: {
            user_id: request.params.id
        },
        select: {
            user_id: true
        }
    });
    if (targetUserInfo === null) {
        reply.status(404);
        return;
    }

    const areFriends = await areUsersFriends(fastify.prisma, userInfo.user_id, request.params.id);
    if (areFriends) {
        reply.status(400);
        return;
    }

    await fastify.prisma.Friend_Requests.create({
        data: {
            initiator_user_id: userInfo.user_id,
            target_user_id: request.params.id
        }
    });

    reply.status(201);
}

// TODO move the core functionality code to a separate
// library function since accept and reject friend request
// are both very similar
export async function acceptFriendRequestHandler(request, reply, fastify) {
    const accessToken = (request.headers.authorization ?? "").substring(7);
    const userInfo = await getUserAuthInfo(fastify.prisma, accessToken);

    if (userInfo === null) {
        reply.status(401);
        return;
    }

    const friendRequest = await fastify.prisma.Friend_Requests.findFirst({
        where: {
            target_user_id: userInfo.user_id,
            initiator_user_id: request.params.id,
            status: "pending"
        },
        select: {
            friend_request_id: true
        }
    });

    if (friendRequest === null) {
        reply.status(404);
        return;
    }

    await fastify.prisma.Friend_Requests.update({
        where: {
            friend_request_id: friendRequest.friend_request_id
        },
        data: {
            status: "accepted"
        }
    });
}

export async function rejectFriendRequestHandler(request, reply, fastify) {
    const accessToken = (request.headers.authorization ?? "").substring(7);
    const userInfo = await getUserAuthInfo(fastify.prisma, accessToken);

    if (userInfo === null) {
        reply.status(401);
        return;
    }

    const friendRequest = await fastify.prisma.Friend_Requests.findFirst({
        where: {
            target_user_id: userInfo.user_id,
            initiator_user_id: request.params.id,
            status: "pending"
        },
        select: {
            friend_request_id: true
        }
    });

    if (friendRequest === null) {
        reply.status(404);
        return;
    }

    await fastify.prisma.Friend_Requests.delete({
        where: {
            friend_request_id: friendRequest.friend_request_id
        }
    });
}

export async function removeFriendHandler(request, reply, fastify) {
    const accessToken = (request.headers.authorization ?? "").substring(7);
    const userInfo = await getUserAuthInfo(fastify.prisma, accessToken);

    if (userInfo === null) {
        reply.status(401);
        return;
    }

    const friendship = await fastify.prisma.Friend_Requests.findFirst({
        where: {
            OR: [
                {
                    initiator_user_id: userInfo.user_id,
                    target_user_id: request.params.friendId,
                    status: "accepted"
                },
                {
                    initiator_user_id: request.params.friendId,
                    target_user_id: userInfo.user_id,
                    status: "accepted"
                },
            ],
        },
        select: {
            friend_request_id: true
        }
    });

    if (friendship === null) {
        reply.status(404);
        return;
    }

    await fastify.prisma.Friend_Requests.delete({
        where: {
            friend_request_id: friendship.friend_request_id
        }
    });
}