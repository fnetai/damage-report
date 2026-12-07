---
tags:
  - damage-report
  - example
  - flow
  - form
  - server
  - survey
  - upload
  - ux
  - flownet
  - reference

summary: |
  A walk through `fnetai/damage-report`: a whole Flownet flow that people use, a report of a
  damaged delivery. Twelve screens made of the published forms of Flownet (a welcome,
  contact fields, a group of questions, a choice with a question that is left out, photos,
  a matrix, a ranking, a long text, a signature, a review, an end), and in the same project
  the server that takes the report and its photos. The document covers what the flow is for,
  the file of flows part by part, how an answer leads to the next screen, how far and the way
  back on every screen, how the report is sent and what happens when the server does not answer, the server and its two addresses,
  what is checked and how, what building it showed about Flownet, and the limits.

queries:
  # Questions
  - "How do I build a complete form flow with Flownet, from the first screen to a server?"
  - "Is there a real example of a Flownet flow with many forms?"
  - "How do I send the answers of a form flow to a server?"
  - "How do I send the photos of a file question to a server from a flow?"
  - "How do I leave out questions depending on an answer in a longer flow?"
  - "Is there an example of a flow with a progress bar and a back button?"
  - "Is there an example of a flow whose screens push like a phone app?"
  - "Is there an example of a flow that shows its progress as steps?"
  - "Is there an example of a flow where the back button of the browser goes back a question?"
  - "What happens to the photos when a person goes back and changes an earlier answer?"
  - "How do I stop a person from going back after the report is sent?"
  - "What should a flow show when the server does not answer?"
  - "How do I keep a backend and its pages in one Flownet project?"
  - "How do I take an uploaded file in a flow that is a server?"
  - "How do I test a flow with forms and a server without a browser?"
  - "How do I build a claim form or a complaint form with Flownet?"

  # Noun/keyword phrases
  - "damage-report"
  - "example flow with forms and a server"
  - "POST /api/claims"
  - "PUT /api/claims/:id/photos/:name"
  - "try except in a function of a form"
  - "review screen that sends"
  - "play with a server"
  - "features progress back in a real flow"
  - "back: false after sending"

  # Imperative/task forms
  - "Build a report form with photos and a signature"
  - "Take a JSON report and files in a flow server"
  - "Show a retry screen when a request fails"
  - "Play a flow of forms against its own server"

  # Symptoms
  - "the flow stays on the review screen after Send"
  - "the report was saved but the photos were not"
  - "The server did not take the report"
---

# `damage-report`: a walk through

The project as it is on `main`, built with the Flownet CLI on `main` after 1.28.0 and Bun
1.4.5, with `@fnet/react-layout-asya` 0.2.8, `@fnet/react-app` 0.1.28, `@fnet/form-file`
0.1.2 and `@fnet/form-signature` 0.1.3. What it does is played by four lists in `src/index.yml` (`fnet play`); the server
was also asked by hand with `curl`, and the pages were gone through by hand in Chrome at a
desk. What was not tried is said under "Limits".

## What it is for

Someone got a parcel that is damaged, incomplete, wrong or late, and reports it. The
company needs to know who, which delivery, what went wrong, what it looks like, what would
put it right, and that the person stands by it. That is a dozen questions of different
kinds, a few of which depend on an earlier answer, and at the end something has to arrive
somewhere.

It is the kind of thing form tools are bought for. Here it is one file of flows.

## One file, three flows

`src/index.yml` holds everything that happens:

| Flow | Is |
| --- | --- |
| `app` | the pages: what the person sees, in order |
| `main` | the server: serves the pages, takes the report and the photos |
| `delivery` | two questions that belong together, shown inside one screen of `app` |

One build (`fnet build`) gives the page (`dist/app/esm`) and the program of the server
(`dist/cli/esm`). The server serves the page it was built with.

Reading `app` from top to bottom is reading what the person goes through. There is no
other place where the order of the screens, or what is asked, is decided.

## The pages

| Step | Form | Asks | Answer |
| --- | --- | --- | --- |
| `welcome` | `@fnet/form-dialog` | nothing: says what this is, one button | |
| `who` | `@fnet/form-fields` | first name, last name, email on one screen | `who` (an object) |
| `delivery` | `@fnet/form-group` | the order number, then the day it arrived, under one heading | `delivery` (`{ order, day }`) |
| `what` | `@fnet/form-choice` | what went wrong: one of four | `what` (`damaged`, `missing`, `wrong`, `late`) |
| `photos` | `@fnet/form-file` | one to three pictures | `photos` (a list with the files) |
| `rate` | `@fnet/form-matrix` | the packaging and the courier: bad, fine, good | `rating` (an object) |
| `wish` | `@fnet/form-ranking` | what would put it right: up to two, in order | `wish` (a list) |
| `note` | `@fnet/form-text` | anything else, in lines; can be left empty | `note` |
| `sign` | `@fnet/form-signature` | a signature, drawn or typed | `signature` |
| `review` | `@fnet/form-dialog` | says what will be sent; its button sends | `claim` (from the server) |
| `not-sent` | `@fnet/form-dialog` | only when sending failed: try again | |
| `done` | `@fnet/form-dialog` | the number of the report | |

Every answer is the `result:` of its step, a variable of the flow. No form is written in
the project: the forms are the published ones, named with `npm:`.

### A question that is left out

A delivery that only came late has nothing to photograph and no packaging to judge. One
step between the questions says so:

```yaml
- only-late:
    if::e::v::what === 'late':
      next: wish
```

`photos` and `rate` are then not shown, and their variables are never set. The step that
sends reads them as they are, and the review screen counts the photos with
`(v::photos || []).length`.

### Questions under one heading

`delivery` is a `@fnet/form-group`: its title, `Your delivery`, stays while the two
questions of the flow `delivery` run under it. The group is one step of `app`, and its
result is what the flow inside returned:

```yaml
- delivery:
    form: npm:@fnet/form-group
    props:
      title: Your delivery
      description: e::`So that we can find it, ${v::who.first}.`
      m::flow:
        call: delivery
        return: e::result?.value
    result: delivery
```

### How far, and the way back

The flow `app` says it once:

```yaml
app:
  features:
    progress: steps
    transition: push
    back: true
    history: true
```

- **Every question has a line in nine pieces** above it, filled up to the question the
  person is at (`progress: steps`; it was a line that fills, `progress: true`, until the
  frame could show a place among steps). The nine screens from `who` to `review` are
  counted; the welcome and `not-sent` say `progress: false` and have none, and the last
  screen says `progress: 1`, which is all nine filled. Going on, the next piece fills; going
  back, it empties.
- **The screens push** (`transition: push`): the next question comes in from the side over
  the one before, as on a phone, and going back it is pulled away again. The arrow and the
  line in pieces are not part of the screen that moves: they stay where they are. The flow
  inside the group says `transition: push` too, since each flow says its own.
- **Every screen after the first has an arrow** before that line: the way back to the
  screen before. The answer of that screen is there again: the fields, the choice, the
  photos, the matrix, the order of the wishes, the note, the signature.
- **A way that is not taken again leaves nothing behind.** A person who gave two photos,
  went back and said the parcel only came late, is not asked for photos, and the report is
  sent with none. Going back puts the variables of the flow back to the moment that screen
  was shown.
- **The report is sent: the door closes.** The last screen says `back: false`. Nobody goes
  back from `Thank you` to the review and sends a second report.
- **The group has both ways, and one arrow.** `delivery`, the flow inside the group, says
  `features: back: true` itself: its second question goes back to its first. The arrow
  stands in the head of the group and leads the nearest way: from the second question to
  the first, from the first to the screen before the group. A person who comes back to the
  group from the question after it is at its second question, where they left it, and
  both questions have the answers they had: the way back is the way they came.
- **The back of the browser goes the same way** (`history: true`): on a phone a person
  swipes back, and gets the question before, with what they had typed; from the welcome,
  and after the report is sent, it leaves the page.

None of it is written in a step. It is described in the forms reference of the Flownet
CLI ("How far, and the way back").

### Words that use an earlier answer

`e::` in a prop is worked out when the step runs, so a screen can speak to the person:
`So that we can find it, Ada.`, `Thank you, Ada`, and the review that says
`Order A-10482, 2 photo(s), signed by Ada.`

## Sending, and when it fails

The report is sent by the button of the review screen. A button of `@fnet/form-dialog`
takes a piece of flow as its action (`m::action`):

```yaml
controls:
  - title: Send the report
    m::action:
      steps:
        - send:
            try:
              call: send-report
              args:
                report: { who: v::who, delivery: v::delivery, ... }
                photos: v::photos
              result: claim
              next: done
            except:
              next: not-sent
```

- `send-report` (`src/send-report.js`) runs in the page. It posts the answers as JSON, gets
  the number of the report, and then puts each photo to the server with that number, the
  `File` of the browser as the body of the request.
- When it returns, the flow goes to `done`, which shows the number and how many photos the
  server has.
- When it fails (the server does not answer, or does not take the report), the flow goes
  to `not-sent`. That screen has one button, back to `review`. Nothing is lost: everything
  the person answered is in the variables of the flow, so trying again sends the same
  report.

## The server

`main` has `features: server: true` and two params, `port` and `dir` (the folder the
reports are kept in). It makes an HTTP server with `@fnet/node-express`, serves the pages,
and has two addresses, each a function written as steps (`m::handler`):

| Address | Takes | Does | Answers |
| --- | --- | --- | --- |
| `POST /api/claims` | the report as JSON | `save-claim`: a folder `C-0001` in `dir`, with `report.json` | `{ id }` |
| `PUT /api/claims/:id/photos/:name` | the bytes of one photo | `save-photo`: writes them into the folder of the report as they come | `{ name, size }` |

- **The number goes on from what is on the disk**, so a server that starts again does not
  write over what it has.
- **What an address names is not trusted.** A photo for a report that is not there is
  answered with 404. The name of the file is cut down to letters, digits, dots and dashes:
  `../../escape.txt` is kept as `photo-escape.txt` in the folder of its report, and
  `my photo (1).jpg` as `photo-my_photo__1_.jpg`.
- **A photo larger than 10 MB** is answered with 413 and not kept.
- The JSON of a report can be up to 1 MB (the setting of `@fnet/node-express`), which is
  why the photos go in requests of their own.

A handler is two steps: the function that does the work, and `send-json` with what it
returned. The response object of the request is handed from the first step to the second
with `output:`.

## What is checked, and how

`fnet play` builds the project and goes through the pages in a DOM, four ways: the four
lists under `$play` in the flows file. Each starts the built server with a new, empty
folder. The player is not a file of this project: the build writes it (see the play
reference of the Flownet CLI).

| List | Goes through | Ends with |
| --- | --- | --- |
| `damaged` | every screen: contact, the delivery, damaged, two photos, the matrix, a ranking of two, a note, a typed signature, the review, send | `Your report is C-0001. We have 2 photo(s) with it.`, and the server kept `report.json` and both photos |
| `late` | the short way: came too late, so no photos and no matrix; the ranking sent empty first, which is refused | `We have 0 photo(s) with it.`, and the server kept `report.json` only |
| `back` | the way back: back inside the group with its one arrow, with the order number still there, and again with the back of the browser (forward leads nowhere); back into the group from the question after it, at its second question, and on to its first, with both answers there; two photos given, back to them (they are listed), back again, and now it only came late; back from the review to the typed signature; how far on the way (0, 11, 22, 44, 56, 89, 100) | the review says `0 photo(s)`, the end `We have 0 photo(s) with it.` and has no way back, and the server kept `report.json` only |
| `offline` | the same without a server | `We could not send your report`, and `Try again` leads back to the review with everything kept |

Each list names every screen it expects, word for word, so a change to what a person reads
shows up as a difference.

By hand, with the built server and `curl`: a report, a photo, a photo for a report that is
not there (404), a name that tries to leave the folder (kept inside it), a photo of 11 MB
(413). The first page as the server serves it was looked at in a headless Chrome at
390×844 and 1280×800.

By hand in Chrome on a Mac, at a desk (a window 1512 wide), with the server of `frun
serve` and `@fnet/form-signature` 0.1.1:

- **The long way**, every screen. The contact fields with Tab between them and Enter to
  send; the day typed into the date field of the browser; the choice with its letter (`A`)
  and Enter; two pictures given to the file field and a third added by a person in the
  page; the matrix sent with a line missing (`The courier: Please pick one.`, and the `*`
  at that line), then with both; two wishes picked with the mouse, after which the other
  two were pale, and the second moved up with its `↑` button; a note of two lines sent with
  Cmd and Enter; a signature of three strokes drawn with the mouse. The review said
  `3 photo(s)`, the end `Your report is C-0002. We have 3 photo(s) with it.`, and the
  folder of the server had `report.json` and the three pictures.
- **With how far and the way back** (built with `@fnet/react-app` 0.1.25, when how far
  was a line that fills and the screens faded; with steps and push the four lists were
  played, and the pages were looked at by the person the example was made for): the line and
  the arrow on every question, in the group an arrow above its heading and one above its
  second question; the short way with a drawn signature, on to the review, back with the
  arrow (the drawing was still in its place), on again and sent: the last screen had a
  full line and no arrow.
- **The short way** was gone through by a person (came too late, two wishes, a drawn
  signature; the server kept `report.json` only), and once more with a typed signature and
  the server stopped before `Send the report`: the page said
  `We could not send your report`. The server was started again, `Try again` led back to
  the review, and sending then gave `Your report is C-0003.`

## What building it showed

A flow that is used finds what small examples do not.

- **It ran the first time.** Twelve screens, a question left out, a group, a server with two
  addresses: the first build went from the welcome to `C-0001` with both photos kept.
  Nothing in the CLI had to change.
- **It found a fault in a form.** `@fnet/form-ranking` 0.1.1 sent an empty order although
  `min: 1` was set; its own tests always picked something first. Fixed in 0.1.2, with a
  test. The short play holds it now.
- **It found two forms that read `min` differently.** In `@fnet/form-ranking`, `min` alone
  asked for an answer; in `@fnet/form-choice`, nothing picked was what `required` decided,
  also with `min`. They agree since `@fnet/form-choice` 0.1.2: `min` asks for at least so
  many, in both.
- **It asked for a way back, and for how far.** Twelve screens in a row without either was
  the first thing a person missed. The flow got both with five lines (`features:` on two
  flows, `progress:` on three screens, `back: false` on one), once the CLI could give them.
  Then the line that fills read like a download, and the screens changed all the same way:
  the frame learned to show a place among steps and the app to change screens in ten ways,
  and the flow took `progress: steps` and `transition: push` with two more lines. The
  group showed two arrows, and the back of the browser left the page from the tenth
  question as from the first: the frame learned to show one arrow for a frame inside a
  frame, the app to keep the back of the browser, and the flow took `history: true`.
  Two forms could not take their answer back, so a person who went back had to choose the
  photos and sign again: `@fnet/form-file` 0.1.2 and `@fnet/form-signature` 0.1.3 start
  with the answer they gave.
- **A play list needs to wait for a screen before it types.** Typing right after a click
  can reach the screen that is about to go. Naming the screen first is the wait.
- **Going through it by hand found what the play lists could not.** After `Type instead`
  on the signature the keyboard stayed on that button: the name went nowhere, and the space
  in it switched back to drawing. A play list gives the name to the field, a person types
  where the keyboard is. Fixed in `@fnet/form-signature` 0.1.2, with a test.
- **On a Mac the long text says `Ctrl + Enter ↵`** beside its button. Cmd with Enter sends
  as well; the words do not say so.

## Limits

- **Not a product.** There is no sign-in, no email is sent, the reports are files in a
  folder, and anyone who knows a number can add a photo to that report.
- **The order number and the email are not checked against anything.**
- **A drawn signature is in `report.json`** as the text of an SVG picture; it is not shown
  to anyone again.
- **The photos are sent one after another**, without a sign of progress; a photo the server
  refuses is not counted, and the person is not told which one.
- **No way to start over from the last screen.**
- **The swipe back of a real phone was not tried**, nor Safari or Firefox: the back of the
  browser was pressed in Chrome at a desk (in the reference flow `form/37.yml` of
  `fnetai/cli`) and in the play.
- **After a failed sending and `Try again`**, the way back from the review leads to the
  screen that said it failed, and from there to the review again: `Try again` goes on to
  the review as a step, not back to it.
- Not measured: a browser other than Chrome at a desk, a real phone, a finger as the pen of
  the signature, the camera of a phone as the source of a photo, a slow connection, several
  people at once.

## Related

- The forms: their repos in `fnetai` (`form-dialog`, `form-fields`, `form-group`,
  `form-text`, `form-choice`, `form-file`, `form-matrix`, `form-ranking`,
  `form-signature`), each with a reference.
- The form step, `result:`, `m::` functions and a server with its pages in one project:
  `reference/forms.md` of the Flownet CLI.
