# Skydive Reviews

How satisfied are people with open-source Skydive alternatives? Compare direct ratings and opinions expressed in the projects’ own GitHub discussions.

**[Explore the site](https://snaderi2000.github.io/skydive-reviews/)** · **[Write a review](https://github.com/snaderi2000/skydive-reviews/issues/new?template=review.yml)** · [Browse public reviews](https://github.com/snaderi2000/skydive-reviews/issues?q=is%3Aissue%20label%3Areview) · [Read community reports](docs/notes.json)

## Project coverage

The Top 200 and Mac projects tabs sort by GitHub stars, independently of satisfaction. [Star counts and Mac labels](docs/catalog.json) are a December 20, 2026 snapshot. The directory combines public GitHub search results for Skydive, OpenSkydive, OpenAI Skydive and related topics with existing project lists. We screened for desktop agents, clients and related alternatives, excluding GitHub-marked forks, archived repositories and unrelated results. The top 200 are drawn from the screened candidates, with ties broken alphabetically by owner/repository. Search terms and indexing can miss projects.

Mac labels indicate that a repository description or README documents Mac use. This includes early previews and experimental ports. We did not install the apps. Missing labels mean unconfirmed. Use the macOS reviewer filter to restrict sentiment to people reporting Mac use.

## Methodology

**[Product satisfaction v1.0](analysis/SATISFACTION.md)** uses a 0–100 scale. Each direct rating or eligible GitHub assessment maps to 0, 25, 50, 75 or 100. Within each source the weight halves every 30 days over a 90-day window. With at least five independent users in each source, satisfaction is 80% direct and 20% GitHub. With five or more direct reviews and fewer than five GitHub assessments, we display a direct-only result. Below five direct reviews we withhold the headline. Results based on 5–19 direct reviews are provisional.

The satisfaction score and the unweighted sentiment bars answer different questions. A feature opinion can appear in the chart without qualifying as a product rating. Existing GitHub labels are context until evaluated under v1.0.

**Positive share** is the number of positive opinions divided by all scored opinions for the selected projects and filters. We count one opinion per GitHub account per project. A direct review takes precedence over an imported opinion from the same account. Select a bar for the original sources and use the source filter to compare groups separately.

| Sentiment | Direct satisfaction rating | Project issues and comments |
| --- | --- | --- |
| Positive | 4 or 5 out of 5 | Expresses satisfaction or praise for the product in use |
| Mixed or neutral | 3 out of 5 | Expresses both appreciation and criticism |
| Negative | 1 or 2 out of 5 | Expresses dissatisfaction or frustration with the experience |

We classify the author's language about the product or a feature. A technical failure alone does not establish dissatisfaction. Successful task completion alone does not establish satisfaction. We omit ambiguous statements, promotional material, generic thanks and opinions without evidence of use. When available, linked follow-ups clarify how an opinion changed. These are interpretations of public statements, not star ratings assigned to GitHub users.

The five-point average and willingness to use the product again use direct responses only. Task outcomes never determine sentiment. The chart defaults to percentages with sample sizes and sorts by volume. One opinion can produce 100%. GitHub issues skew toward problems and the sample is too small for a reliable product ranking.

### Sources and deduplication

* [Direct survey](https://github.com/snaderi2000/skydive-reviews/issues/new?template=review.yml). Report your most recent attempt within 30 days. One account per person, please. The newest valid issue submitted in the 90-day window per account and project takes precedence over any imported report from that account for the project. Edits and comments retain the submission date. A new issue replaces the prior rating. Disclosed affiliates are excluded from both sources. GitHub Actions refreshes the site after issue changes and daily.
* [GitHub sample](docs/github.json). On December 20, 2026 we sampled public issues and comments through the GitHub API, checking issues, comments, searches for opinion language and selected follow-ups. We paraphrased firsthand feedback and linked to the original sources. We omitted known repository members, owners, contributors, collaborators and bots based on GitHub metadata. Authorship, affiliation and actual use are not independently verified. This is a curated snapshot, not a complete scrape or a live status report. Imported reports stay dated until reviewed or replaced.
* Both sources use the public numeric GitHub account ID for matching. We deduplicate before filtering, with the latest imported report by date used when no direct review qualifies. No stars, benchmarks, feature requests or secondhand anecdotes count. Other discussions appear separately.
* Public issues include your username. Please omit sensitive details. Edit your issue to update it or remove the confirmation to withdraw it. Closed reviews still count. Maintainers can label invalid entries **excluded**. To correct or remove a sourced report, [open an issue](https://github.com/snaderi2000/skydive-reviews/issues/new) with its link.

## Community evidence

[Source notes](docs/notes.json) are short paraphrases of public reports, requests and discussions. A report may concern an older release or a resolved issue. Follow its link for updates. To suggest a source, open an issue with the exact repository, original URL, date and what the author actually tried. Clearly label demos, secondhand claims and affiliations. We welcome positive and negative results.

The [project list](docs/projects.json) draws on [Awesome Skydive Alternatives](https://github.com/manuelpaulo/awesome-skydive-alternatives), [OpenSkydive’s directory](https://openskydive.ai/which-openskydive/) and [SuperSkydive](https://superskydive.ai/projects). To add a project, propose its canonical owner/repository in an issue or update the project list and ranked catalog together and run `python3 build.py form`. This is an independent community project.

## Run locally

Use Python 3.11+ and GitHub CLI. Run `python3 test.py` and `node score.test.js`, then `python3 build.py` with authenticated GitHub CLI access and `python3 -m http.server --directory docs`. No API keys are shipped to the browser.

### Refresh GitHub candidates

Run `python3 collect.py lymvista/DeskDive` to list candidate source links, or omit the project to check the directory. This reads up to 100 recent issue entries and 100 recent comments per repository using GitHub CLI. It skips pull requests, known links, bots and accounts with a listed project role. The output is for editorial review only. No model or paid API is required.

Before including an account, read the full thread and later retests, confirm a firsthand user experience, check affiliation and duplicate reports, then add a short paraphrase with the original permalink and public account ID to `docs/github.json`. Keep ambiguous requests in `docs/notes.json` instead. Run the tests before submitting a change.
