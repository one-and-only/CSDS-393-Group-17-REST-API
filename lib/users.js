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

export async function areUsersFriends(prisma, userId, targetPotentialFriendId) {
    const friendInfo = await prisma.User_Friends.findFirst({
        where: {
            OR: [
                {
                    user_id: userId,
                    friend_id: targetPotentialFriendId,
                },
                {
                    user_id: targetPotentialFriendId,
                    friend_id: userId,
                },
            ],
        },
    });

    if (friendInfo === null) {
        return false;
    }

    return true;
}