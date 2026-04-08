const mongoose = require('mongoose');

const testCaseSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    description: { type: String, required: true },
    steps: [{ type: String, required: true }],
    expectedResult: { type: String, required: true },
  },
  { _id: false }
);

const predictionSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    reasoning: { type: String, required: true },
    severity: { type: String, required: true },
  },
  { _id: false }
);

const generationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    requirement: {
      type: String,
      required: true,
      trim: true,
    },
    includeUnitTests: {
      type: Boolean,
      default: false,
    },
    functionalTestCases: [testCaseSchema],
    edgeTestCases: [testCaseSchema],
    negativeTestCases: [testCaseSchema],
    possibleBugs: [predictionSchema],
    unitTests: [testCaseSchema],
    modelUsed: {
      type: String,
      default: 'gpt-4o-mini',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Generation', generationSchema);
