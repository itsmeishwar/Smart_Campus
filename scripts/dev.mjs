#!/usr/bin/env node
/**
 * Smart Campus development runner.
 *
 * `npm run dev` starts everything the app needs:
 *   1. MySQL (XAMPP)            - started automatically when installed in a standard place
 *   2. Python virtualenv + deps - created/installed on first run
 *   3. Database + demo data     - created only when missing; existing data is never touched
 *   4. FastAPI backend          - http://localhost:8000
 *   5. Vite web app             - http://localhost:5173
 *
 * Press Ctrl+C to stop both servers. This process only stops the two servers it
 * started itself; it never searches for or kills other processes on the machine.
 *
 * `npm run setup` performs the one-time installation steps and exits.
 */
import { spawn, spawnSync } from 'node:child_process'
import { copyFileSync, existsSync } from 'node:fs'
import net from 'node:net'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const backendDir = path.join(root, 'backend')
const webDir = path.join(root, 'web')
const isWindows = process.platform === 'win32'
const pythonExe = path.join(backendDir, '.venv', isWindows ? 'Scripts/python.exe' : 'bin/python')
const viteBin = path.join(webDir, 'node_modules', 'vite', 'bin', 'vite.js')

const flags = new Set(process.argv.slice(2))
const setupOnly = flags.has('--setup')
const noBrowser = flags.has('--no-open') || process.env.CI === 'true'

const children = []
let shuttingDown = false
let browserOpened = false

const log = (tag, message) => console.log(`${tag.padEnd(5)} ${message}`)

function fail(message) {
  console.error(`\n[error] ${message}\n`)
  process.exit(1)
}

function portOpen(port, timeout = 700) {
  return new Promise((resolve) => {
    const socket = net.connect({ port, host: '127.0.0.1' })
    const done = (result) => {
      socket.removeAllListeners()
      socket.destroy()
      resolve(result)
    }
    socket.setTimeout(timeout)
    socket.once('connect', () => done(true))
    socket.once('timeout', () => done(false))
    socket.once('error', () => done(false))
  })
}

async function waitForPort(port, timeoutMs) {
  const deadline = Date.now() + timeoutMs
  while (Date.now() < deadline) {
    if (await portOpen(port)) return true
    await new Promise((resolve) => setTimeout(resolve, 700))
  }
  return false
}

function run(command, args, options = {}) {
  const result = spawnSync(command, args, { stdio: 'inherit', ...options })
  if (result.error) throw result.error
  if (result.status !== 0) {
    throw new Error(`Command failed (exit ${result.status}): ${command} ${args.join(' ')}`)
  }
}

function ensureEnvFile(directory, name) {
  const target = path.join(directory, name)
  const example = `${target}.example`
  if (!existsSync(target) && existsSync(example)) {
    copyFileSync(example, target)
    log('setup', `Created ${path.relative(root, target)} from ${name}.example`)
  }
}

function systemPython() {
  for (const [command, args] of [['py', ['-3']], ['python', []]]) {
    const probe = spawnSync(command, [...args, '--version'], { stdio: 'ignore' })
    if (probe.status === 0) return { command, args }
  }
  return null
}

function ensurePython() {
  if (existsSync(pythonExe)) return

  log('setup', 'Creating the Python virtual environment (first run only) ...')
  const python = systemPython()
  if (!python) {
    fail(
      'Python 3 was not found. Install Python 3.10+ from https://www.python.org/downloads/ ' +
        "(tick 'Add python.exe to PATH'), then run npm run dev again.",
    )
  }
  run(python.command, [...python.args, '-m', 'venv', '.venv'], { cwd: backendDir })
}

function ensurePythonDependencies() {
  const check = spawnSync(
    pythonExe,
    ['-c', 'import fastapi, uvicorn, sqlalchemy, pymysql'],
    { cwd: backendDir, stdio: 'ignore' },
  )
  if (check.status === 0) return

  log('setup', 'Installing backend dependencies (first run only) ...')
  run(pythonExe, ['-m', 'pip', 'install', '--disable-pip-version-check', '-r', 'requirements.txt'], {
    cwd: backendDir,
  })
}

function xamppDirectory() {
  const candidates = [
    process.env.XAMPP_HOME,
    'C:\\xampp',
    'D:\\xampp',
    path.join(os.homedir(), 'xampp'),
  ].filter(Boolean)
  return candidates.find((candidate) => existsSync(path.join(candidate, 'mysql_start.bat')))
}

async function ensureMysql() {
  if (await portOpen(3306)) return

  const xampp = xamppDirectory()
  if (!xampp) {
    fail(
      'MySQL is not running and XAMPP was not found in C:\\xampp, D:\\xampp or %USERPROFILE%\\xampp.\n' +
        'Start MySQL from the XAMPP Control Panel, then run npm run dev again.',
    )
  }

  log('db', `Starting MySQL via ${xampp}\\mysql_start.bat ...`)
  const starter = spawn('cmd', ['/c', path.join(xampp, 'mysql_start.bat')], {
    cwd: xampp,
    detached: true,
    stdio: 'ignore',
    windowsHide: true,
  })
  starter.unref()

  if (!(await waitForPort(3306, 30000))) {
    fail('MySQL did not start within 30 seconds. Check the MySQL log in XAMPP, then try again.')
  }
  log('db', 'MySQL is up.')
}

function ensureWebDependencies() {
  if (existsSync(path.join(webDir, 'node_modules', 'vite'))) return
  log('setup', 'Installing web dependencies (first run only) ...')
  run(isWindows ? 'npm.cmd' : 'npm', ['install'], { cwd: webDir })
}

function setupDatabase() {
  log('db', 'Checking the database and demo data ...')
  run(pythonExe, [path.join('scripts', 'setup_database.py')], { cwd: backendDir })
}

function startProcess(tag, command, args, cwd) {
  const child = spawn(command, args, {
    cwd,
    env: { ...process.env, PYTHONUNBUFFERED: '1' },
    stdio: ['ignore', 'pipe', 'pipe'],
    windowsHide: false,
  })

  const forward = (stream) => {
    let buffer = ''
    stream.setEncoding('utf8')
    stream.on('data', (chunk) => {
      buffer += chunk
      const lines = buffer.split(/\r?\n/)
      buffer = lines.pop()
      for (const line of lines) process.stdout.write(`[${tag}] ${line}\n`)
    })
    stream.on('end', () => {
      if (buffer) process.stdout.write(`[${tag}] ${buffer}\n`)
    })
  }
  forward(child.stdout)
  forward(child.stderr)

  child.on('error', (error) => {
    console.error(`[${tag}] could not start: ${error.message}`)
    shutdown(1)
  })
  child.on('exit', (code) => {
    if (shuttingDown) return
    log(tag, `stopped${code === null ? '' : ` (exit code ${code})`}`)
    shutdown(code && code > 0 ? code : 1)
  })

  children.push({ tag, child })
  return child
}

function stopChildren() {
  for (const { child } of children) {
    if (child.exitCode !== null || child.signalCode) continue
    if (isWindows) {
      spawnSync('taskkill', ['/pid', String(child.pid), '/T', '/F'], { stdio: 'ignore' })
    } else {
      child.kill('SIGTERM')
    }
  }
}

function shutdown(exitCode = 0) {
  if (shuttingDown) return
  shuttingDown = true
  if (children.length) console.log('\n[dev] Stopping Smart Campus ...')
  stopChildren()
  process.exit(exitCode)
}

function openBrowser(url) {
  if (browserOpened || noBrowser) return
  browserOpened = true
  const [command, args] = isWindows
    ? ['cmd', ['/c', 'start', '', url]]
    : process.platform === 'darwin'
      ? ['open', [url]]
      : ['xdg-open', [url]]
  const opener = spawn(command, args, { detached: true, stdio: 'ignore' })
  opener.unref()
}

function printSummary() {
  console.log('')
  log('web', 'http://localhost:5173')
  log('api', 'http://localhost:8000  (API docs: http://localhost:8000/docs)')
  log('db', 'MySQL database: smart_campus (port 3306)')
  log('dev', 'Demo logins: admin/admin123   teacher/teacher123   student/student123')
  log('dev', 'Press Ctrl+C to stop both servers.')
  console.log('')
}

async function main() {
  console.log('\nSmart Campus - development environment\n')

  await ensureMysql()

  ensurePython()
  ensureEnvFile(backendDir, '.env')
  ensurePythonDependencies()
  setupDatabase()

  ensureEnvFile(webDir, '.env')
  ensureWebDependencies()

  if (setupOnly) {
    log('setup', 'Setup complete. Run npm run dev to start the app.')
    return
  }

  const apiRunning = await portOpen(8000)
  const webRunning = await portOpen(5173)

  if (apiRunning) {
    log('api', 'Already running on port 8000 - reusing it.')
  } else {
    startProcess(
      'api',
      pythonExe,
      ['-m', 'uvicorn', 'app.main:app', '--host', '127.0.0.1', '--port', '8000', '--reload'],
      backendDir,
    )
  }

  if (webRunning) {
    log('web', 'Already running on port 5173 - reusing it.')
  } else {
    // Vite stores a lock for every running dev server; clear stale locks first.
    run(process.execPath, [path.join('scripts', 'clean-vite.mjs'), 'dev'], { cwd: webDir })
    startProcess(
      'web',
      process.execPath,
      [viteBin, '--host', '127.0.0.1', '--port', '5173', '--strictPort'],
      webDir,
    )
  }

  if (!children.length) {
    log('dev', 'Both servers were already running. Nothing new to start.')
    openBrowser('http://localhost:5173')
    return
  }

  printSummary()

  if (!webRunning) {
    waitForPort(5173, 60000).then((ready) => {
      if (ready) openBrowser('http://localhost:5173')
      else console.error('[web] Did not start within 60 seconds - check the output above.')
    })
  } else {
    openBrowser('http://localhost:5173')
  }
}

process.on('SIGINT', () => shutdown(0))
process.on('SIGTERM', () => shutdown(0))

main().catch((error) => {
  console.error(`\n[error] ${error.message}\n`)
  stopChildren()
  process.exit(1)
})
