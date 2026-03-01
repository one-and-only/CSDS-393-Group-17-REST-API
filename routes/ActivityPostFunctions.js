import { getUserAuthInfo, areUsersFriends } from "../lib/users.js";

export async function getUserPostsHandler(request, reply, fastify) {
    const accessToken = (request.headers.authorization ?? "").substring(7)
    const userInfo = await getUserAuthInfo(fastify.prisma, accessToken);

    if (userInfo === null) {
        reply.status(401);
        return;
    }

    const targetExistsCheck = await fastify.prisma.users.findFirst({
        where: {
            user_id: request.params.id
        },
        select: {
            user_id: true
        }
    });
    if (targetExistsCheck === null) {
        reply.status(404);
        return;
    }

    if (userInfo.user_id !== request.params.id) {
        const areFriends = await areUsersFriends(fastify.prisma, userInfo.user_id, request.params.id);
        if (!areFriends) {
            // TODO implement private profile checks once we have user table columns for private profile boolean
        }
    }

    const userPosts = await fastify.prisma.User_Activity_Posts.findMany({
        where: {
            user_id: userInfo.user_id
        },
        select: {
            post_id: true,
            category_name: true,
            activity_id: true,
            post_date: true,
            post_status: true,
            caption: true
        }
    });

    return userPosts.map(post => ({
        postId: post.post_id,
        userId: userInfo.user_id,
        categoryName: post.category_name,
        activityId: post.activity_id,
        postDate: post.post_date,
        postStatus: post.post_status,
        caption: post.caption
    }));
}

export async function getFeedHandler(request, reply, fastify) {

}

export async function getPostByIdHandler(request, reply, fastify) {
    const accessToken = (request.headers.authorization ?? "").substring(7)
    const userInfo = await getUserAuthInfo(fastify.prisma, accessToken);

    if (userInfo === null) {
        reply.status(401);
        return;
    }

    const post = await fastify.prisma.User_Activity_Posts.findFirst({
        where: {
            post_id: request.params.id
        },
        select: {
            post_id: true,
            category_name: true,
            activity_id: true,
            post_date: true,
            post_status: true,
            caption: true,
            user_id: true
        }
    });

    if (post === null) {
        reply.status(404);
        return;
    }

    if (post.user_id !== userInfo.user_id) {
        const areFriends = await areUsersFriends(fastify.prisma, userInfo.user_id, post.user_id);
        if (!areFriends) {
            // TODO implement private profile checks once we have user table columns for private profile boolean
        }
    }

    return {
        postId: post.post_id,
        userId: userInfo.user_id,
        categoryName: post.category_name,
        activityId: post.activity_id,
        postDate: post.post_date,
        postStatus: post.post_status,
        caption: post.caption
    };
}

export async function updatePostHandler(request, reply, fastify) {

}

export async function deletePostHandler(request, reply, fastify) {
    const accessToken = (request.headers.authorization ?? "").substring(7)
    const userInfo = await getUserAuthInfo(fastify.prisma, accessToken);

    if (userInfo === null) {
        reply.status(401);
        return;
    }

    const postCheck = await fastify.prisma.User_Activity_Posts.findFirst({
        where: {
            post_id: request.params.id
        },
        select: {
            user_id: true
        }
    });

    if (postCheck === null) {
        reply.status(404);
        return;
    }

    if (postCheck.user_id !== postCheck.user_id) {
        reply.status(403);
        return;
    }

    await fastify.prisma.User_Activity_Posts.delete({
        where: {
            post_id: request.params.id
        }
    });
}