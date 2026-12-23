---
studioId: ytkvrsnr3v101y87
title: "Giving a security agent the right amount of control"
---

Written from the [storyboard](./storyboard.excalidraw). Change it there and this follows.

## An agent that closes security gaps left by missed threats

When a threat slips past coverage, ADÉ writes the rule that catches it next time.

![Opening](./case-study/opening/v09.tsx)

## Before, every missed threat used to wait on an engineer

Someone had to write and test a new rule by hand, which took days or weeks.

![Missed threats](./case-study/missed-threats/v02.tsx)

1. ASA marks the message malicious, and no rule caught it
2. To cover it, someone opens the rule editor
3. An engineer writes and tests the rule by hand

## Now, the team can hand it to ADÉ in one click

The team can kick off a new agent job directly from their usual investigation page.

![Starts at the threat](./case-study/starts-at-the-threat/v02.tsx)

1. ADÉ waits on the same page as the verdict
2. One click starts ADÉ
3. The job starts, with a link to its report
4. The job page shows each step ADÉ takes

## ADÉ writes a rule the team can read

Other vendors update a central model. ADÉ hands over code the team can read and modify.

![Hero](./case-study/hero/v02.tsx)

## A human decides whether it goes live

They see how the rule did on the last 14 days of email, including what it might get wrong.

![Readable rules](./case-study/readable-rules/v02.tsx)

1. ADÉ recommends a rule the team can read
2. Below it, the 14-day hunt shows what the rule catches and what it gets wrong
3. A person accepts it and leaves a note for the team
4. The rule is live, and the team can still edit it

## Once the team trusts ADÉ, it can do more alone

The team chooses which threats ADÉ starts on by itself, and how well a rule must score to skip review.

![Team control](./case-study/team-control/v02.tsx)

1. At first, ADÉ runs only when someone starts it
2. Set the automation to Active
3. ADÉ starts on its own for malicious messages
4. Alert the team in Slack
5. ADÉ accepts rules that reach a 99% match
6. ADÉ now starts, alerts and accepts on its own, within the team’s limits

## Then a strong rule can go live on its own

This one is a 99% match in testing, enough to clear the bar the team set.

![Preview before live](./case-study/preview-before-live/v02.tsx)

1. With automation on, ADÉ accepts its own rule and turns it on
2. The rule was a 99% match in a 14-day hunt, enough to meet the team’s threshold
3. The hunt lists every message the rule matched

## A missed threat now gets a rule in under 2 hours

And each team still decides how much agent autonomy fits their workflow.

![Under 2 hours](./case-study/under-2-hours/v02.tsx)
