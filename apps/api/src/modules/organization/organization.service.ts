import { prisma } from "../../lib/prisma";
import { ApiError } from "../../utils/api-error";
import {
  CreateOrganizationInput,
  UpdateOrganizationInput,
  AddMemberInput,
  UpdateMemberInput,
  InviteMemberInput,
} from "@dream-ielts/shared";

export class OrganizationService {
  // ══════════════════════════════════════════════
  // ORGANIZATION CRUD
  // ══════════════════════════════════════════════

  async create(data: CreateOrganizationInput, creatorUserId: string) {
    // Check slug uniqueness
    const existingSlug = await prisma.organization.findUnique({
      where: { slug: data.slug },
    });
    if (existingSlug) {
      throw ApiError.conflict("Organization slug already taken");
    }

    // Create org and add creator as admin
    const org = await prisma.$transaction(async (tx) => {
      const newOrg = await tx.organization.create({
        data: {
          name: data.name,
          slug: data.slug,
          email: data.email,
          phone: data.phone,
          address: data.address,
          logo: data.logo,
          domain: data.domain,
        },
      });

      // Creator becomes org admin
      const orgAdminRole = await tx.role.findFirst({
        where: { name: "Organization Admin", organizationId: null }
      });
      if (!orgAdminRole) throw ApiError.internal("System configuration error: Organization Admin role missing");

      await tx.membership.create({
        data: {
          userId: creatorUserId,
          organizationId: newOrg.id,
          roleId: orgAdminRole.id,
        },
      });

      return newOrg;
    });

    return org;
  }

  async getById(id: string) {
    return prisma.organization.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            memberships: true,
            invitations: { where: { status: "PENDING" } },
          },
        },
        subscription: {
          include: { plan: true },
        },
      },
    });
  }

  async list(params: { page: number; limit: number; search?: string }) {
    const { page, limit, search } = params;
    const skip = (page - 1) * limit;

    const where = search
      ? {
          OR: [
            { name: { contains: search, mode: "insensitive" as const } },
            { slug: { contains: search, mode: "insensitive" as const } },
            { email: { contains: search, mode: "insensitive" as const } },
          ],
        }
      : {};

    const [data, total] = await Promise.all([
      prisma.organization.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: {
          _count: { select: { memberships: true } },
          subscription: { select: { status: true, plan: { select: { name: true, tier: true } } } },
        },
      }),
      prisma.organization.count({ where }),
    ]);

    return { data, total };
  }

  async update(id: string, data: UpdateOrganizationInput) {
    return prisma.organization.update({
      where: { id },
      data,
    });
  }

  async deactivate(id: string) {
    return prisma.organization.update({
      where: { id },
      data: { status: "DEACTIVATED" },
    });
  }

  // ══════════════════════════════════════════════
  // MEMBER MANAGEMENT
  // ══════════════════════════════════════════════

  async listMembers(orgId: string, params: { page: number; limit: number; role?: string }) {
    const { page, limit, role } = params;
    const skip = (page - 1) * limit;

    const where: any = {
      organizationId: orgId,
      status: "ACTIVE",
    };
    if (role) where.roleId = role;

    const [data, total] = await Promise.all([
      prisma.membership.findMany({
        where,
        skip,
        take: limit,
        orderBy: { joinedAt: "desc" },
        include: {
          user: {
            select: {
              id: true,
              email: true,
              name: true,
              image: true,
              status: true,
              lastLoginAt: true,
            },
          },
        },
      }),
      prisma.membership.count({ where }),
    ]);

    return { data, total };
  }

  async addMember(orgId: string, data: AddMemberInput) {
    // Find user by email
    const user = await prisma.user.findUnique({
      where: { email: data.email },
    });

    if (!user) {
      throw ApiError.notFound("User not found with this email. Send an invitation instead.");
    }

    // Check if already a member
    const existing = await prisma.membership.findUnique({
      where: {
        userId_organizationId: {
          userId: user.id,
          organizationId: orgId,
        },
      },
    });

    if (existing) {
      throw ApiError.conflict("User is already a member of this organization");
    }

    return prisma.membership.create({
      data: {
        userId: user.id,
        organizationId: orgId,
        roleId: data.roleId,
      },
      include: {
        user: {
          select: { id: true, email: true, name: true, image: true },
        },
      },
    });
  }

  async updateMember(membershipId: string, data: UpdateMemberInput) {
    return prisma.membership.update({
      where: { id: membershipId },
      data: {
        ...(data.roleId && { roleId: data.roleId }),
        ...(data.status && { status: data.status as any }),
      },
    });
  }

  async removeMember(membershipId: string) {
    return prisma.membership.update({
      where: { id: membershipId },
      data: { status: "REMOVED" },
    });
  }

  // ══════════════════════════════════════════════
  // INVITATIONS
  // ══════════════════════════════════════════════

  async sendInvitation(orgId: string, data: InviteMemberInput) {
    // Check if invite already exists
    const existing = await prisma.invitation.findFirst({
      where: {
        email: data.email,
        organizationId: orgId,
        status: "PENDING",
      },
    });

    if (existing) {
      throw ApiError.conflict("Invitation already sent to this email");
    }

    return prisma.invitation.create({
      data: {
        email: data.email,
        organizationId: orgId,
        roleId: data.roleId,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
      },
    });
  }

  async listInvitations(orgId: string) {
    return prisma.invitation.findMany({
      where: { organizationId: orgId },
      orderBy: { createdAt: "desc" },
    });
  }

  async acceptInvitation(token: string, userId: string) {
    const invitation = await prisma.invitation.findUnique({
      where: { token },
    });

    if (!invitation) {
      throw ApiError.notFound("Invitation not found");
    }

    if (invitation.status !== "PENDING") {
      throw ApiError.badRequest("Invitation is no longer valid");
    }

    if (invitation.expiresAt < new Date()) {
      await prisma.invitation.update({
        where: { id: invitation.id },
        data: { status: "EXPIRED" },
      });
      throw ApiError.badRequest("Invitation has expired");
    }

    // Create membership and update invitation
    const result = await prisma.$transaction(async (tx) => {
      const membership = await tx.membership.create({
        data: {
          userId,
          organizationId: invitation.organizationId,
          roleId: invitation.roleId,
        },
      });

      await tx.invitation.update({
        where: { id: invitation.id },
        data: { status: "ACCEPTED" },
      });

      return membership;
    });

    return result;
  }
}
