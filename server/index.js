const express = require("express");
const cors = require("cors");

const { validateAndNormalizeEntries } = require("./validator");
const { buildHierarchies } = require("./treeBuilder");
const { buildSummary } = require("./summarizer");

const USER_ID = "pari_gupta_04052003";
const EMAIL_ID = "pg4347@srmist.edu.in";
const COLLEGE_ROLL_NUMBER = "RA2311027010173";
const PORT = process.env.PORT || 3000;

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", function (request, response) {
  response.json({
    message: "BFHL API is running"
  });
});

app.post("/bfhl", function (request, response) {
  if (!request.body || !Object.prototype.hasOwnProperty.call(request.body, "data")) {
    response.status(400).json({
      error: "missing data field"
    });
    return;
  }

  if (!Array.isArray(request.body.data)) {
    response.status(400).json({
      error: "data must be an array"
    });
    return;
  }

  const validationResult = validateAndNormalizeEntries(request.body.data);
  const hierarchies = buildHierarchies(validationResult.validEdges);

  response.json({
    user_id: USER_ID,
    email_id: EMAIL_ID,
    college_roll_number: COLLEGE_ROLL_NUMBER,
    hierarchies: hierarchies,
    invalid_entries: validationResult.invalidEntries,
    duplicate_edges: validationResult.duplicateEdges,
    summary: buildSummary(hierarchies)
  });
});

if (require.main === module) {
  app.listen(PORT, function () {
    console.log("BFHL server listening on port " + PORT);
  });
}

module.exports = app;
