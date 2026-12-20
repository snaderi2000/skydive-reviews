# Skydive Reviews

Which open-source desktop agents would you actually use again? Compare firsthand reports from people who attempted a real task, including those who never got past setup.

**[Explore the site](https://snaderi2000.github.io/skydive-reviews/)** · **[Write a review](https://github.com/snaderi2000/skydive-reviews/issues/new?template=review.yml)** · [Browse public reviews](https://github.com/snaderi2000/skydive-reviews/issues?q=is%3Aissue%20label%3Areview) · [Read community reports](docs/notes.json)

## Methodology

The chart shows **reported task outcomes**. Each GitHub account contributes one report per project. Select a bar to inspect the original evidence. Use the source filter to compare the two samples separately.

| Outcome | Rule |
| --- | --- |
| Finished | The user achieved the stated goal, including a confirmed fix or successful workaround. |
| Mixed | Only part worked, or the user reported different outcomes across modes or attempts. |
| Blocked | The goal was not reached, including a failed installation. |

**Finished share** = finished reports / (finished + mixed + blocked reports). Counts are the default because one success in one report is weak evidence. We order by report volume. This is a descriptive sample, not a performance ranking. GitHub issues overrepresent problems, versions and tasks differ, and neither sample represents all users.

**Would choose again** uses only explicit Yes answers divided by all eligible direct reviews, including No and Unsure. Repeat use is reported separately. We never infer a preference from a bug report.

### Sources and deduplication

* [Direct survey](https://github.com/snaderi2000/skydive-reviews/issues/new?template=review.yml). Report your most recent attempt within 30 days. One account per person, please. The newest valid issue updated within 90 days per account and project takes precedence over any imported report from that account for the project. Updates to an issue refresh this window. Disclosed affiliates are excluded from both sources. GitHub Actions refreshes the site after issue changes and daily.
* [GitHub sample](docs/github.json). On December 20, 2026 we sampled public issues and comments through the GitHub API, checking up to 100 recent issues and 100 comments per repository plus selected follow-ups. We selected concrete attempts or confirmations of a fix, checked follow-ups for changed outcomes, paraphrased the experience and linked to the evidence. We omitted known repository members, owners, contributors, collaborators and bots based on GitHub metadata. Authorship, affiliation and actual use are not independently verified. This is a curated snapshot, not a complete scrape or a live status report. Imported reports stay dated until reviewed or replaced.
* Both sources use the public numeric GitHub account ID for matching. We deduplicate before filtering, with the latest imported report by date used when no direct review qualifies. No stars, benchmarks, feature requests or secondhand anecdotes count. Other discussions appear separately.
* Public issues include your username. Please omit sensitive details. Edit your issue to update it or remove the confirmation to withdraw it. Closed reviews still count. Maintainers can label invalid entries **excluded**. To correct or remove a sourced report, [open an issue](https://github.com/snaderi2000/skydive-reviews/issues/new) with its link.

## Community evidence

[Source notes](docs/notes.json) are short paraphrases of public reports, requests and discussions. A report may concern an older release or a resolved issue. Follow its link for updates. To suggest a source, open an issue with the exact repository, original URL, date and what the author actually tried. Clearly label demos, secondhand claims and affiliations. We welcome positive and negative results.

The [project list](docs/projects.json) draws on [Awesome Skydive Alternatives](https://github.com/manuelpaulo/awesome-skydive-alternatives), [OpenSkydive’s directory](https://openskydive.ai/which-openskydive/) and [SuperSkydive](https://superskydive.ai/projects). To add a project, propose its canonical owner/repository in an issue or edit the list and run `python3 build.py form`. This is an independent community project.

## Run locally

Use Python 3.11+ and GitHub CLI. Run `python3 test.py` and `node score.test.js`, then `python3 build.py` with authenticated GitHub CLI access and `python3 -m http.server --directory docs`. No API keys are shipped to the browser.

### Refresh GitHub candidates

Run `python3 collect.py lymvista/DeskDive` to list candidate source links, or omit the project to check the directory. This reads up to 100 recent issue entries and 100 recent comments per repository using GitHub CLI. It skips pull requests, known links, bots and accounts with a listed project role. The output is for editorial review only. No model or paid API is required.

Before including an account, read the full thread and later retests, confirm a firsthand user experience, check affiliation and duplicate reports, then add a short paraphrase with the original permalink and public account ID to `docs/github.json`. Keep ambiguous requests in `docs/notes.json` instead. Run the tests before submitting a change.
