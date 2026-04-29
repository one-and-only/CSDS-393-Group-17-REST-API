/**
 * Check whether the user is authenticated
 * @param prisma 
 * @param {string} accessToken 
 * @returns {Promise<boolean>}
 */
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

/**
 * Check whether user is authorized to access endpoints for admin-level category work
 * @param prisma 
 * @param {string} accessToken 
 * @returns {Promise<boolean>}
 */
async function userCanAccessPrivateCategoryEndpoints(prisma, accessToken) {
    const userInfo = await prisma.users.findFirst({
        select: {
            role_id: true
        },
        where: {
            access_token: accessToken
        }
    });

    if (userInfo === null || userInfo.role_id < 128) {
        return false;
    }

    return true;
}

/**
 * API route handler to get list of categories
 * @param request 
 * @param reply 
 * @param fastify 
 */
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

/**
 * API route handler to create a category
 * @param request 
 * @param reply 
 * @param fastify 
 */
export async function createCategoryHandler(request, reply, fastify) {
    if (typeof request.headers.authorization === "undefined") {
        reply.status(401);
        return;
    }

    const accessToken = request.headers.authorization.substring(7);
    if (!(await isUserAuthed(fastify.prisma, accessToken))) {
        reply.status(401);
        return;
    }

    if (!(await userCanAccessPrivateCategoryEndpoints(fastify.prisma, accessToken))) {
        reply.status(403);
        return;
    }

    const category = await fastify.prisma.Category.create({
        data: {
            category_name: request.body.categoryName,
            category_weight: request.body.categoryWeight,
            category_description: request.body.categoryDescription,
        }
    });

    reply.status(201);
    return {
        categoryId: category.category_id,
        categoryName: category.category_name,
        categoryWeight: category.category_weight,
        categoryDescription: category.category_description
    };
}

/**
 * API route handler to update a category
 * @param request 
 * @param reply 
 * @param fastify 
 */
export async function updateCategoryHandler(request, reply, fastify) {
    if (Object.keys(request.body).length === 0) {
        reply.status(400);
        return;
    }

    if (typeof request.headers.authorization === "undefined") {
        reply.status(401);
        return;
    }

    const accessToken = request.headers.authorization.substring(7);
    if (!(await isUserAuthed(fastify.prisma, accessToken))) {
        reply.status(401);
        return;
    }

    if (!(await userCanAccessPrivateCategoryEndpoints(fastify.prisma, accessToken))) {
        reply.status(403);
        return;
    }

    const categoryData = await fastify.prisma.Category.findFirst({
        select: {
            category_name: true,
            category_weight: true,
            category_description: true,
        },
        where: {
            category_id: request.params.id
        }
    });
    if (categoryData === null) {
        reply.status(404);
        return;
    }

    const targetCategoryName = request.body.categoryName ?? categoryData.category_name;
    const targetCategoryWeight = request.body.categoryWeight ?? categoryData.category_weight;
    const targetCategoryDescription = request.body.categoryDescription ?? categoryData.category_description;

    await fastify.prisma.Category.update({
        data: {
            category_name: targetCategoryName,
            category_weight: targetCategoryWeight,
            category_description: targetCategoryDescription,
        },
        where: {
            category_id: request.params.id
        }
    });

    return {
        categoryName: targetCategoryName,
        categoryWeight: targetCategoryWeight,
        categoryDescription: targetCategoryDescription,
        categoryId: request.params.id,
    };
}

/**
 * API route handler to delete a category
 * @param request 
 * @param reply 
 * @param fastify 
 */
export async function deleteCategoryHandler(request, reply, fastify) {
    if (typeof request.headers.authorization === "undefined") {
        reply.status(401);
        return;
    }

    const accessToken = request.headers.authorization.substring(7);
    if (!(await isUserAuthed(fastify.prisma, accessToken))) {
        reply.status(401);
        return;
    }

    if (!(await userCanAccessPrivateCategoryEndpoints(fastify.prisma, accessToken))) {
        reply.status(403);
        return;
    }

    const categoryIdInfo = await fastify.prisma.Category.findFirst({
        select: {
            category_name: true
        },
        where: {
            category_id: request.params.id
        }
    });
    if (categoryIdInfo === null) {
        reply.status(404);
        return;
    }

    await fastify.prisma.Category.delete({
        where: {
            category_id: request.params.id
        }
    });
}