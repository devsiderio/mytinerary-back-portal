import { model, Schema, Types } from "mongoose";

export interface ICity {
  country: string;
  foundation: Date;
  population?: number;
  photo: string;
  city: string;
  description?: string;
  smalldescription?: string;
  featuredLocation?: string;
  admin_id: Types.ObjectId;
  createdAt?: Date;
  updatedAt?: Date;
}

const collection = "cities";
const schema = new Schema<ICity>(
  {
    country: { type: String, required: true },
    foundation: { type: Date, required: true },
    population: { type: Number },
    photo: { type: String, required: true },
    city: { type: String, required: true },
    description: { type: String, default: "edit later" },
    smalldescription: { type: String, default: "edit later" },
    featuredLocation: { type: String, default: "edit later" },
    admin_id: { type: Types.ObjectId, required: true, ref: "users" },
  },
  {
    timestamps: true,
  }
);

const City = model<ICity>(collection, schema);
export default City;
