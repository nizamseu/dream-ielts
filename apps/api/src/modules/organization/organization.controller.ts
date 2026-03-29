import { Request, Response, NextFunction } from "express";
import { OrganizationService } from "./organization.service";
import { ApiResponse } from "../../utils/api-response";
import { ApiError } from "../../utils/api-error";

const orgService = new OrganizationService();

export class OrganizationController {
  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const org = await orgService.create(req.body, req.user!.id);
      ApiResponse.created(res, org, "Organization created");
    } catch (error) {
      next(error);
    }
  }

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const org = await orgService.getById(req.params.id);
      if (!org) throw ApiError.notFound("Organization not found");
      ApiResponse.success(res, org);
    } catch (error) {
      next(error);
    }
  }

  async list(req: Request, res: Response, next: NextFunction) {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;
      const search = req.query.search as string;

      const { data, total } = await orgService.list({ page, limit, search });
      ApiResponse.paginated(res, data, total, page, limit);
    } catch (error) {
      next(error);
    }
  }

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const org = await orgService.update(req.params.id, req.body);
      ApiResponse.success(res, org, "Organization updated");
    } catch (error) {
      next(error);
    }
  }

  async delete(req: Request, res: Response, next: NextFunction) {
    try {
      await orgService.deactivate(req.params.id);
      ApiResponse.success(res, null, "Organization deactivated");
    } catch (error) {
      next(error);
    }
  }

  // ── Members ──

  async listMembers(req: Request, res: Response, next: NextFunction) {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;
      const role = req.query.role as string;

      const { data, total } = await orgService.listMembers(req.params.id, {
        page,
        limit,
        role,
      });
      ApiResponse.paginated(res, data, total, page, limit);
    } catch (error) {
      next(error);
    }
  }

  async addMember(req: Request, res: Response, next: NextFunction) {
    try {
      const member = await orgService.addMember(req.params.id, req.body);
      ApiResponse.created(res, member, "Member added");
    } catch (error) {
      next(error);
    }
  }

  async updateMember(req: Request, res: Response, next: NextFunction) {
    try {
      const member = await orgService.updateMember(req.params.memberId, req.body);
      ApiResponse.success(res, member, "Member updated");
    } catch (error) {
      next(error);
    }
  }

  async removeMember(req: Request, res: Response, next: NextFunction) {
    try {
      await orgService.removeMember(req.params.memberId);
      ApiResponse.success(res, null, "Member removed");
    } catch (error) {
      next(error);
    }
  }

  // ── Invitations ──

  async sendInvitation(req: Request, res: Response, next: NextFunction) {
    try {
      const invite = await orgService.sendInvitation(req.params.id, req.body);
      ApiResponse.created(res, invite, "Invitation sent");
    } catch (error) {
      next(error);
    }
  }

  async listInvitations(req: Request, res: Response, next: NextFunction) {
    try {
      const invitations = await orgService.listInvitations(req.params.id);
      ApiResponse.success(res, invitations);
    } catch (error) {
      next(error);
    }
  }

  async acceptInvitation(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await orgService.acceptInvitation(req.params.token, req.user!.id);
      ApiResponse.success(res, result, "Invitation accepted");
    } catch (error) {
      next(error);
    }
  }
}
