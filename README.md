# coachbarbell.com

The website for Coach Barbell: a front page, a privacy policy and a support page. Plain HTML and CSS, with one small script that lets people try logging a set.

GitHub Pages serves the `docs` folder. `docs/CNAME` holds the domain.

- Run it: `python3 -m http.server -d docs`
- Check it before every commit: `npm install`, then `npm run check` (linting and unit tests)

Write the unit test first, then the code. When the app saves something new or starts sending anything, update `docs/privacy/index.html` and its date first.
