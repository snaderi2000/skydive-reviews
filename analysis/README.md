# Sol integration

The manual **Sol integration checks** workflow runs synthetic tests on main. No issue event, pull request, timer or Pages job starts an OpenAI request. There is no live scan command. The Batch transport is exercised only with a mock server response. A successful test does not establish API access or available credit.

## Environment setup

1. Create a dedicated, restricted OpenAI project key. Keep it out of chat, local configuration files, source and workflow inputs.
2. In the repository settings, open Environments, then sentiment-analysis. Ensure the deployment rule allows main only and the required reviewer is the owner. Under Environment secrets add OPENAI_API_KEY. Do not also add it as a repository or organization secret.
3. From Actions open Sol integration checks, choose Run workflow on main and select the optional presence check. Review the workflow at that commit before approving the environment job. This job does not check out code. It only tests for a nonempty value.

Environment protection applies to jobs referencing that environment. Inspect changes to workflows before approving them. Anyone able to change trusted workflow code could attempt to misuse a secret. Never grant access for an unexpected run.

## Before enabling analysis

Use the [v1.0 scoring method](SATISFACTION.md). Confirm the pilot sample, spend limit, data redaction and retention. Require a separate decision before connecting live submission. Validate evidence and review results before publishing. Keep any raw inputs and results outside the static site and Git history.

### Second calibration

The owner can dispatch calibrate.yml on main with environment approval.
The protected SOL_PILOT_INPUT_V2 secret contains 100 shuffled, compressed
GitHub excerpts from 33 projects. Each represents a distinct author and project
pair. The sample excludes first-pilot pairs and threads. It includes targeted
edge cases and a selection across projects. It is not a random prevalence sample.
Raw text and assistant reference labels stay out of Git. The runner sees only
the excerpts, project names and author associations.

The revised prompt separates fix confirmations and promotional praise from
overall verdicts. It distinguishes product-wide speed judgments from technical
timings. No change to the five-point scale or source weights.

Standard Responses requests run once per case, with no retries, up to 4,000
payload bytes and 550 output tokens each. At the pilot rates of $2 and $10
per million input and output tokens, the runner stops before another request
after estimated cumulative spend exceeds $0.95. Only anonymous grades and
cumulative token counts are logged. No public scores change.

Run `python3 -I analysis/grade_calibration.py reference2.json pilot.log`
locally with the private reference and the complete GitHub log. Inspect every
disagreement against the original thread. The primary measure here is false
positives out of 98 exclusions. Only two cases carry reference ratings.
This exercise cannot satisfy the separate requirement for at least 20 eligible
examples in a validation sample. Do not use it to approve a full scan.
