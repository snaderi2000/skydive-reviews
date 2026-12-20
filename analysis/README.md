# Sol integration

The manual **Sol integration checks** workflow runs synthetic tests on main. No issue event, pull request, timer or Pages job starts an OpenAI request. There is no live scan command. The Batch transport is exercised only with a mock server response. A successful test does not establish API access or available credit.

## Environment setup

1. Create a dedicated, restricted OpenAI project key. Keep it out of chat, local configuration files, source and workflow inputs.
2. In the repository settings, open Environments, then sentiment-analysis. Ensure the deployment rule allows main only and the required reviewer is the owner. Under Environment secrets add OPENAI_API_KEY. Do not also add it as a repository or organization secret.
3. From Actions open Sol integration checks, choose Run workflow on main and select the optional presence check. Review the workflow at that commit before approving the environment job. This job does not check out code. It only tests for a nonempty value.

Environment protection applies to jobs referencing that environment. Inspect changes to workflows before approving them. Anyone able to change trusted workflow code could attempt to misuse a secret. Never grant access for an unexpected run.

## Before enabling analysis

Use the [v1.0 scoring method](SATISFACTION.md). Confirm the pilot sample, spend limit, data redaction and retention. Require a separate decision before connecting live submission. Validate evidence and review results before publishing. Keep any raw inputs and results outside the static site and Git history.
