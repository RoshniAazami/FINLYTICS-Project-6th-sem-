// Express 5 sends any error thrown inside a controller to this function,
// so controllers don't need their own try/catch.
// It must have 4 parameters, that's how Express knows it handles errors.
function errorHandler(err, req, res, next) {
    // Broken JSON in the request body
    if (err.type === "entity.parse.failed") {
        return res.status(400).json({
            message: "Request body is not valid JSON."
        });
    }

    // Data that breaks the schema rules, or an id that isn't a real id
    if (err.name === "ValidationError" || err.name === "CastError") {
        return res.status(400).json({
            message: err.message
        });
    }

    // Something that must be unique already exists (same email, second active loan)
    if (err.code === 11000) {
        return res.status(409).json({
            message: "This already exists."
        });
    }

    console.error(err);

    res.status(500).json({
        message: "Something went wrong."
    });
}

module.exports = errorHandler;
