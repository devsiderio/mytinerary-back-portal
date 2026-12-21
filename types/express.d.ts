import type { Types } from "mongoose";

declare global {
  namespace Express {
    interface User {
      _id: Types.ObjectId;
      name: string;
      lastName?: string;
      mail: string;
      photo?: string;
      country?: string;
      role: "user" | "admin";
    }

    interface Request {
      token?: string;
    }
  }
}

export {};
