# SGAC Website

This project is just two simple pieces that work together.

## 1. `public/` — the website you see

This is a plain static website. Just HTML, CSS, and JavaScript. No build step, no database.

- `index.html` — the landing page
- `register.html` — the parent registration form

When someone fills out the form and clicks Submit, the page (in `app.js`) sends the answers to our worker script. That is all it does.

## 2. `worker/` — the helper script on Cloudflare

This is a tiny script (Cloudflare Worker) that lives at `api.sikhya.net`.

Its only job is to receive the form answers from the website and forward them to our form backend safely.

The website never talks to the backend directly — it always goes through this worker, so we can check the request is valid first.

## How they work together

Think of it like this:

```
Person fills form on website (`public/`)
        |
        v  (sends answers)
Worker script (`api.sikhya.net`)
        |
        v  (forwards answers)
Form backend (stores the registration)
```

1. You open the site, fill the form.
2. The site sends your answers to the worker.
3. The worker checks them and passes them along.
4. You see a success message.

That is the whole project: a static website + one small Cloudflare script that handles form submissions.
