/**
 * get partial user info of authenticated user
 * @param prisma 
 * @param {string} accessToken 
 * @returns {Promise<{user_id: number}>}
 */
export async function getUserAuthInfo(prisma, accessToken) {
    return await prisma.users.findFirst({
        where: {
            access_token: accessToken
        },
        select: {
            user_id: true
        }
    });
}

/**
 * check whether two users are friends
 * @param prisma 
 * @param {number} userId 
 * @param {number} targetPotentialFriendId 
 * @returns {Promise<boolean>}
 */
export async function areUsersFriends(prisma, userId, targetPotentialFriendId) {
    const friendInfo = await prisma.Friend_Requests.findFirst({
        where: {
            OR: [
                {
                    initiator_user_id: userId,
                    target_user_id: targetPotentialFriendId,
                    status: "accepted"
                },
                {
                    initiator_user_id: targetPotentialFriendId,
                    target_user_id: userId,
                    status: "accepted"
                },
            ],
        },
    });

    if (friendInfo === null) {
        return false;
    }

    return true;
}

/**
 * Check user's friends list
 * @param prisma 
 * @param {number} userId 
 * @returns {Promise<any[]>}
 */
export async function friendsOfUserById(prisma, userId) {
    return await prisma.Friend_Requests.findMany({
        where: {
            OR: [
                { initiator_user_id: userId, status: "accepted" },
                { target_user_id: userId, status: "accepted" }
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
}