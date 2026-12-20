# Running the pipeline on a local Jenkins (Windows + Docker Desktop)

This folder starts Jenkins in Docker and runs the repository's [`Jenkinsfile`](../Jenkinsfile). The
pipeline runs the tests inside the official Playwright image
(`mcr.microsoft.com/playwright:v1.66.0-noble`), which Jenkins starts through Docker Desktop.

| File | Purpose |
| --- | --- |
| `Dockerfile` | `jenkins/jenkins:lts-jdk21` plus the Docker CLI and the plugins in `plugins.txt` |
| `docker-compose.yml` | Runs that image on ports 8080/50000 with a `jenkins_home` volume and the Docker socket |
| `plugins.txt` | git, workflow-aggregator, docker-workflow, htmlpublisher, junit, timestamper |

> This setup is for local practice only: the container runs as root to use the Docker socket, and
> the Content-Security-Policy for archived HTML is turned off so the Playwright report renders.

## 1. Prerequisites

1. Install **Docker Desktop** for Windows with the **WSL 2** backend
   (Settings → General → "Use the WSL 2 based engine").
2. Start Docker Desktop and wait until it shows "Engine running".
3. Check it from PowerShell:

   ```powershell
   docker version
   docker compose version
   ```

## 2. Start Jenkins

From the repository root, in PowerShell:

```powershell
cd jenkins
docker compose up -d --build
```

The first build downloads the Jenkins image and installs the plugins (a few minutes). Check that it is
running:

```powershell
docker compose ps
docker compose logs -f jenkins   # Ctrl+C to stop following; Jenkins is ready at "Jenkins is fully up and running"
```

## 3. Unlock Jenkins and finish the setup wizard

1. Print the initial admin password:

   ```powershell
   docker compose exec jenkins cat /var/jenkins_home/secrets/initialAdminPassword
   ```

2. Open <http://localhost:8080> and paste the password.
3. On "Customize Jenkins", choose **Select plugins to install**, click **None**, then **Install**. The
   plugins this pipeline needs are already installed from `plugins.txt`. ("Install suggested plugins"
   also works; it just installs more.)
4. Create the admin user, keep the Jenkins URL as `http://localhost:8080/`, and finish.
5. Check **Manage Jenkins → Plugins → Installed plugins** lists Git, Pipeline, Docker Pipeline,
   HTML Publisher, JUnit and Timestamper.

## 4. Create the pipeline job

1. **New Item** → name `playwright-ai-test-framework` → **Pipeline** → **OK**.
2. Under **Pipeline**:
   - **Definition:** Pipeline script from SCM
   - **SCM:** Git
   - **Repository URL:** `https://github.com/AhinsaAru/playwright-ai-test-framework.git`
     (the repository is public, so no credentials are needed)
   - **Branch Specifier:** `*/main` once the Jenkins branch is merged; until then `*/ci/jenkins`
   - **Script Path:** `Jenkinsfile`
3. **Save**.

## 5. Run it

1. Click **Build Now**. The first build pulls the Playwright image (about 2 GB), so it takes longer.
2. Open the build → **Console Output** to follow it. Stages: Checkout → Install → Lint → Test.
3. After the first build Jenkins registers the `Jenkinsfile` triggers: a nightly run (`H 2 * * *`) and a
   check for new commits every 15 minutes (`H/15 * * * *`), because a local Jenkins cannot receive GitHub
   webhooks.

The tests run against the live site <https://automationexercise.com>, which often answers with
"queue full" or Cloudflare error pages under load (see `AI-NOTES.md`, Phase 7). A red build can be the
site; check the report before assuming a test bug.

## 6. Where the results are

| What | Where in Jenkins |
| --- | --- |
| Stage view | Job page (the stage grid) |
| Test result trend | Job page, after at least two builds ("Test Result Trend" chart) |
| Per-test results | Build → **Test Result** (from `results/junit.xml`) |
| Playwright HTML report | Build or job page → **Playwright Report** |
| Traces, screenshots, videos | Build → **Build Artifacts** → `test-results/` (only kept when the build fails) |

For the main README, take screenshots of the stage view, the test result trend and the Playwright report.

## 7. Stop, restart, reset

```powershell
docker compose stop                 # stop, keep everything
docker compose start                # start again
docker compose down                 # remove the container, keep the jenkins_home volume (jobs, builds)
docker compose down -v              # remove the container AND all Jenkins data
docker compose up -d --build        # rebuild after changing Dockerfile or plugins.txt
```

## Troubleshooting

| Symptom | Likely cause and fix |
| --- | --- |
| `docker: not found` in the build log | The job is not using this image. Rebuild with `docker compose up -d --build`. |
| `permission denied ... /var/run/docker.sock` | Docker Desktop is not running, or the container was started without `user: root`. Start Docker Desktop, then `docker compose up -d`. |
| Install stage: `npm ci` cannot find `package.json` | The Playwright container did not get the Jenkins workspace. The Docker Pipeline plugin shares it with `--volumes-from` when it detects Jenkins runs in a container; check the console for "Jenkins seems to be running inside container". |
| The Playwright report page is blank | The CSP setting did not apply. Check `docker compose exec jenkins printenv JAVA_OPTS`, restart with `docker compose up -d`, and run a new build (old reports keep their old headers). |
| Build stops at 30 minutes | The pipeline timeout. The live site was slow; run again. |
