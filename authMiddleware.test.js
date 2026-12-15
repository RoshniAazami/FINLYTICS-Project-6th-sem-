const test = require("node:test");
const assert = require("node:assert");
const jwt = require("jsonwebtoken");

const protect = require("../middleware/authMiddleware");

process.env.JWT_SECRET = "test-secret";

// Calls protect() with a fake request and remembers what happened
function runProtect(authorizationHeader, cookie) {
    const result = { status: null, nextCalled: false, user: null };

    const req = { headers: { authorization: authorizationHeader, cookie: cookie } };

    const res = {
        status: function (code) {
            result.status = code;
            return res;
        },
        json: function () {
            return res;
        }
    };

    protect(req, res, function () {
        result.nextCalled = true;
    });

    result.user = req.user;

    return result;
}

test("protect blocks missing or bad tokens", function () {
    assert.equal(runProtect(undefined).status, 401);
    assert.equal(runProtect("Bearer not-a-jwt").status, 401);

    const tokenWithWrongSecret = jwt.sign({ id: "x" }, "wrong-secret");
    assert.equal(runProtect("Bearer " + tokenWithWrongSecret).status, 401);
});

test("protect lets a valid token through", function () {
    const token = jwt.sign({ id: "abc", role: "USER" }, "test-secret");
    const result = runProtect("Bearer " + token);

    assert.equal(result.nextCalled, true);
    assert.deepEqual(result.user, { id: "abc", role: "USER" });
});

test("protect reads the token from the access_token cookie", function () {
    const token = jwt.sign({ id: "abc", role: "USER" }, "test-secret");

    assert.equal(runProtect(undefined, "theme=dark; access_token=" + token).nextCalled, true);
    assert.equal(runProtect(undefined, "access_token=bad").status, 401);
});
