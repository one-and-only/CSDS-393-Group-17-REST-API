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