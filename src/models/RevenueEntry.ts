import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface IRevenueEntryDocument extends Document {
  orderId: mongoose.Types.ObjectId;
  type: "SALE" | "REFUND";
  amount: number;
  date: Date;
  createdAt: Date;
  updatedAt: Date;
}

const revenueEntrySchema = new Schema<IRevenueEntryDocument>(
  {
    orderId: {
      type: Schema.Types.ObjectId,
      ref: "Order",
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: ["SALE", "REFUND"],
      required: true,
      default: "SALE",
    },
    amount: {
      type: Number,
      required: true,
    },
    date: {
      type: Date,
      required: true,
      default: Date.now,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

revenueEntrySchema.index({ createdAt: 1 });

const RevenueEntry: Model<IRevenueEntryDocument> =
  mongoose.models.RevenueEntry ||
  mongoose.model<IRevenueEntryDocument>("RevenueEntry", revenueEntrySchema);

export default RevenueEntry;
