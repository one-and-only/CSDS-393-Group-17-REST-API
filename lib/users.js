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