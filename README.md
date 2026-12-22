# 👻 Luci Instagram Picker

Run an Instagram giveaway on your own computer. Use your own Meta access token, paste comments manually, or try the built-in demo. No hosted service, database, or npm dependencies.

## Start locally

1. Install [Node.js](https://nodejs.org/) 22 or newer.
2. Download and extract this repository. On Windows, double-click **Start.cmd**. On macOS or Linux, open a terminal in the extracted folder and run `node server.mjs`.
3. Open [Luci on this computer](http://127.0.0.1:4898/). Keep the server window open. Press Ctrl+C there to stop it.
4. Choose **Try demo** to test the rules without an account.

GitHub hosts the source code. GitHub Pages cannot run the Node server. Only enter tokens in a local copy you trust. Do not expose the server to a network or deploy it as a shared website.

## Connect your own professional Instagram account

Use a token issued by [Meta for Developers](https://developers.facebook.com/apps/) for a Business or Creator account you manage. See [Meta’s Instagram API collection](https://www.postman.com/meta/instagram/documentation/6yqw8pt/instagram-api) for login and permission requirements. This project does not issue tokens or provide a shared Meta app.

| Token type | What to enter | Relevant permissions |
| --- | --- | --- |
| Instagram Login | Instagram user access token | `instagram_business_basic`, `instagram_business_manage_comments` |
| Meta Unified / Facebook Login | Token with access to the Instagram asset and its numeric Instagram professional account ID | `instagram_basic`, `instagram_manage_comments` |

The Instagram ID is different from a Facebook Page ID, app ID, or @username. Meta may require additional permissions or review depending on your app and account setup.

Click **Connect & verify** to test media access. Select a recent post or paste a direct post or Reel URL. **Load comments** tests comment access separately. If a token expires, disconnect and enter a replacement.

## Draw and review

- Set the number of winners, distinct mentions per comment and minimum qualifying comments per participant. Self-mentions do not count. Mention syntax does not prove an account exists.
- Choose equal chances per participant or one chance per qualifying comment. Duplicate comments with different comment IDs can count separately. Each username can win once.
- Only available top-level comments count. Replies, hidden comments and missing usernames can cause differences from Instagram totals. API imports exclude the post owner.
- Check followers against a pasted list or verify provisional winners manually. Luci cannot automatically determine every commenter's follow status.
- For manual entry, paste one comment per line, such as `@maya Love it @alex`. Exclude the host manually if needed.
- Review eligibility before drawing. Save the JSON results before changing rules, refreshing or importing another post.

## Privacy

The masked token is kept in the current tab's memory and sent to the local Node server for requests to Meta over HTTPS. The app does not persist it to files, cookies, local storage or exported results. Disconnect or reload to clear the connection. Disconnecting does not revoke the token at Meta. Reset session clears imported data but keeps the active connection.

Treat tokens like passwords. Never commit them or include them in issues, screenshots, or logs. Exported results contain participant information. Keep those files private. Revoke exposed tokens through Meta. The app uses read requests only, even though Meta's comment permission also permits moderation.

## Tests

Run `node --test server.test.mjs` for offline API tests using simulated data.
