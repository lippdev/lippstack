# Questions for a plan or review

Adapted from [Brainmaxxing's 16 starter principles](https://github.com/poteto/brainmaxxing/tree/ec4d8e43dee639d6f5d94aed3ca16af7b298ecfc/brain/principles). Pick the questions that could change the decision. Check each against the project.

## Scope and design

- What should the user be able to do at the end?
- What can we remove before adding a new mechanism?
- Which data shape makes the common operations simple?
- If we started with this requirement, which parts of the current design would remain?
- Which realistic alternatives deserve a small comparison using the same criteria?
- What is the final observable outcome, and which intermediate steps must stay reversible?

## Boundaries and state

- Where does data enter the system, and where do we validate it?
- What happens after a retry or an interrupted operation?
- Who can write the same state concurrently? Can we isolate or serialize those writes?
- Have we found all callers, including external users, before removing an old API?

## Evidence

- Can we reproduce the original failure and identify its cause?
- Which test exercises the real behavior from input through output?
- Would a test, schema or lint rule prevent this mistake more reliably than a reminder?

## Working together

- Which context is necessary for the next decision?
- Would a separate review improve the result enough to justify its cost?
- Which reversible steps are already authorized, and which decisions belong to the user?
