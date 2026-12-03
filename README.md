# Hill View Finvest website

The loan query form submits directly from the website to FormSubmit's AJAX endpoint for `hillview.baran@gmail.com`. Visitors stay on the query page and see a success or error message. FormSubmit may ask the mailbox owner to confirm the address after the first submission before delivery starts. See [FormSubmit AJAX documentation](https://formsubmit.co/ajax-documentation).

## Start locally

1. Install Node.js 18 or newer.
2. In this folder, run `npm install`.
3. Run `npm start` and open `http://localhost:3000`.

The query form also works on static hosting because it submits directly to FormSubmit.
