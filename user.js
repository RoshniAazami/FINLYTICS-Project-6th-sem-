const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },

        password: {
            type: String,
            required: true
        },

        role: {
            type: String,
            enum: ["USER", "ADMIN"],
            default: "USER"
        }
    },
    {
        timestamps: true
    }
);

// Runs automatically before every save.
// If the password was set or changed, replace it with a hashed (scrambled) version.
userSchema.pre("save", async function () {
    if (!this.isModified("password")) {
        return;
    }

    this.password = await bcrypt.hash(this.password, 10);
});

// Usage: await user.comparePassword("typed password") -> true or false
userSchema.methods.comparePassword = async function (typedPassword) {
    return bcrypt.compare(typedPassword, this.password);
};

module.exports = mongoose.model("User", userSchema);
