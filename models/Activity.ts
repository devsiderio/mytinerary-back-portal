import { model, Schema, Types } from "mongoose";

export interface IActivity {
  name: string;
  photo: string;
  itinerary_id: Types.ObjectId;
}

const collection = "activities";
const schema = new Schema<IActivity>({
  name: { type: String, required: true },
  photo: { type: String, required: true },
  itinerary_id: { type: Types.ObjectId, required: true, ref: "itineraries" },
});

const Activity = model<IActivity>(collection, schema);
export default Activity;
