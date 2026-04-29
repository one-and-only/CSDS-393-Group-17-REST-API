import { getUserAuthInfo, areUsersFriends } from "../lib/users.js";

//! Note: this function safely assumes that
// a valid post with `postId` exists in the DB
/**
 * Get like count for a post
 * @param {number} postId 
 * @param prisma 
 * @returns {Promise<number>}
 */
async function getLikesForPost(postId, prisma) {
    return await prisma.Likes.count({
        where: {
            post_id: postId
        }
    });
}

/**
 * Check if user has already liked a post
 * @param {number} postId 
 * @param {number} userId 
 * @param prisma 
 * @returns {Promise<boolean>}
 */
async function userHasAlreadyLikedPost(postId, userId, prisma) {
    return (await prisma.Likes.findFirst({
        where: {
            post_id: postId,
            user_id: userId
        },
        select: {
            like_id: true
        }
    })) !== null;
}

/**
 * API route handler to get user's posts
 * @param request 
 * @param reply 
 * @param fastify 
 */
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

    return await Promise.all(userPosts.map(async post => ({
        postId: post.post_id,
        userId: userInfo.user_id,
        categoryName: post.category_name,
        activityId: post.activity_id,
        postDate: post.post_date,
        postStatus: post.post_status,
        caption: post.caption,
        likes: await getLikesForPost(post.post_id, fastify.prisma),
        likedByCurrentUser: userHasAlreadyLikedPost(post.post_id, userInfo.user_id, fastify.prisma)
    })));
}

/**
 * API route handler to get the social feed
 * @param request 
 * @param reply 
 * @param fastify 
 */
export async function getFeedHandler(request, reply, fastify) {
    const accessToken = (request.headers.authorization ?? "").substring(7)
    const userInfo = await getUserAuthInfo(fastify.prisma, accessToken);

    if (userInfo === null) {
        reply.status(401);
        return;
    }

    const limit = Math.min(request.query.limit ?? 100, 100);
    const lastPostId = request.query.lastPostId ?? -1;

    const friendIdsInfo = await fastify.prisma.Friend_Requests.findMany({
        where: {
            OR: [
                {
                    initiator_user_id: userInfo.user_id,
                },
                {
                    target_user_id: userInfo.user_id

                }
            ]
        },
        select: {
            users_Friend_Requests_target_user_idTousers: {
                select: {
                    user_id: true
                }
            },
            users_Friend_Requests_initiator_user_idTousers: {
                select: {
                    user_id: true
                }
            }
        }
    });

    const friendIds = friendIdsInfo.map(friendIdInfo => friendIdInfo.users_Friend_Requests_target_user_idTousers.user_id === userInfo.user_id ? friendIdInfo.users_Friend_Requests_initiator_user_idTousers.user_id : friendIdInfo.users_Friend_Requests_target_user_idTousers.user_id);

    const posts = await fastify.prisma.User_Activity_Posts.findMany({
        where: {
            user_id: {
                in: [...friendIds, userInfo.user_id]
            }
        },
        select: {
            post_id: true,
            post_date: true,
            post_status: true,
            users: {
                select: {
                    user_id: true
                }
            },
            Category: {
                select: {
                    category_name: true
                }
            },
            User_Activity: {
                select: {
                    activity_id: true
                }
            }
        },
        orderBy: {
            post_id: "asc"
        },
        take: limit,
        cursor: lastPostId !== -1 ? { post_id: lastPostId } : undefined,
        skip: lastPostId !== -1 ? 1 : undefined
    });

    return await Promise.all(posts.sort((a, b) => b.post_id - a.post_id).map(async post => ({
        postId: post.post_id,
        postDate: post.post_date,
        postStatus: post.post_status,
        userId: post.users.user_id,
        categoryName: post.Category.category_name,
        activityId: post.User_Activity.activity_id,
        likes: await getLikesForPost(post.post_id, fastify.prisma),
        likedByCurrentUser: await userHasAlreadyLikedPost(post.post_id, userInfo.user_id, fastify.prisma)
    })));
}

/**
 * API route handler to get post py post ID
 * @param request 
 * @param reply 
 * @param fastify 
 */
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
        caption: post.caption,
        likes: await getLikesForPost(post.post_id, fastify.prisma),
        likedByCurrentUser: await userHasAlreadyLikedPost(post.post_id, userInfo.user_id, fastify.prisma)
    };
}

/**
 * API route handler to update a post
 * @param request 
 * @param reply 
 * @param fastify
 */
export async function updatePostHandler(request, reply, fastify) {
    if (Object.keys(request.body).length === 0) {
        reply.status(400);
        return;
    }

    const accessToken = (request.headers.authorization ?? "").substring(7)
    const userInfo = await getUserAuthInfo(fastify.prisma, accessToken);

    if (userInfo === null) {
        reply.status(401);
        return;
    }

    const currentPost = await fastify.prisma.User_Activity_Posts.findFirst({
        where: {
            post_id: request.params.id
        },
        select: {
            user_id: true,
            caption: true,
            post_status: true
        }
    });

    if (currentPost === null) {
        reply.status(404);
        return;
    }

    if (currentPost.user_id !== currentPost.user_id) {
        reply.status(403);
        return;
    }

    const targetCaption = request.body.caption ?? currentPost.caption;
    const targetPostStatus = request.body.postStatus ?? currentPost.post_status;
    const updatedPost = await fastify.prisma.User_Activity_Posts.update({
        where: {
            post_id: request.params.id
        },
        data: {
            caption: targetCaption,
            post_status: targetPostStatus
        }
    });

    return {
        postId: updatedPost.post_id,
        userId: userInfo.user_id,
        categoryName: updatedPost.category_name,
        activityId: updatedPost.activity_id,
        postDate: updatedPost.post_date,
        postStatus: updatedPost.post_status,
        caption: updatedPost.caption
    };
}

/**
 * API route handler to delete a post
 * @param request 
 * @param reply 
 * @param fastify 
 */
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

/**
 * API route handler to like a post
 * @param request 
 * @param reply 
 * @param fastify 
 */
export async function likePostHandler(request, reply, fastify) {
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

    // like only if user hasn't liked the post yet
    if (!(await userHasAlreadyLikedPost(request.params.id, userInfo.user_id, fastify.prisma))) {
        await fastify.prisma.Likes.create({
            data: {
                post_id: request.params.id,
                user_id: userInfo.user_id
            }
        });
    }
}

/**
 * API route handler to unlike a post
 * @param request 
 * @param reply 
 * @param fastify 
 */
export async function unlikePostHandler(request, reply, fastify) {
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

    try {
        await fastify.prisma.Likes.delete({
            where: {
                post_id_user_id: {
                    user_id: userInfo.user_id,
                    post_id: request.params.id
                }
            }
        });
    } catch{} // will except if no record found to delete, but this is normal if the user hasn't liked the post
}
