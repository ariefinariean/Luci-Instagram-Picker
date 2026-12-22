# 👻 Luci Instagram Picker

Run an Instagram giveaway on your own computer. Use your own Meta access token, paste comments manually, or try the built-in demo. No hosted service, database, or npm dependencies.

## Start locally

1. Install [Node.js](https://nodejs.org/) 22 or newer.
2. Download and extract this repository. On Windows, double-click **Start.cmd**. On macOS or Linux, open a terminal in the extracted folder and run `node server.mjs`.
3. Open [Luci on this computer](http://127.0.0.1:4898/). Keep the server window open. Press Ctrl+C there to stop it.
4. Choose **Try demo** to test the rules without an account.

GitHub hosts the source code. GitHub Pages cannot run the Node server. Only enter tokens in a local copy you trust. Do not expose the server to a network or deploy it as a shared website.

## Generate a Meta access token

You can skip this section for **Try demo** and **Import comments manually**. For live imports, use an Instagram **Business** or **Creator** account you manage. Luci does not issue tokens. Each user needs their own Meta app or authorized access to one.

> **Keep your token private.** Paste it only into your trusted local copy of Luci. Never put it in GitHub, screenshots, support requests or source files.

### 1. Choose your login method

Open [Meta for Developers → My Apps](https://developers.facebook.com/apps/). Sign in, complete developer registration if prompted, then open your app or choose **Create app**. Enter an app name such as **Luci Giveaway Picker**, confirm the contact email and select **Manage messaging & content on Instagram**. Complete the setup prompts.

Open **Use cases → Manage messaging & content on Instagram → Customize**. Follow **one** of the paths below based on the setup page Meta shows you.

| Meta setup page | Luci token type | What you need |
| --- | --- | --- |
| API setup with Unified login | **Meta Unified / Facebook Login** | Access token and numeric Instagram account ID |
| API setup with Instagram login | **Instagram Login** | Instagram user access token only |

### 2. Set up permissions

**Path A — Unified Login**

1. Connect the business portfolio that manages the Instagram account. Check the business name before confirming ownership of the app.
2. Under **Permissions and features**, add `instagram_basic` and `instagram_manage_comments` for testing. These are the permissions Luci uses for this path.
3. Open **Facebook Login for Business → Configurations → Create configuration**. Name it something like **Giveaway Comments**. Choose **General**, skip optional products and select **System-user access token**. Choose **60 days** if offered.
4. Select **Instagram accounts** as the asset and choose the two permissions above. Review the selection and click **Create**. If the list is empty, check the permissions are ready for testing and reopen the wizard.
5. Return to **API setup with Unified login**. Select the saved configuration in Step 1. Meta’s preset may request additional access, including ads, publishing or messages. Luci does not use those features. Review any extra requirements before approving them.

**Path B — Instagram Login, if available**

1. Under **Permissions and features**, add `instagram_business_basic` and `instagram_business_manage_comments`.
2. Open **API setup with Instagram login** and find **Generate access tokens**. You can skip the Facebook Login configuration above.

### 3. Invite and approve your Instagram account

1. Expand **Generate access tokens** and choose **Add account**. If Meta asks you to assign a tester first, open **App roles → Roles → Add People → Instagram Tester**, enter your exact Instagram username and select **Add**.
2. Sign in to Instagram on the web as the invited account. Open [Apps and websites](https://www.instagram.com/accounts/manage_access/) → **Tester Invites**. Check the app name and accept your invitation.
3. Return to the Meta setup page and refresh. Expand **Generate access tokens** again. Check that the correct username appears. If it was already listed, you can skip the invitation.

### 4. Generate the token

1. For Unified Login, copy the **numeric Instagram account ID** next to your username in the account table. The app ID, business portfolio ID, Facebook Page ID and @username will not work here.
2. Click **Generate token** beside the correct account. Sign in if prompted. If Meta shows a business asset selector, choose the correct portfolio and only the Instagram account you want to use.
3. Review the requested access, confirm and click **Finish**. In the token dialog, select **I understand** if prompted, then **Copy**. Meta may show the token only once. Use the access token, never your password or app secret.

## Connect to Luci and test a post

1. Start Luci using the [local setup instructions](#start-locally). Open [http://127.0.0.1:4898/](http://127.0.0.1:4898/) and expand **Connect Instagram**.
2. Choose the **Token type** from the table above. For **Meta Unified / Facebook Login**, enter the numeric Instagram account ID from Step 4.
3. Paste the token into **Access token** and click **Connect & verify**. With available posts, you should see **Connected • @yourusername** and a recent-post menu.
4. Select a recent post with comments or paste a direct link to your own post or Reel. Click **Load comments**. Check the counts and expand a participant to review their comments. You can verify the import without drawing winners.
5. Click **Disconnect** when finished. Refreshing also clears the connection. **Reset session** clears giveaway data separately.

### Troubleshooting

| What you see | What to check |
| --- | --- |
| No tester invitation | Check the signed-in Instagram username and the tester role in Meta. Refresh both pages after accepting. |
| Select a configuration | Return to Unified Login Step 1 and select the configuration you created. |
| Invalid or expired token | Generate a replacement using Step 4, disconnect and reconnect. Luci does not renew tokens automatically. |
| Connected but comments fail | Media and comments use separate permissions. Check the comment permission for your login method, then generate a fresh token after changing permissions. |
| Fewer comments than Instagram shows | Luci imports available top-level comments. Replies and unavailable comments can affect totals. |

These steps cover testing an account you manage. Access for other accounts may require Meta App Review. For dashboard changes, see [Meta’s Unified Login guide](https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-unified-login/get-started) and [Meta’s Instagram API collection](https://www.postman.com/meta/instagram/documentation/6yqw8pt/instagram-api).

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
