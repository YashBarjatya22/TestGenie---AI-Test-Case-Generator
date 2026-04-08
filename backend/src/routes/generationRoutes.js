const express = require('express');

const Generation = require('../models/Generation');
const authMiddleware = require('../middleware/authMiddleware');
const { generationSchema } = require('../utils/validationSchemas');
const { generateTestCases } = require('../services/aiService');

const router = express.Router();

router.use(authMiddleware);

router.get('/', async (req, res, next) => {
  try {
    const history = await Generation.find({ user: req.user.id })
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();

    res.json(history);
  } catch (error) {
    next(error);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const item = await Generation.findOne({ _id: req.params.id, user: req.user.id }).lean();

    if (!item) {
      return res.status(404).json({ message: 'Generation not found' });
    }

    return res.json(item);
  } catch (error) {
    return next(error);
  }
});

router.post('/generate', async (req, res, next) => {
  try {
    const validated = generationSchema.parse(req.body);
    const aiResult = await generateTestCases(validated.requirement, validated.includeUnitTests);

    const created = await Generation.create({
      user: req.user.id,
      requirement: validated.requirement,
      includeUnitTests: validated.includeUnitTests,
      functionalTestCases: aiResult.functionalTestCases,
      edgeTestCases: aiResult.edgeTestCases,
      negativeTestCases: aiResult.negativeTestCases,
      possibleBugs: aiResult.possibleBugs,
      unitTests: aiResult.unitTests,
      modelUsed: aiResult.modelUsed,
    });

    return res.status(201).json(created);
  } catch (error) {
    if (error.name === 'ZodError') {
      return res.status(400).json({ message: error.issues[0]?.message || 'Invalid generation payload' });
    }

    return next(error);
  }
});

router.post('/regenerate/:id', async (req, res, next) => {
  try {
    const source = await Generation.findOne({ _id: req.params.id, user: req.user.id }).lean();

    if (!source) {
      return res.status(404).json({ message: 'Original generation not found' });
    }

    const aiResult = await generateTestCases(source.requirement, source.includeUnitTests);

    const regenerated = await Generation.create({
      user: req.user.id,
      requirement: source.requirement,
      includeUnitTests: source.includeUnitTests,
      functionalTestCases: aiResult.functionalTestCases,
      edgeTestCases: aiResult.edgeTestCases,
      negativeTestCases: aiResult.negativeTestCases,
      possibleBugs: aiResult.possibleBugs,
      unitTests: aiResult.unitTests,
      modelUsed: aiResult.modelUsed,
    });

    return res.status(201).json(regenerated);
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
