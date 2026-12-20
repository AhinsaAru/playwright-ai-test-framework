// Declarative pipeline for the Automation Exercise Playwright suite.
// Runs inside the official Playwright image whose version matches @playwright/test in
// package-lock.json (1.66.0), so the bundled browsers match the test runner.
pipeline {
    agent {
        docker {
            image 'mcr.microsoft.com/playwright:v1.66.0-noble'
            // Recommended by Playwright for Chromium: share the host IPC namespace.
            args '--ipc=host'
        }
    }

    options {
        timeout(time: 30, unit: 'MINUTES')
        buildDiscarder(logRotator(numToKeepStr: '10'))
        timestamps()
        // The Checkout stage below does it explicitly.
        skipDefaultCheckout(true)
    }

    environment {
        // CI mode in playwright.config.ts: 2 retries, 2 workers, forbidOnly. GITHUB_ACTIONS is not
        // set here, so the config uses the list, HTML and JUnit reporters.
        CI = 'true'
    }

    triggers {
        // Nightly run.
        cron('H 2 * * *')
        // A local Jenkins cannot receive GitHub webhooks, so poll for new commits instead.
        pollSCM('H/15 * * * *')
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Install') {
            steps {
                sh 'npm ci'
            }
        }

        stage('Lint') {
            steps {
                sh 'npm run lint'
            }
        }

        stage('Test') {
            steps {
                sh 'npx playwright test'
            }
        }
    }

    post {
        always {
            // allowEmptyResults: if Install or Lint fails, the tests never ran and there is no file.
            junit testResults: 'results/junit.xml', allowEmptyResults: true
            publishHTML(target: [
                reportName           : 'Playwright Report',
                reportDir            : 'playwright-report',
                reportFiles          : 'index.html',
                keepAll              : true,
                alwaysLinkToLastBuild: true,
                allowMissing         : true
            ])
        }
        failure {
            // Traces, screenshots and videos of failed tests.
            archiveArtifacts artifacts: 'test-results/**', allowEmptyArchive: true
        }
    }
}
