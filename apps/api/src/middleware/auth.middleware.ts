import { Request, Response, NextFunction } from "express";
import { auth } from "../lib/better-auth";
import { ApiError } from "../utils/api-error";
import { prisma } from "../lib/prisma";

export function authMiddleware() {
  return async (req: Request, _res: Response, next: NextFunction) => {
    try {
      const session = await auth.api.getSession({
        headers: req.headers as any,
      });

      if (!session || !session.user) {
        throw ApiError.unauthorized("Invalid or expired session");
      }

      // Fetch user along with dynamic globalRole
      const user = await prisma.user.findUnique({
        where: { id: session.user.id },
        select: {
          id: true,
          email: true,
          name: true,
          image: true,
          phone: true,
          status: true,
          globalRole: true, // Complete role object loaded from DB
        },
      });

      if (!user) {
        throw ApiError.unauthorized("User not found");
      }

      if (user.status !== "ACTIVE") {
        throw ApiError.forbidden("Account is suspended or deactivated");
      }

      // @ts-ignore
      req.user = user;
      req.sessionToken = session.session.token;

      next();
    } catch (error) {
      if (error instanceof ApiError) {
        next(error);
      } else {
        next(ApiError.unauthorized("Authentication failed"));
      }
    }
  };
}
