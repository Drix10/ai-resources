# Rising Signals Alerts

Daily GitHub Action that fetches `https://blogs.drix10.com/api/signals`, compares the `rising` list with the previous run, and posts newly rising names to a Slack or Discord webhook.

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
