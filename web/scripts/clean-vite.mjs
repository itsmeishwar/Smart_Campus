// Clear stale Vite 8 command locks before starting a server/build.
//
// Vite 8 writes a lock record (node_modules/.vite/lock/*.json) for every
// dev/preview/build process and refuses to start a second one for the same
// project ("Found another Vite dev process for this project ..."). When a
// previous server was closed abruptly (terminal window closed, killed,
// machine slept), its record/process can linger and block every new start.
//
// This runs before `npm run dev` / `preview` / `build` (see package.json):
//   - lock records for dead PIDs are simply deleted;
//   - a still-running Vite process recorded for THIS project is stopped,
//     so the new command can take over port 5173;
//   - records belonging to other projects are left untouched.
//
// Usage: node scripts/clean-vite.mjs [dev|preview|build]
// With no argument, records of every command are cleaned.
import { existsSync, readdirSync, readFileSync, rmSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const webRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const lockDir = path.join(webRoot, 'node_modules', '.vite', 'lock')
const onlyCommand = process.argv[2] || null

if (!existsSync(lockDir)) {
  process.exit(0)
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

function isAlive(pid) {
  if (!pid || pid === process.pid) return false
  try {
    process.kill(pid, 0)
    return true
  } catch (error) {
    return error.code === 'EPERM' // exists, but owned by another user
  }
}

async function stopProcess(pid) {
  try {
    process.kill(pid, 'SIGTERM')
  } catch {
    return
  }
  // Give the process a moment to exit cleanly, then force it.
  for (let i = 0; i < 20 && isAlive(pid); i += 1) {
    await sleep(100)
  }
  if (isAlive(pid)) {
    try {
      process.kill(pid, 'SIGKILL')
    } catch {}
  }
}

const sameRoot = (recordRoot) =>
  typeof recordRoot === 'string' &&
  path.resolve(recordRoot).toLowerCase() === webRoot.toLowerCase()

for (const file of readdirSync(lockDir)) {
  if (!file.endsWith('.json')) continue
  const lockPath = path.join(lockDir, file)

  let record = null
  try {
    record = JSON.parse(readFileSync(lockPath, 'utf8'))
  } catch {
    record = null // corrupt/partial record: treated as stale below
  }

  if (record && onlyCommand && record.command !== onlyCommand) continue
  if (record && !sameRoot(record.root)) continue // another project's lock

  if (record && isAlive(record.pid)) {
    const url = record.urls?.local?.[0] || record.urls?.network?.[0] || ''
    console.log(
      `[clean-vite] Stopping previous Vite ${record.command} process (PID ${record.pid})${url ? ` at ${url}` : ''} ...`,
    )
    await stopProcess(record.pid)
  }

  try {
    rmSync(lockPath, { force: true })
  } catch {}
}

process.exit(0)
