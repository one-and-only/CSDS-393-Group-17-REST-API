/**
 * API route handler to get list of schools
 * @param request 
 * @param reply 
 * @param fastify 
 */
export async function listSchoolsHandler(request, reply, fastify) {
    const schools = await fastify.prisma.school.findMany({
        select: {
            school_id: true,
            school_name: true,
            school_name_shorthand: true,
            _count: {
                select: {
                    users: true
                },
            },
        }
    });

    return schools.map(school => ({
        schoolId: school.school_id,
        schoolName: school.school_name,
        schoolNameShorthand: school.school_name_shorthand,
        userCount: school._count.users
    }));
}

/**
 * API route handler to get information about a school
 * @param request 
 * @param reply 
 * @param fastify 
 */
export async function getSchoolByIdHandler(request, reply, fastify) {
    const school = await fastify.prisma.school.findFirst({
        select: {
            school_id: true,
            school_name: true,
            school_name_shorthand: true,
            _count: {
                select: {
                    users: true
                },
            },
        },
        where: {
            school_id: request.params.id
        }
    });

    if (school === null) {
        reply.status(404);
        return;
    }

    return {
        schoolId: school.school_id,
        schoolName: school.school_name,
        schoolNameShorthand: school.school_name_shorthand,
        userCount: school._count.users
    };
}

// authored with help from Claude
/**
 * API route handler to get school leaderboard
 * @param request 
 * @param reply 
 * @param fastify 
 * @returns 
 */
export async function getTopSchoolsHandler(request, reply, fastify) {
    if (typeof request.headers.authorization !== "string") {
        reply.status(401);
        return;
    }
    const accessToken = request.headers.authorization.substring(7);
    const user = await fastify.prisma.users.findFirst({
        select: { user_id: true },
        where: { access_token: accessToken }
    });
    if (user === null) {
        reply.status(401);
        return;
    }

    const limit = request.query.limit ?? 10;

    const schools = await fastify.prisma.school.findMany({
        select: {
            school_name: true,
            school_name_shorthand: true,
            users: {
                select: {
                    User_Activity_Posts: {
                        select: {
                            Category: {
                                select: { category_weight: true }
                            }
                        }
                    }
                }
            }
        },
        take: limit
    });

    const ranked = schools.map(school => {
        const points = school.users.flatMap(u => u.User_Activity_Posts)
            .reduce((sum, post) => sum + post.Category.category_weight, 0);
        return {
            schoolName: school.school_name,
            schoolNameShorthand: school.school_name_shorthand,
            points
        };
    }).sort((a, b) => b.points - a.points);

    return ranked;
}