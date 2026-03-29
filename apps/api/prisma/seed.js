import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();
const ALL_PERMS = [
    "platform:manage",
    "plans:manage",
    "org:view",
    "org:manage",
    "org:billing",
    "members:view",
    "members:manage",
    "roles:manage",
    "exams:view",
    "exams:create",
    "exams:edit",
    "exams:delete",
    "exams:publish",
    "exams:take",
    "questions:view",
    "questions:manage",
    "evaluations:view",
    "evaluations:score",
    "reports:view",
];
async function seed() {
    console.log("🌱 Seeding database...");
    // ── Create System Roles ──
    const superAdminRole = await prisma.role.upsert({
        where: { name_organizationId: { name: "Super Admin", organizationId: null } },
        update: {},
        create: {
            name: "Super Admin",
            description: "Unrestricted platform-wide access",
            isSystem: true,
            permissions: ALL_PERMS,
        },
    });
    const orgAdminRole = await prisma.role.upsert({
        where: { name_organizationId: { name: "Organization Admin", organizationId: null } },
        update: {},
        create: {
            name: "Organization Admin",
            description: "Full management access for an organization",
            isSystem: true,
            permissions: ALL_PERMS.filter((p) => !p.startsWith("platform:") && !p.startsWith("plans:")),
        },
    });
    const orgTeacherRole = await prisma.role.upsert({
        where: { name_organizationId: { name: "Teacher", organizationId: null } },
        update: {},
        create: {
            name: "Teacher",
            description: "Can manage and evaluate exams",
            isSystem: true,
            permissions: [
                "exams:view",
                "exams:create",
                "exams:edit",
                "exams:publish",
                "questions:view",
                "questions:manage",
                "evaluations:view",
                "evaluations:score",
                "reports:view",
            ],
        },
    });
    const studentRole = await prisma.role.upsert({
        where: { name_organizationId: { name: "Student", organizationId: null } },
        update: {},
        create: {
            name: "Student",
            description: "Can take exams and view own reports",
            isSystem: true,
            permissions: ["exams:view", "exams:take"],
        },
    });
    console.log("✅ System roles created");
    // ── Create Super Admin User ──
    const superAdmin = await prisma.user.upsert({
        where: { email: "admin@dreamielts.com" },
        update: {},
        create: {
            email: "admin@dreamielts.com",
            name: "Super Admin",
            emailVerified: true,
            globalRoleId: superAdminRole.id,
            status: "ACTIVE",
        },
    });
    console.log("✅ Super Admin created:", superAdmin.email);
    // ── Create Plans ──
    const plans = [
        {
            name: "Free Trial",
            slug: "free-trial",
            type: "B2C",
            tier: "FREE",
            maxStudents: 0,
            maxTeachers: 0,
            maxMockTests: 3,
            aiCredits: 0,
            priceMonthly: 0,
            priceYearly: 0,
            currency: "BDT",
            features: JSON.stringify(["3 mock tests", "Basic reports"]),
        },
        {
            name: "Pro Coaching Plan",
            slug: "pro-coaching",
            type: "B2B",
            tier: "PRO",
            maxStudents: 1000,
            maxTeachers: 10,
            maxMockTests: 500,
            aiCredits: 2000,
            priceMonthly: 15000,
            priceYearly: 150000,
            currency: "BDT",
            features: JSON.stringify([
                "Up to 1000 students",
                "10 teachers",
                "500 mock tests/month",
                "2000 AI credits/month",
            ]),
        },
    ];
    for (const plan of plans) {
        await prisma.plan.upsert({
            where: { slug: plan.slug },
            update: plan,
            create: plan,
        });
    }
    console.log(`✅ ${plans.length} plans seeded`);
    // ── Create Demo Organization ──
    const demoOrg = await prisma.organization.upsert({
        where: { slug: "demo-coaching" },
        update: {},
        create: {
            name: "Demo Coaching Center",
            slug: "demo-coaching",
            email: "demo@dreamielts.com",
            phone: "+880 1700 000000",
            address: "Dhaka, Bangladesh",
        },
    });
    console.log("✅ Demo organization created:", demoOrg.name);
    // ── Add Super Admin to Demo Org ──
    await prisma.membership.upsert({
        where: {
            userId_organizationId: {
                userId: superAdmin.id,
                organizationId: demoOrg.id,
            },
        },
        update: {},
        create: {
            userId: superAdmin.id,
            organizationId: demoOrg.id,
            roleId: orgAdminRole.id,
        },
    });
    // ── Create Demo Subscription ──
    const proPlan = await prisma.plan.findUnique({ where: { slug: "pro-coaching" } });
    if (proPlan) {
        const now = new Date();
        const endDate = new Date(now);
        endDate.setMonth(endDate.getMonth() + 1);
        await prisma.subscription.upsert({
            where: { organizationId: demoOrg.id },
            update: {},
            create: {
                ownerType: "ORGANIZATION",
                organizationId: demoOrg.id,
                planId: proPlan.id,
                maxStudents: proPlan.maxStudents,
                maxTeachers: proPlan.maxTeachers,
                maxMockTests: proPlan.maxMockTests,
                aiCredits: proPlan.aiCredits,
                billingInterval: "MONTHLY",
                currentPeriodStart: now,
                currentPeriodEnd: endDate,
                status: "ACTIVE",
            },
        });
        console.log("✅ Demo subscription created (Pro Coaching Plan)");
    }
    console.log("\n🎉 Database seeded successfully!");
}
seed()
    .catch((error) => {
    console.error("❌ Seed failed:", error);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
//# sourceMappingURL=seed.js.map