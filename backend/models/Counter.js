const mongoose = require('mongoose');

// A tiny atomic counter collection. findOneAndUpdate with $inc is atomic in MongoDB,
// so concurrent order placements can never receive the same sequence number - unlike
// the previous random-suffix approach, which had a real (if small) collision risk.
const counterSchema = new mongoose.Schema({
  _id: { type: String, required: true }, // e.g. "order-2026"
  seq: { type: Number, default: 0 },
});

const Counter = mongoose.model('Counter', counterSchema);

// Produces order numbers like HED-2026-000001, sequential per calendar year.
const generateOrderNumber = async (session) => {
  const year = new Date().getFullYear();
  const key = `order-${year}`;
  const counter = await Counter.findOneAndUpdate(
    { _id: key },
    { $inc: { seq: 1 } },
    { new: true, upsert: true, session }
  );
  return `HED-${year}-${String(counter.seq).padStart(6, '0')}`;
};

module.exports = { Counter, generateOrderNumber };
