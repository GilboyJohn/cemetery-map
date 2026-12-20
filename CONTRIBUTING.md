# Contributing to Himbing

Try the example in the README and search open issues before opening a new one. Describe a concrete user task and a reproducible failure with fictional records. Discuss substantial changes before coding.

Fork the repository and use a focused branch. Run `npm run check`, then `npm start`. Exercise the changed flow with touch, keyboard, narrow screens, reduced motion and a disconnected network. Add a regression test for each behavior or authorization change. For a shell change, update the service worker cache version and asset list.

Submit a focused pull request with screenshots when helpful, test results, limitations and credit for actual contributors. Request review and resolve feedback. Keep personal data, private assets, secrets, restricted branding and unrelated changes out of the diff. Contributions must be compatible with MIT and include notices for any third-party work.

## Test plot identity across duplicate names, moves and hidden records

Start with the two fictional Lilia Santos records. Move one plot, hide it and bring it back. Its identifier must survive the move, and a hidden plot must still reserve its box.

Run just this scenario from the repository root with Node.js 24 or newer.

```sh
node --test test/plot-identity.test.js
```

Try moving a record back into its original box after another plot has occupied it. Check both the plot list and the history. Run `npm run check` before submitting a change.

Use [Discussions](https://github.com/GilboyJohn/cemetery-map/discussions) for questions about expected behavior. For a reproducible bug, include your Node.js version, the smallest failing example and the result you expected. Use only the sample register. These checks do not validate real walking directions or surveyed locations.
