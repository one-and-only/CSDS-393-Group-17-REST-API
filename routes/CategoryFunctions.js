async function isUserAuthed(prisma, accessToken) {
    const userIdInfo = await prisma.users.findFirst({
        select: {
            user_id: true
        },
        where: {
            access_token: accessToken
        }
    });

    if (userIdInfo === null) {
        return false;
    }

    return true;
}

export async function listCategoriesHandler(request, reply, fastify) {
    if (!(await isUserAuthed(fastify.prisma, request.headers.authorization.substring(7)))) {
        reply.status(401);
        return;
    }

    const categories = await fastify.prisma.Category.findMany({
        select: {
            category_id: true,
            category_name: true,
            category_weight: true,
            category_description: true
        }
    });

    return categories.map(category => ({
        categoryId: category.category_id,
        categoryName: category.category_name,
        categoryWeight: category.category_weight,
        categoryDescription: category.category_description,
    }));
}

export async function createCategoryHandler(request, reply, fastify) {
    return;
}

export async function updateCategoryHandler(request, reply, fastify) {
    return;
}

export async function deleteCategoryHandler(request, reply, fastify) {
    return;
}