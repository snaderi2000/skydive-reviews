# Skydive Reviews

Which open-source desktop agents would you actually use again? Compare firsthand reports from people who attempted a real task, including those who never got past setup.

**[Explore the site](https://snaderi2000.github.io/skydive-reviews/)** · **[Write a review](https://github.com/snaderi2000/skydive-reviews/issues/new?template=review.yml)** · [Browse public reviews](https://github.com/snaderi2000/skydive-reviews/issues?q=is%3Aissue%20label%3Areview) · [Read community reports](docs/notes.json)

## How the score works

For every 100 independent reviewers, how many completed their task and would choose the project again over their usual method?

* The numerator counts completed tasks, with or without help, where the reviewer chose **Yes**. The denominator includes all eligible responses, including failed setups, incomplete tasks, undecided answers and people who would switch back.
* Report your most recent real attempt within the past 30 days. Edit your issue when your experience changes. For each GitHub account and project, only the most recently updated qualifying review from the past 90 days counts. Edits refresh that window. Use the same account for each update.
* We display the numerator and denominator immediately. At five eligible reviews we also show the percentage and a 95% Wilson interval. Five is a display threshold. Small samples and self-selection can still strongly distort results. The interval does not correct for selection bias.
* The site also shows unaided finishes and actual repeat use. A GitHub account identifies a contributor, but usage, timing and affiliation are self-reported. Project affiliates can contribute and are excluded from scores. No benchmark, social mention, star or bug report contributes a vote.
* Use the public issue form. Do not include private data or logs. The issue is public under your GitHub username. To withdraw a review, edit it to remove the confirmation. Maintainers may label spam, conflicts or invalid entries **excluded**. Closed issues still count. Submit corrections with a source link in an issue.
* GitHub Actions rebuilds the site after review changes and daily. If a form is malformed, it stays on GitHub but is omitted from results.

## Community evidence

[Source notes](docs/notes.json) are short paraphrases of public reports, requests and discussions. A report may concern an older release or a resolved issue. Follow its link for updates. To suggest a source, open an issue with the exact repository, original URL, date and what the author actually tried. Clearly label demos, secondhand claims and affiliations. We welcome positive and negative results.

The initial [project list](docs/projects.json) draws on [OpenSkydive’s directory](https://openskydive.ai/which-openskydive/) and [SuperSkydive](https://superskydive.ai/projects). To add a project, propose its canonical owner/repository in an issue or edit the list and run `python3 build.py form`. This is an independent community project.

## Run locally

Use Python 3.11+ and GitHub CLI. Run `python3 test.py`, then `python3 build.py` with authenticated GitHub CLI access and `python3 -m http.server --directory docs`. No API keys are shipped to the browser.
