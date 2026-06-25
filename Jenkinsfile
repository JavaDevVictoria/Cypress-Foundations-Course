// Jenkinsfile (Declarative Pipeline)
// Uses the official cypress/included Docker image pinned to the EXACT resolved
// Cypress version from package-lock.json (node_modules/cypress → version).
// IMPORTANT: the image tag must exist on Docker Hub
// (https://hub.docker.com/r/cypress/included/tags) and must match the Cypress
// version in package.json. Update the tag here whenever you bump Cypress.

pipeline {
  agent {
    docker {
      // cypress/included bundles Node.js, all browser OS dependencies, and the
      // Cypress binary itself. This means npm ci does NOT need to download or
      // unpack the Cypress binary — it is already present in the image.
      // cypress/base and cypress/browsers provide system deps only (no binary).
      image 'cypress/included:14.4.1'
      // Note: this image bundles its own Node version (Cypress 14.x images ship Node 20).
      // package.json engines pins node 22.14.0 — npm ci will only warn, not fail, on a mismatch.
      // If strict Node 22 is required in Jenkins, switch to a Node 22 agent + `npx cypress install` instead of the bundled image.

      // Run as root so Cypress can write screenshots and videos into the
      // Jenkins workspace directory.
      // NOTE: enterprise environments should avoid running containers as root.
      // Instead, make the workspace directory writable by the agent user
      // (e.g. chown the workspace on the host, or use a non-root image UID
      // that matches the Jenkins agent UID).
      args '-u root'
    }
  }

  environment {
    CI = 'true'

    // CYPRESS_CACHE_FOLDER is optional when using cypress/included because the
    // binary is baked into the image. Uncomment if you switch to cypress/base
    // or a plain Node.js image where the binary is installed by npm ci.
    // CYPRESS_CACHE_FOLDER = "${WORKSPACE}/.cypress-cache"

    // To record to Cypress Cloud, inject the record key from the Jenkins
    // credentials store and add --record to the cypress run command below.
    // CYPRESS_RECORD_KEY = credentials('cypress-record-key')
  }

  stages {
    stage('Install') {
      steps {
        // npm ci installs exact versions from package-lock.json.
        // With cypress/included, this installs app dependencies only —
        // the Cypress binary is already present in the image.
        sh 'npm ci'
      }
    }

    stage('Build') {
      steps {
        // next build compiles the Next.js app to .next/ for production serving.
        // Required before running `npm run start` (Next.js production server).
        sh 'npm run build'
      }
    }

    stage('Cypress E2E Tests') {
      steps {
        // start-server-and-test starts the server, polls http://localhost:3000
        // until it returns HTTP 2xx, runs the cypress command, then kills the
        // server — regardless of whether tests pass or fail.
        //
        // 'start' maps to `npm run start` (Next.js production server).
        // Requires the prior Build stage. Use 'dev' instead to map to
        // `npm run dev` (dev server, no build step required but slower cold start).
        sh 'npx start-server-and-test start http://localhost:3000 "npx cypress run --reporter cypress-multi-reporters --reporter-options configFile=reporter-config.json"'
      }
    }
  }

  post {
    always {
      // Publish JUnit XML results to the Jenkins test result UI.
      // allowEmptyResults: true prevents the step from failing the build when
      // no XML files were produced (e.g. tests never started due to a build error).
      junit allowEmptyResults: true, testResults: 'cypress/results/*.xml'

      // Archive screenshots (on failure) and videos for offline investigation.
      // allowEmptyArchive: true prevents a failure when the directories are
      // absent (Cypress skips them when all tests pass and video is disabled).
      archiveArtifacts artifacts: 'cypress/screenshots/**,cypress/videos/**', allowEmptyArchive: true
    }
  }
}
