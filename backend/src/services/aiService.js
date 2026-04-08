const OpenAI = require('openai');

const MODEL = process.env.OPENAI_MODEL || 'gpt-4o-mini';

function parseJsonSafely(text) {
  if (!text) return null;

  const cleaned = text
    .replace(/^```json/gi, '')
    .replace(/^```/gi, '')
    .replace(/```$/gi, '')
    .trim();

  try {
    return JSON.parse(cleaned);
  } catch (_e) {
    return null;
  }
}

function buildFallback(requirement, includeUnitTests) {
  const base = {
    functionalTestCases: [
      {
        id: 'F-001',
        description: 'Verify core requirement behavior',
        steps: [
          'Open the application',
          'Navigate to the target feature',
          `Execute flow for: ${requirement.slice(0, 120)}`,
        ],
        expectedResult: 'Feature should complete successfully and persist expected state.',
      },
    ],
    edgeTestCases: [
      {
        id: 'E-001',
        description: 'Boundary value handling',
        steps: ['Use minimum supported input', 'Use maximum supported input', 'Submit and validate response'],
        expectedResult: 'System handles boundary values without crash or data corruption.',
      },
    ],
    negativeTestCases: [
      {
        id: 'N-001',
        description: 'Invalid input rejection',
        steps: ['Enter malformed data', 'Submit request', 'Observe validation response'],
        expectedResult: 'Application rejects invalid input with clear validation feedback.',
      },
    ],
    possibleBugs: [
      {
        title: 'Input validation bypass',
        reasoning: 'Complex input formats often skip one validation layer between frontend and API.',
        severity: 'High',
      },
      {
        title: 'Race condition in concurrent updates',
        reasoning: 'Parallel requests may overwrite each other when update strategy is not atomic.',
        severity: 'Medium',
      },
    ],
    unitTests: includeUnitTests
      ? [
          {
            id: 'U-001',
            description: 'Validate happy path service response',
            steps: ['Mock dependencies', 'Call service with valid payload', 'Assert response structure'],
            expectedResult: 'Service returns success object with expected fields.',
          },
        ]
      : [],
  };

  return base;
}

async function generateTestCases(requirement, includeUnitTests = false) {
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    return {
      ...buildFallback(requirement, includeUnitTests),
      modelUsed: 'fallback-template',
    };
  }

  const client = new OpenAI({ apiKey });

  const prompt = `You are a senior QA architect. Generate robust test coverage for the requirement below.
Return only strict JSON with this exact shape:
{
  "functionalTestCases": [{"id":"F-001","description":"...","steps":["..."],"expectedResult":"..."}],
  "edgeTestCases": [{"id":"E-001","description":"...","steps":["..."],"expectedResult":"..."}],
  "negativeTestCases": [{"id":"N-001","description":"...","steps":["..."],"expectedResult":"..."}],
  "possibleBugs": [{"title":"...","reasoning":"...","severity":"Low|Medium|High|Critical"}],
  "unitTests": [{"id":"U-001","description":"...","steps":["..."],"expectedResult":"..."}]
}
Rules:
- Include at least 5 functional, 3 edge, and 3 negative test cases.
- Keep steps concise and actionable.
- possibleBugs must include failure points and reasoning.
- If unit tests are not requested, return an empty array for unitTests.

Unit tests requested: ${includeUnitTests ? 'Yes' : 'No'}
Requirement:\n${requirement}`;

  const completion = await client.responses.create({
    model: MODEL,
    input: prompt,
    temperature: 0.4,
  });

  const outputText = completion.output_text || '';
  const parsed = parseJsonSafely(outputText);

  if (!parsed) {
    return {
      ...buildFallback(requirement, includeUnitTests),
      modelUsed: `${MODEL} (fallback-used)`,
    };
  }

  return {
    functionalTestCases: parsed.functionalTestCases || [],
    edgeTestCases: parsed.edgeTestCases || [],
    negativeTestCases: parsed.negativeTestCases || [],
    possibleBugs: parsed.possibleBugs || [],
    unitTests: includeUnitTests ? parsed.unitTests || [] : [],
    modelUsed: MODEL,
  };
}

module.exports = {
  generateTestCases,
};
