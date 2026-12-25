# StudyFlow

StudyFlow is a local-first student planner built with HTML, CSS, JavaScript and a local SVG illustration. Organize assignments into courses and optional modules, see approaching deadlines, and track completion. There are no packages, build steps, accounts, analytics or external requests.

## Run locally

From the directory containing this README, start a static server. For example, with Python 3 already available, run

```sh
python3 -m http.server 8046 --bind 127.0.0.1
```

Open [StudyFlow](http://127.0.0.1:8046/) in a current browser. Keep the server running while using the app. Press Ctrl+C to stop it. Any loopback static server that serves JavaScript modules with the correct MIME type will work. Opening index.html directly may block module loading. No internet connection is needed.

## Plan your semester

1. Explore the sample planner or choose **Clear sample data** in the navigation before entering your own work. On small screens, open the menu in the header. Saving an edit or adding an item keeps the samples as regular entries.
2. Use **+** beside Courses to add a course. Open it to add modules. Use **+** beside a module to create an assignment in it.
3. Select an assignment to edit its title, course, module or due date. Dates use your local calendar. Open work becomes overdue the following day.
4. Check an assignment to complete it. Uncheck it under **Assignments → Completed** to reopen it. The dashboard shows the five earliest open deadlines including overdue work. Calendar dots indicate open work. Select a date to see all assignments due that day.
5. Delete items through their editors. Removing a module leaves its work unassigned within the course. Removing a course also removes its modules and assignments.

Use Tab and Shift+Tab to navigate, Space to toggle a checkbox and Escape to close a dialog. A skip link leads directly to the main content.

## Storage and backups

StudyFlow saves changes in localStorage under `studyflow.v1` for the current browser profile and origin. Return to the same address and port. Use one editing tab at a time. Clearing site data or ending a private browsing session can erase the planner. If storage fails or changes in another tab, export your work before reloading.

Use **Manage data → Export JSON** for a portable, unencrypted backup. Keep it private. To restore, choose **Import JSON**, select the file, review the counts and confirm replacement. Import replaces the entire planner without merging. Export your current planner first. Invalid backups leave the planner untouched.

Version 1 contains a numeric `version` and three arrays. Each record has a unique ID within its list and a name of 1–100 characters. Courses include a color from model.mjs. Modules reference a course ID. Assignments reference a course ID and a module ID within it (or an empty string), plus a YYYY-MM-DD due date and a boolean done flag. See `validate` in model.mjs for the complete checks.

## Test

Run the model suite with Node.js 20 or newer using its built-in test runner.

```sh
node --test model.test.mjs
```

With the server running, open [browser.test.html](http://127.0.0.1:8046/browser.test.html). Look for **All checks passed**. It runs the app in a 360-pixel frame with in-memory storage and captures the export without writing a download. It exercises editing, completion, reloading, calendar navigation and JSON recovery.

For manual verification, try desktop and narrow layouts with keyboard navigation, check focus and labels, and use a disposable browser profile to verify persistence across browser restarts.

## Contribute

Create a branch or work on a local copy. Keep changes focused and dependency-free. The page shell is in index.html, styling in style.css, interface and persistence in app.mjs, and data rules in model.mjs. Add a regression test for fixes. Preserve existing backups or provide a tested migration. Run both suites and describe the change, test results and any accessibility impact in your patch or pull request. Use fictional data in examples and screenshots.

## License

[MIT](LICENSE)
