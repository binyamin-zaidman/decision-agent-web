import { NextFunction, Request, Response } from "express";
import userRepository from "../repositories/userRepository";

export function requireRole(role: string) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const user = await userRepository.findById(req.session.userId!);
      if (!user || user.role !== role) {
        return res.status(403).send("Forbidden");
      } else {
        next();
      }
    } catch (err) {
      return res.status(500).send("Internal Server Error");
    }
  };
}
