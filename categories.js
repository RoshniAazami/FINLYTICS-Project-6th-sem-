const mongoose = require("mongoose");

const categorySchema = new mongoose.Schema(
    {
        userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        name: { type: String, required: true, trim: true, lowercase: true },
        type: { type: String, required: true, enum: ["income", "expense"] }
    },
    { timestamps: true }
);

// The same user cannot add the same category twice
categorySchema.index({ userId: 1, name: 1, type: 1 }, { unique: true });

module.exports = mongoose.model("Category", categorySchema);