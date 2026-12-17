# Rising Signals Alerts

Daily GitHub Action that fetches `https://blogs.drix10.com/api/signals`, compares the `rising` list with the previous run, and posts newly rising names to a Slack or Discord webhook.

Good to know:
- The first run has no previous state, so it posts every name that is rising right then (up to 20).
- The run fails with a clear message if `ALERT_WEBHOOK_URL` is not set, so no name is marked as seen without being posted.
- Discord limits a message to 2,000 characters: longer alerts are split into several messages, and no mentions are sent.
- The signals update once a day, after the daily run; running the Action more than once a day finds nothing new.

## Slack Setup (5 steps)

1. In your Slack workspace, create an Incoming Webhook app and copy the generated webhook URL for your target channel.
2. In your GitHub repository, open **Settings -> Secrets and variables -> Actions** and add a new repository secret named `ALERT_WEBHOOK_URL` with that URL.
3. Copy `post.mjs` into `examples/alerts/post.mjs` and `.github/workflows/rising-alerts.yml` into `.github/workflows/rising-alerts.yml` in your repository.
4. Commit and push to your default branch.
5. Open the **Actions** tab, select **Rising AI Signals Alert**, and click **Run workflow** to test it once.

## Discord Setup (5 steps)

1. Open your Discord channel **Settings -> Integrations -> Webhooks**, create a webhook, and copy its URL.
2. In your GitHub repository, open **Settings -> Secrets and variables -> Actions** and add a new repository secret named `ALERT_WEBHOOK_URL` with that URL.
3. Copy `post.mjs` into `examples/alerts/post.mjs` and `.github/workflows/rising-alerts.yml` into `.github/workflows/rising-alerts.yml` in your repository.
4. Commit and push to your default branch.
5. Open the **Actions** tab, select **Rising AI Signals Alert**, and click **Run workflow** to test it once.
