# Product satisfaction · version 1.0

**What does it measure?** How satisfied independent users say they are with a particular product. A score of 80 out of 100 is an average rating on a common scale. It does not mean that 80% of users are satisfied.

## 1. Identify a review

Use one observation per public GitHub account per repository. Read the entire thread, including follow-ups, and score only the author's own evaluation after using or attempting to set up the product. Link the original evidence and record its date. Exclude bots, maintainers, known contributors, affiliates, promotion, hearsay and duplicates. Put uncertain cases aside for review.

A failure, resolution, feature request, or thank-you alone gives no sentiment. A complaint about one feature without a broader judgment can inform a feature breakdown but cannot establish overall satisfaction. Never count missing evidence as neutral.

## 2. Use the same scale for both sources

| Survey answer | GitHub interpretation | Points |
| --- | --- | ---: |
| 5 · Very satisfied | Strong endorsement or explicit preference after use | 100 |
| 4 · Satisfied | Clear overall approval, possibly with minor reservations | 75 |
| 3 · Neutral | Explicit neutrality or balanced positive and negative judgments | 50 |
| 2 · Dissatisfied | Clear overall dissatisfaction | 25 |
| 1 · Very dissatisfied | Strong rejection, such as abandoning the product because of a bad experience | 0 |

Direct ratings stand as entered. For GitHub, keep the supporting permalink and a concise rationale. A later first-person reassessment supersedes the earlier one. A maintainer saying a bug is fixed does not change the user's view. The three-category chart includes feature opinions and shows unweighted sentiment counts or shares. Its historical labels do not capture intensity. They remain visible as context and are excluded from the satisfaction calculation until separately reviewed on the five-point scale. A GitHub assessment must explicitly carry a v1 eligibility decision, rating, public evidence link, author ID, timestamp and rationale.

An enthusiastic comment about a single fix is insufficient. A mixed review explicitly weighs benefits against drawbacks. Where the author clearly rejects the product despite praising a feature, the overall verdict takes priority. Never use technical severity, number of replies, or model confidence as an extra weight.

## 3. Calculate each project's score

Use a 90-day window including today and the preceding 89 UTC dates. Use the original submission timestamp for a direct review. Edits correct the rating but retain its age. A new submission records a fresh assessment. For GitHub opinions use the time of the author's latest substantive assessment. Unrelated comments and label changes do not refresh a rating. Keep the newest eligible direct response, or the newest eligible GitHub assessment if no valid direct response exists. Break same-day ties by the later source timestamp, then the higher source ID. Deduplicate before applying reviewer-platform or task filters. An unknown platform cannot count as Mac. Source-specific views show the selected source alone. An overall score requires the combined view.

For a rating aged d days, weight = 2^(-d/30). Within each source, divide the sum of points times weights by the sum of weights. Call those averages D for direct and G for GitHub. Count distinct eligible accounts in each source after filtering.

| Direct reviews | GitHub opinions | Headline |
| ---: | ---: | --- |
| 0–4 | Any | No overall score. Show available source averages and counts separately. |
| 5+ | 0–4 | Direct only, D. Label separately from blended scores. |
| 5+ | 5+ | 0.80 × D + 0.20 × G |

Mark any headline based on 5–19 direct reviews provisional. Show counts at every sample size. Round only the final displayed result to one decimal. Do not compare direct-only results in a blended ranking. Where a source has no reviews, show no data.

For example, if 20 direct reviewers average 85 and 50 GitHub reviewers average 60 after weighting, the blended score is 80.0. More GitHub discussion cannot increase that source's 20% share.

## 4. Keep the limitations visible

The 80/20 split, thresholds and half-life are initial editorial choices. Both groups self-select, and issue threads often emphasize problems. Weighting limits that influence but does not remove bias. Track positive share, willingness to return, repeat use, task outcomes, speed and reliability separately. None contributes extra points. Stars determine directory inclusion only.

## 5. Calibration before using Sol

Before a full run, label a pilot of 50 author–project examples manually, including Mac, Windows, Linux, multiple projects and several languages where available. Include at least 20 ineligible and 20 eligible examples spanning praise, criticism and mixed views. Include resolved issues, duplicates, maintainers and feature-only feedback.

Compare Sol against the manual labels. Require at least 90% precision among proposed eligible opinions, at least 80% recall of eligible opinions, and at least 85% agreement within one scale point on jointly eligible opinions. Verify the author and evidence for each proposed rating. Resolve every disagreement and repeat on a fresh sample if a threshold fails. These are quality targets, not measured accuracy. Keep uncertain results out of the index pending review.

A separate authorization is required for paid analysis. Never publish raw conversations, credentials or private information. Publish substantive rubric changes under a new version.
