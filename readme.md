# damage-report

A whole Flownet flow that people use: a report of a damaged delivery, from the first screen
to the server.

Someone got a parcel that is damaged, incomplete, wrong or late. They say who they are,
which delivery it is and what went wrong, show photos, say what would put it right, sign,
and send. A server takes the report and its photos and answers with a number.

One project, one file of flows ([src/index.yml](src/index.yml)):

- `app`: the pages, twelve screens made of the published forms of Flownet. No form is
  written in this project. Every question says how far the person is and has a way back
  to the one before (`features: progress: steps` and `back` on the flow), and the screens
  push like those of a phone (`features: transition: push`), where the back of the browser
  goes to the question before (`features: history: true`); after the report is sent, the
  way back is closed (`back: false`).
- `main`: the server. It serves the pages and takes the report (`POST /api/claims`) and its
  photos (`PUT /api/claims/:id/photos/:name`).
- `delivery`: two questions that belong together, shown under one heading.

```
frun serve     # build, then the server with its pages on http://127.0.0.1:8792
fnet play      # build, then go through the pages in a DOM, four ways
```

The project is its flows, four small functions for the server (`src/`), and what its flows
must do (the four play lists in the flows file). The player, the page, the command line
program and the server around them are written by the build.

Needs the Flownet CLI after 1.28.0 (`main` of `fnetai/cli` today) and Bun.

The walk through:
[.justai/expert/reference/damage-report.md](.justai/expert/reference/damage-report.md).
