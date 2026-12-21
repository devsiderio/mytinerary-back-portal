import { model, Schema } from "mongoose";

export type UserRole = "user" | "admin";

export interface IUser {
  name: string;
  lastName?: string;
  mail: string;
  photo?: string;
  password: string;
  country: string;
  role: UserRole;
}

const collection = "users";

const schema = new Schema<IUser>({
  name: { type: String, required: true },
  lastName: { type: String },
  mail: { type: String, required: true, unique: true },
  photo: {
    type: String,
    default:
      "https://ui-avatars.com/api/?name=U&&background=random&&rounded=true&&bold=true&&format=svg",
  },
  password: { type: String, required: true },
  country: { type: String, required: true },
  role: { type: String, enum: ["user", "admin"], default: "user" },
});

const User = model<IUser>(collection, schema);
export default User;
