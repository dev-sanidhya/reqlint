# reqlint

ReqLint - catch weak requirements before they are built

Paste requirements or user stories, one per line. ReqLint flags vague wording, missing targets, compound requirements, missing obligation words and stories without a benefit, and scores each line.

Most rework starts with a requirement nobody could test. ReqLint reads each line and flags the usual problems: vague words (user-friendly, flexible, as needed), performance words with no number, two requirements hiding in one sentence, no shall or must, and user stories with no reason. Each requirement gets a score and a suggested fix, and the worst ones come first. Runs in your browser.

## Run it

Open `index.html` in a browser. No build step, no server, no dependencies.

## Test it

```
node test.js
```
