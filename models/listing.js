// models/listing.js
const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const categoryOptions = [
  "Rooms",
  "Beachfront",
  "Cabins",
  "Amazing pools",
  "Mansions",
  "Tiny homes",
  "Islands",
  "National parks",
  "Skiing",
];

const listingSchema = new Schema({
  title: {
    type: String,
    required: true,
  },
  description: String,
  image: {
    url: String,
    filename: String,
  },
  price: Number,
  location: String,
  country: String,
  category: {
    type: String,
    enum: categoryOptions,
    required: true,
  },
  reviews:[
    {
      type: Schema.Types.ObjectId,
      ref:"Review",
    },
  ],
  owner: {
    type: Schema.Types.ObjectId,
    ref: "User",
  },
});

const Listing = mongoose.model("Listing", listingSchema);
Listing.categoryOptions = categoryOptions;
module.exports = Listing;

