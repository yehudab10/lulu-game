// 🚕 timessqloop, the other way round: against the stream, on the side of the street that is always open.
const A = require("./timessqloop.js");
module.exports = Object.assign({}, A, { name: "timessqloop2", run: t => { t.LOOP = [-1]; return A.run(t); } });
