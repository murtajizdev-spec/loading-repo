import { type Request, type Response, type NextFunction } from "express";
import jwt from "jsonwebtoken";

export function portfolioAuth(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers["authorization"];
  if (!authHeader?.startsWith("Bearer ")) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const token = authHeader.slice(7);
  const secret = process.env["JWT_SECRET"] ?? "portfolio-dev-secret-change-in-prod";
  try {
    jwt.verify(token, secret);
    next();
  } catch {
    res.status(401).json({ error: "Invalid or expired token" });
  }
}
