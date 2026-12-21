import { model, Schema, Types } from "mongoose";

export interface IItinerary {
  name: string;
  city_id: Types.ObjectId;
  price: number;
  duration: number;
  tags: string[];
  photo: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const collection = "itineraries";
const schema = new Schema<IItinerary>(
  {
    name: { type: String, required: true },
    city_id: { type: Types.ObjectId, required: true, ref: "cities" },
    price: { type: Number, required: true },
    duration: { type: Number, required: true },
    tags: { type: [String], required: true },
    photo: { type: String, required: true },
  },
  {
    timestamps: true,
  }
);

const Itinerary = model<IItinerary>(collection, schema);
export default Itinerary;
