import jwt from "jsonwebtoken";

const SECRET = process.env.SESSION_SECRET ?? "purevine-dev-secret-change-in-prod";

export interface JwtPayload {
  userId: string;
  email: string;
  role: string;
  fullName: string;
}

export function signToken(payload: JwtPayload): string {
  return jwt.sign(payload, SECRET, { expiresIn: "7d" });
}

export function verifyToken(token: string): JwtPayload {
  return jwt.verify(token, SECRET) as JwtPayload;
}
