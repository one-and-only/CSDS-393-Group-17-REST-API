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