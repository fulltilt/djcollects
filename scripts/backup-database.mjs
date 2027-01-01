import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const projectDirectory = process.cwd();
const backupsDirectory = path.join(projectDirectory, "backups");
const dockerCli = [
  "/usr/bin/docker",
  "/usr/local/bin/docker",
  "/opt/homebrew/bin/docker",
].find((candidate) => {
  try {
    fs.accessSync(candidate, fs.constants.X_OK);
    return true;
  } catch {
    return false;
  }
});
const timestamp = new Date()
  .toISOString()
  .replaceAll(":", "-")
  .replaceAll(".", "-");
const filename = `store-${timestamp}.db`;
const containerBackupPath = `/tmp/${filename}`;
const hostBackupPath = path.join(backupsDirectory, filename);
const backupCode = [
  'const db = require("better-sqlite3")("/var/lib/store/store.db");',
  `db.backup(${JSON.stringify(containerBackupPath)})`,
  '  .then(() => { db.close(); console.log("Database backup created."); })',
  "  .catch((error) => { db.close(); console.error(error); process.exitCode = 1; });",
].join("\n");

function runDocker(args) {
  if (!dockerCli) {
    throw new Error("Docker CLI was not found in a standard installation path.");
  }
  execFileSync(dockerCli, ["compose", ...args], {
    cwd: projectDirectory,
    stdio: "inherit",
  });
}

try {
  fs.mkdirSync(backupsDirectory, { recursive: true });
  runDocker(["exec", "-T", "app", "node", "-e", backupCode]);
  runDocker(["cp", `app:${containerBackupPath}`, hostBackupPath]);
  try {
    runDocker([
      "exec",
      "-T",
      "app",
      "node",
      "-e",
      `require("node:fs").rmSync(${JSON.stringify(containerBackupPath)}, { force: true });`,
    ]);
  } catch {
    console.warn("Could not remove the temporary backup from the container.");
  }
  console.log(
    `Backup saved to ${path.relative(projectDirectory, hostBackupPath)}`,
  );
} catch (error) {
  console.error(
    "Database backup failed. Confirm Docker Compose is available and the app container is running.",
  );
  if (error instanceof Error) console.error(error.message);
  process.exitCode = 1;
}
