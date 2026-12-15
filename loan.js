const mongoose = require("mongoose");

const loanSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        // Money borrowed
        amount: {
            type: Number,
            required: true,
            min: 1
        },

        // Interest in percent, for example 10 means 10%
        interestRate: {
            type: Number,
            required: true
        },

        // amount + interest
        totalToRepay: {
            type: Number,
            required: true
        },

        amountRepaid: {
            type: Number,
            default: 0
        },

        status: {
            type: String,
            enum: ["ACTIVE", "PAID"],
            default: "ACTIVE"
        }
    },
    {
        timestamps: true
    }
);

// The database itself makes sure a user has at most one ACTIVE loan
loanSchema.index(
    { userId: 1 },
    { unique: true, partialFilterExpression: { status: "ACTIVE" } }
);

module.exports = mongoose.model("Loan", loanSchema);
