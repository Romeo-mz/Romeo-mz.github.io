---
title: "Adding Amazon Textract to Floci, a Local AWS Emulator"
description: "How I added an Amazon Textract service to Floci so document-processing pipelines can be developed and tested locally, without an AWS account."
excerpt: "I needed Textract in my local AWS stack, so I opened an issue on Floci and then implemented it: six API operations, async jobs and integration tests."
date: 2026-12-17
tags: ["Open Source", "AWS", "Java"]
read_time: 5
---

Some projects need more than S3 and SQS locally. I was working on a document-processing flow that sends files to **Amazon Textract**. I wanted to run it end to end on my laptop and in CI, without calling AWS on every test run. The AWS emulator I use, [Floci](https://github.com/floci-io/floci), did not support Textract yet, so I added it.

## What is Floci?

Floci is an open-source, Java-based AWS emulator in the same space as LocalStack. You run one container, point the AWS CLI or SDKs at `http://localhost:4566`, and it answers like the real services. It supports a long list of services, including S3, Lambda, DynamoDB and SQS, which makes it a good fit for integration tests.

## From issue to pull request

I started with a feature request ([floci-io/floci#660](https://github.com/floci-io/floci/issues/660)). It explained the need: I wanted to reproduce an environment that used Textract without first building the whole solution against the real service. I ticked the box saying I was willing to contribute the PR myself. About a week later, [floci-io/floci#719](https://github.com/floci-io/floci/pull/719) was merged.

## What the emulator supports

Textract uses the AWS **JSON 1.1** protocol. Every call is a `POST` with an `X-Amz-Target: Textract.<Action>` header. Floci already has a shared `AwsJson11Controller`, so plugging in a new service mostly meant registering a handler:

```java
case "textract" -> textractJsonHandler.handle(action, request, region);
```

The handler then dispatches the six operations the service needed:

| Operation | Behaviour |
|-----------|-----------|
| `DetectDocumentText` | Returns PAGE → LINE → WORD blocks |
| `AnalyzeDocument` | Same block structure; `FeatureTypes` accepted |
| `StartDocumentTextDetection` | Returns a `JobId`, completed immediately |
| `GetDocumentTextDetection` | Returns `SUCCEEDED` and the blocks for a known job |
| `StartDocumentAnalysis` | Returns a `JobId`, completed immediately |
| `GetDocumentAnalysis` | Returns `SUCCEEDED` and the blocks for a known job |

Floci doesn't do real OCR, and doesn't need to. The goal is **contract fidelity**: the response shape must match the [AWS `Block` model](https://docs.aws.amazon.com/textract/latest/dg/API_Block.html) closely enough that the AWS SDKs and CLI parse it without errors. Every block has an `Id`, a `Confidence` value, a `Page` number and a `Geometry` with both a `BoundingBox` and a four-point `Polygon`. Parent blocks link to their children through `CHILD` relationships, just as in the real service.

## Async jobs

The `Start*` / `Get*` pairs matter most, because production pipelines usually process multi-page PDFs asynchronously. Floci keeps the jobs in memory:

- `Start*` stores the result and returns a job ID immediately.
- `Get*` with a valid ID always returns `JobStatus: SUCCEEDED`, so polling loops finish on the first call.
- A job ID from the text-detection API used with the analysis API, or the reverse, returns `InvalidJobIdException`, as AWS does.

That last point is small but useful: it catches a real class of bugs, where code mixes up job types, before it reaches AWS.

## Trying it

```bash
docker run --rm -p 4566:4566 floci/floci:latest

export AWS_ENDPOINT_URL=http://localhost:4566
export AWS_DEFAULT_REGION=us-east-1
export AWS_ACCESS_KEY_ID=test
export AWS_SECRET_ACCESS_KEY=test

aws textract detect-document-text \
  --document '{"S3Object":{"Bucket":"docs","Name":"invoice.pdf"}}'

JOB=$(aws textract start-document-analysis \
  --document-location '{"S3Object":{"Bucket":"docs","Name":"invoice.pdf"}}' \
  --feature-types TABLES --query JobId --output text)
aws textract get-document-analysis --job-id "$JOB"
```

Since the original PR, the service has gained more features: job expiry, a cap on stored jobs, and an `AI_MOCK_CONFIG` file that returns your own `Blocks` for a given `bucket/key`. You can now test code that reads the detected text, not just code that calls the API. See the [Textract service docs](https://github.com/floci-io/floci/blob/main/docs/services/textract.md) for details.

## Testing and review

The PR included a `TextractIntegrationTest` that calls the emulator through the real AWS SDK, plus README and service documentation. I tested it against `aws-cli/2.34.42` running in Docker Compose.

The maintainer review caught a test I hadn't updated: a health-check test hard-coded the list of expected services, so a new `"textract": "running"` entry broke it. Instead of just patching it, the maintainer changed that test so future services no longer break it ([floci-io/floci#741](https://github.com/floci-io/floci/pull/741)). That's a good outcome for a small open-source review: the next contributor won't hit the same problem.

## Takeaways

- **Open the issue first.** It explained the need, showed I was willing to do the work, and made the PR easy to accept.
- **For emulators, match the response shape before adding realism.** SDKs are strict about the shapes they parse; mocked content can come later.
- **Model the error paths too.** Rejecting mismatched job IDs is what makes local tests catch real bugs.

This is my second contribution to an AWS emulator, after [adding presigned POST support to S3Ninja]({% post_url 2026-01-19-contributing-s3ninja %}). Making local cloud development more realistic keeps paying off, both for my own projects and for anyone else who wants faster, cheaper integration tests.
