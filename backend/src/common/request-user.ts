import { Role } from "../../generated/prisma/client";

export interface CurrentUser {
  id: string;
  email: string;
  name: string;
  role: Role;
}

export interface AuthenticatedRequest {
  headers: { authorization?: string };
  user: CurrentUser;
}
