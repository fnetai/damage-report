---
tags:
  - damage-report
  - flownet
  - index
  - example
  - flow
  - form
  - server

summary: |
  The index for `fnetai/damage-report`: a whole Flownet flow that people use, a report of a
  damaged delivery. One project holds the pages (twelve screens with the published forms of
  Flownet) and the server that takes the report and its photos. It names the document that
  walks through it and the sources.

queries:
  # Questions
  - "What is the fnetai/damage-report repo?"
  - "Is there a real example of a Flownet flow with forms and a server?"
  - "Where is a complete example of a survey built with Flownet?"

  # Noun/keyword phrases
  - "damage-report example"
  - "real world Flownet flow"
  - "example flow with forms and a server"

  # Imperative/task forms
  - "Find a complete Flownet flow to learn from"
---

# `damage-report`

A whole Flownet flow that people use: someone got a parcel that is damaged, incomplete,
wrong or late, and reports it. They say who they are, which delivery it is and what went
wrong, show photos, say what would put it right, sign, and send. A server takes the report
and its photos and answers with a number.

It is one project and one file of flows: the pages (`app`), the server (`main`) and the
group of questions about the delivery (`delivery`). The pages are made of the published
forms of Flownet; the project has no form of its own.

Built with the Flownet CLI on `main` after 1.28.0 and Bun 1.4.5, with `@fnet/form-dialog`
0.2.11, `@fnet/form-fields` 0.1.1, `@fnet/form-group` 0.1.1, `@fnet/form-text` 0.2.13,
`@fnet/form-choice` 0.1.1, `@fnet/form-file` 0.1.1, `@fnet/form-matrix` 0.1.1,
`@fnet/form-ranking` 0.1.2, `@fnet/form-signature` 0.1.1 and `@fnet/node-express` 0.3.8.

## Documents

| Document | Holds |
| --- | --- |
| `expert/reference/damage-report.md` | the walk through: what the flow is for, the file of flows part by part, the server and its two addresses, the page function that sends, what is checked and how, what building it showed, limits |

## Sources

| Folder | Holds |
| --- | --- |
| `src/` | `index.yml`: the flows `main`, `app` and `delivery`, and four play lists (`$play`). `save-claim.js`, `save-photo.js`, `send-json.js` (server); `send-report.js` (page) |

Nothing else: no folder for the player and none for the workspace's paths. `fnet play`
plays the lists, `fnet cli` runs the built server, and the build writes both.
