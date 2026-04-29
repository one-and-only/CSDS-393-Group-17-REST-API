import { getUserAuthInfo, areUsersFriends, friendsOfUserById } from "../lib/users.js";

/**
 * API route handler to get user's activities
 * @param request 
 * @param reply 
 * @param fastify 
 */
export async function getUserActivitiesHandler(request, reply, fastify) {
    const accessToken = (request.headers.authorization ?? "").substring(7);
    const targetUserId = request.params.id;
    const userInfo = await getUserAuthInfo(fastify.prisma, accessToken);

    if (userInfo === null) {
        reply.status(401);
        return;
    }

    const targetUserInfo = await fastify.prisma.users.count({
        where: {
            user_id: targetUserId
        }
    });

    // check for user existence
    if (targetUserInfo < 1) {
        reply.status(404);
        return;
    }

    const areFriends = await areUsersFriends(fastify.prisma, userInfo.user_id, targetUserId);

    const targetUserActivities = await fastify.prisma.User_Activity.findMany({
        where: {
            user_id: targetUserId,
            is_private: areFriends ? undefined : false
        },
        select: {
            activity_id: true,
            category_name: true,
            activity_status: true,
            activity_deadline: true,
        }
    });

    return targetUserActivities.map(activity => ({
        activityId: activity.activity_id,
        userId: targetUserId,
        categoryName: activity.category_name,
        activityStatus: activity.activity_status,
        activityDeadline: activity.activity_deadline
    }));
}

/**
 * API route handler to get activities for current user
 * @param request 
 * @param reply 
 * @param fastify 
 */
export async function listActivitiesHandler(request, reply, fastify) {
    const accessToken = (request.headers.authorization ?? "").substring(7)
    const userInfo = await getUserAuthInfo(fastify.prisma, accessToken);

    if (userInfo === null) {
        reply.status(401);
        return;
    }

    const userActivities = await fastify.prisma.User_Activity.findMany({
        where: {
            user_id: userInfo.user_id,
        },
        select: {
            activity_id: true,
            category_name: true,
            activity_status: true,
            activity_deadline: true,
        }
    });

    return userActivities.map(activity => ({
        activityId: activity.activity_id,
        userId: userInfo.user_id,
        categoryName: activity.category_name,
        activityStatus: activity.activity_status,
        activityDeadline: activity.activity_deadline
    }));
}

/**
 * API route handler to create an activity
 * @param request 
 * @param reply 
 * @param fastify 
 * @returns 
 */
export async function createActivityHandler(request, reply, fastify) {
    const accessToken = (request.headers.authorization ?? "").substring(7)
    const userInfo = await getUserAuthInfo(fastify.prisma, accessToken);

    if (userInfo === null) {
        reply.status(401);
        return;
    }

    const categoryInfo = await fastify.prisma.Category.findFirst({
        where: {
            category_name: request.body.categoryName
        },
        select: {
            category_id: true
        }
    });

    if (categoryInfo === null) {
        reply.status(400);
        return;
    }

    const activity = await fastify.prisma.User_Activity.create({
        data: {
            user_id: userInfo.user_id,
            category_name: request.body.categoryName,
            activity_deadline: request.body.activityDeadline,
            details: request.body.details ?? null,
            is_private: request.body.isPrivate ?? false
        }
    });

    return {
        activityId: activity.activity_id,
        userId: Number(userInfo.user_id),
        categoryName: request.body.categoryName,
        activityStatus: activity.activity_status,
        activityDeadline: request.body.activityDeadline,
        details: request.body.details ?? null,
        isPrivate: request.body.isPrivate ?? false
    };
}

/**
 * API route handler to get an activity
 * @param request 
 * @param reply 
 * @param fastify 
 */
export async function getActivityByIdHandler(request, reply, fastify) {
    const accessToken = (request.headers.authorization ?? "").substring(7);
    const userInfo = await getUserAuthInfo(fastify.prisma, accessToken);

    if (userInfo === null) {
        reply.status(401);
        return;
    }

    const activity = await fastify.prisma.User_Activity.findFirst({
        where: {
            activity_id: request.params.id
        },
        select: {
            user_id: true,
            category_name: true,
            activity_status: true,
            activity_deadline: true,
            activity_start_timestamp: true,
            details: true,
            is_private: true
        }
    });

    if (activity === null) {
        reply.status(404);
        return;
    }

    if (activity.user_id !== userInfo.user_id) {
        reply.status(403);
        return;
    }

    return {
        activityId: request.params.id,
        userId: userInfo.user_id,
        categoryName: activity.category_name,
        activityStatus: activity.activity_status,
        activityDeadline: activity.activity_deadline,
        activityStartTimestamp: activity.activity_start_timestamp,
        details: activity.details,
        isPrivate: activity.is_private
    };
}

/**
 * API route handler to update an activity
 * @param request 
 * @param reply 
 * @param fastify 
 */
export async function updateActivityHandler(request, reply, fastify) {
    if (Object.keys(request.body).length === 0) {
        reply.status(400);
        return;
    }

    const accessToken = (request.headers.authorization ?? "").substring(7);
    const userInfo = await getUserAuthInfo(fastify.prisma, accessToken);

    if (userInfo === null) {
        reply.status(401);
        return;
    }

    const currentActivity = await fastify.prisma.User_Activity.findFirst({
        where: {
            activity_id: request.params.id
        },
        select: {
            user_id: true,
            category_name: true,
            activity_status: true,
            activity_deadline: true,
            activity_start_timestamp: true,
            details: true,
            is_private: true
        }
    });

    if (currentActivity === null) {
        reply.status(404);
        return;
    }

    if (currentActivity.user_id !== userInfo.user_id) {
        reply.status(403);
        return;
    }

    if (currentActivity.activity_status === "active" && request.body.activityStatus === "completed") {
        await fastify.prisma.User_Activity_Posts.create({
            data: {
                post_status: "public",
                caption: currentActivity.details,
                users: {
                    connect: { user_id: userInfo.user_id }
                },
                Category: {
                    connect: { category_name: currentActivity.category_name }
                },
                User_Activity: {
                    connect: { activity_id: request.params.id }
                }
            }
        });

        currentActivity.user_id = Number(currentActivity.user_id);
        const friends = await friendsOfUserById(fastify.prisma, userInfo.user_id);
        for (const friendObj of friends) {
            const friend = (friendObj.users_Friend_Requests_initiator_user_idTousers.user_id === userInfo.user_id ? friendObj.users_Friend_Requests_target_user_idTousers : friendObj.users_Friend_Requests_initiator_user_idTousers).username;
            fastify.socketio.to(friend).emit("userPost", currentActivity); // instantly propagate the post to all the user's friend for the post feed
        }
    }

    const targetActivityStatus = request.body.activityStatus ?? currentActivity.activity_status;
    const targetActivityDeadline = request.body.activityDeadline ?? currentActivity.activity_deadline;
    const targetDetails = request.body.details ?? currentActivity.details;
    const targetIsPrivate = request.body.isPrivate ?? currentActivity.is_private;

    const updatedActivity = await fastify.prisma.User_Activity.update({
        where: {
            activity_id: request.params.id
        },
        data: {
            activity_status: targetActivityStatus,
            activity_deadline: targetActivityDeadline,
            details: targetDetails,
            is_private: targetIsPrivate
        }
    });

    return {
        activityId: request.params.id,
        userId: userInfo.user_id,
        categoryName: updatedActivity.category_name,
        activityStartTimestamp: updatedActivity.activity_start_timestamp,
        activityStatus: targetActivityStatus,
        activityDeadline: targetActivityDeadline,
        details: targetDetails,
        isPrivate: targetIsPrivate
    };
}

/**
 * API route handler to delete an activity
 * @param request 
 * @param reply 
 * @param fastify 
 */
export async function deleteActivityHandler(request, reply, fastify) {
    const accessToken = (request.headers.authorization ?? "").substring(7);
    const userInfo = await getUserAuthInfo(fastify.prisma, accessToken);

    if (userInfo === null) {
        reply.status(401);
        return;
    }

    const currentActivity = await fastify.prisma.User_Activity.findFirst({
        where: {
            activity_id: request.params.id
        },
        select: {
            user_id: true,
        }
    });

    if (currentActivity === null) {
        reply.status(404);
        return;
    }

    if (currentActivity.user_id !== userInfo.user_id) {
        reply.status(403);
        return;
    }

    await fastify.prisma.User_Activity.delete({
        where: {
            activity_id: request.params.id
        }
    });

    return;
}