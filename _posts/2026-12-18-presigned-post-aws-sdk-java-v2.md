---
title: "Bringing Presigned POST to the AWS SDK for Java v2"
description: "Why browser uploads with S3 presigned POST were missing from the AWS SDK for Java v2, and how my pull request adds S3Presigner#presignPost."
excerpt: "A six-year-old, 180+ upvote feature request: S3 presigned POST in the Java v2 SDK. Here's the API I proposed, how the signing works, and how I tested it against AWS's own test vectors."
date: 2026-12-18
tags: ["Open Source", "AWS", "Java"]
read_time: 7
---

Earlier this year I [added presigned POST support to S3Ninja]({% post_url 2026-01-19-contributing-s3ninja %}), so the S3 emulator could *accept* browser form uploads. That left the other half of the problem: how to *generate* those uploads from Java. The AWS SDK for Java v2 doesn't support it. So I wrote it: [aws/aws-sdk-java-v2#6885](https://github.com/aws/aws-sdk-java-v2/pull/6885).

> **Status:** the pull request is open and awaiting review from the SDK team. The API below is what I proposed; it may change before it ships.

## The gap

S3 offers two ways to let a client upload without going through your backend:

- **Presigned PUT URL:** a single signed URL. The Java v2 SDK supports this through `S3Presigner#presignPutObject`.
- **Presigned POST:** a signed **policy document** plus a set of form fields, posted as `multipart/form-data`. It's the only option that works with a plain HTML `<form>`, and it can enforce rules **on the server side**, such as "between 1 byte and 5 MB" or "the key must start with `uploads/`".

SDK v1 had a way to build POST policies, and the JavaScript v3 SDK has a dedicated [`@aws-sdk/s3-presigned-post`](https://docs.aws.amazon.com/AWSJavaScriptSDK/v3/latest/Package/-aws-sdk-s3-presigned-post/) package. Java v2 had nothing. The feature request, [aws/aws-sdk-java-v2#1493](https://github.com/aws/aws-sdk-java-v2/issues/1493), dates from **October 2019** and has more than **180 👍**. Meanwhile, teams built their own versions: they encoded the policy in base64, implemented SigV4 by hand, and hoped they had the field order right.

## The proposed API

```java
try (S3Presigner presigner = S3Presigner.create()) {
    PresignedPostObjectRequest presigned = presigner.presignPost(r -> r
        .bucket("my-uploads")
        .key("avatars/${filename}")
        .signatureDuration(Duration.ofMinutes(15))
        .conditions(c -> c
            .contentLengthRange(1, 5 * 1024 * 1024)
            .startsWith("$Content-Type", "image/")));

    URL action = presigned.url();                          // <form action="...">
    Map<String, String> fields = presigned.signedFormFields(); // hidden <input>s
}
```

On the browser side, you render the fields as hidden inputs and add the file input last:

```html
<form action="https://my-uploads.s3.eu-west-1.amazonaws.com/" method="post" enctype="multipart/form-data">
  <!-- one hidden input per entry in signedFormFields() -->
  <input type="hidden" name="key" value="avatars/${filename}">
  <input type="hidden" name="policy" value="eyJleHBpcmF0aW9uIjoi...">
  <input type="hidden" name="x-amz-signature" value="...">
  <!-- ... -->
  <input type="file" name="file">
</form>
```

The new public types are:

- `PresignPostObjectRequest`: bucket, key, *either* `signatureDuration` *or* an absolute `expiration`, policy conditions, and extra form fields.
- `PostPolicyConditions`: a typed builder for `eq`, `starts-with` and `content-length-range`.
- `PresignedPostObjectRequest`: the form `URL`, the signed fields and the effective expiration.

## Design choices

**Catch mistakes when the request is built.** With POST policies, S3 rejects the upload if a form field has no matching policy condition. You only find out from a vague `403` at upload time. The request builder checks for this up front: reserved names such as `policy` or `x-amz-signature` can't be overridden, and every user field needs a condition. `addExactField(name, value)` adds both the field and its `eq` condition in one call. Calling it twice overwrites the first value rather than producing two conflicting conditions.

**Normalise inputs where the spec allows variations.** `startsWith("Content-Type", ...)` becomes `$Content-Type`. A `Key` field is treated as `key`. The `bucket` condition, and a `key` condition when none is given, are added automatically. The `${filename}` placeholder is handled as well.

**Don't write new cryptography.** The internal `S3PostPolicySigner` is a pure function. It takes a `PostPolicyDocument`, encodes it in base64, and signs it with SigV4 (`AWS4-HMAC-SHA256`, service `s3`) using the SDK's **existing** `SignerUtils` helpers. All new code is building data structures and assembling fields; the security-critical parts use code that has already been reviewed.

**Build the right URL for every endpoint type.** The form's action URL uses virtual-hosted style and follows `PartitionMetadata`. It handles dual-stack, FIPS and Transfer Acceleration endpoints, along with non-standard partitions. My first version built URLs by concatenating strings, which would have been wrong outside the standard AWS regions.

**State what's out of scope.** SigV4a (Multi-Region Access Points) and S3 Express One Zone session credentials aren't supported. This is stated in the Javadoc and the changelog entry, so users don't have to discover it from a failing upload.

## Testing against AWS's own test vectors

Signing code is easy to get *almost* right. The most useful tests were:

- **A golden vector from AWS's documentation.** The [POST example in the S3 docs](https://docs.aws.amazon.com/AmazonS3/latest/API/sigv4-post-example.html) publishes the exact policy, credentials and expected signature. `S3PostPolicySignerTest` reproduces that signature (`8afdbf40…`) exactly.
- **A round trip.** The base64 policy the signer produces must decode to exactly the JSON that `PostPolicyDocument` built.
- **An end-to-end golden test.** Presigning through `DefaultS3Presigner` must give the same policy and signature as calling the lower-level classes directly with the same inputs. This checks that the orchestration code passes everything through correctly.
- **Builder edge cases.** These cover a missing bucket or key, setting both a duration and an expiration, reserved names in any letter case, fields without conditions, duplicate `addExactField` calls, and `toBuilder()` round trips.

Everything runs with `mvn -pl services/s3 test` and passes `checkstyle:check`. The PR adds about 2,400 lines, most of them tests.

## How I used AI on this PR

The PR states this openly, and I'll do the same here. I used an AI assistant to brainstorm the API shape against the POST policy spec, draft and refine tests (including the golden-vector tests), and review my own work. That review found real bugs before any reviewer saw the code: duplicated `eq` conditions, `key` not being matched case-insensitively, a `NullPointerException` when `addExactFields` was called before `.key(...)`, the string-built URL described above, and a few assertions that couldn't fail. I wrote, compiled, tested and reviewed every commit myself, and the signing code uses only the SDK's existing helpers. AI made the work faster, while the decisions and the responsibility stayed with me.

## What's next

The PR is waiting for maintainer review. Getting a new public API into an SDK as widely used as this one takes time, and that's reasonable. If you need this feature, a 👍 or a short comment about your use case on [#1493](https://github.com/aws/aws-sdk-java-v2/issues/1493) helps the SDK team set priorities.

Together with the S3Ninja work, the full flow can run locally: generate the form with the Java SDK, then post it to an emulator in your integration tests. That was the reason I started this work.
