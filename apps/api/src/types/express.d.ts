import { Organization, Role } from "@prisma/client";

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        email: string;
        name: string;
        image: string | null;
        phone: string | null;
        globalRole: Role | null;
        status: string;
      };
      sessionToken?: string;
      organizationId?: string | null;
      role?: Role | null;
      organization?: Organization | null;
    }
  }
}

export {};
