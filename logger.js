const util = require("node:util");

const METHOD_COLORS = {
    GET: "green",
    POST: "yellow",
    PUT: "blue",
    PATCH: "cyan",
    DELETE: "red"
};

// Prints one colored line for every endpoint hit, for example:
// 2026-10-30T14:47:01.764Z POST /api/login 200 3 ms
function logger(req, res, next) {
    const startTime = Date.now();

    // "finish" runs after the response has been sent back
    res.on("finish", function () {
        const timeTaken = Date.now() - startTime;

        let statusColor = "green";

        if (res.statusCode >= 400) {
            statusColor = "yellow";
        }

        if (res.statusCode >= 500) {
            statusColor = "red";
        }

        let methodColor = METHOD_COLORS[req.method];

        if (!methodColor) {
            methodColor = "white";
        }

        console.log(
            util.styleText("gray", new Date().toISOString()),
            util.styleText(["bold", methodColor], req.method),
            util.styleText("bold", req.originalUrl),
            util.styleText(["bold", statusColor], String(res.statusCode)),
            util.styleText("gray", timeTaken + " ms")
        );
    });

    next();
}

module.exports = logger;
