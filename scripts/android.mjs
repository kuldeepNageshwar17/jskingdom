import { existsSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { dirname, join } from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'

const root = dirname(dirname(fileURLToPath(import.meta.url)))
const androidDir = join(root, 'android')

const javaHomeCandidates = [
  process.env.ANDROID_JAVA_HOME,
  '/Applications/Android Studio.app/Contents/jbr/Contents/Home',
  '/Applications/Android Studio Preview.app/Contents/jbr/Contents/Home',
  process.env.LOCALAPPDATA &&
    join(process.env.LOCALAPPDATA, 'Programs', 'Android Studio', 'jbr'),
  '/opt/homebrew/opt/openjdk@21',
  '/usr/local/opt/openjdk@21',
  process.env.JAVA_HOME,
].filter(Boolean)

function javaMajorVersion(javaHome) {
  const java = join(javaHome, 'bin', process.platform === 'win32' ? 'java.exe' : 'java')
  if (!existsSync(java)) return 0

  const result = spawnSync(java, ['-version'], { encoding: 'utf8' })
  const output = `${result.stderr ?? ''}${result.stdout ?? ''}`
  const match = output.match(/version "(?:1\.)?(\d+)/)
  return match ? Number(match[1]) : 0
}

const javaHome = javaHomeCandidates.find((candidate) => javaMajorVersion(candidate) >= 21)

if (!javaHome) {
  console.error(
    'Android builds need JDK 21. Install Android Studio or set ANDROID_JAVA_HOME/JAVA_HOME to a JDK 21 home.'
  )
  process.exit(1)
}

const env = { ...process.env, JAVA_HOME: javaHome }
const task = process.argv[2]
const gradlew = join(androidDir, process.platform === 'win32' ? 'gradlew.bat' : 'gradlew')
const npx = process.platform === 'win32' ? 'npx.cmd' : 'npx'

const commands = {
  assembleDebug: { command: gradlew, args: ['assembleDebug'], cwd: androidDir },
  bundleRelease: { command: gradlew, args: ['bundleRelease'], cwd: androidDir },
  run: { command: npx, args: ['cap', 'run', 'android'], cwd: root },
}

const selected = commands[task]

if (!selected) {
  console.error(`Unknown Android task "${task}". Use assembleDebug, bundleRelease, or run.`)
  process.exit(1)
}

const result = spawnSync(selected.command, selected.args, {
  cwd: selected.cwd,
  env,
  stdio: 'inherit',
})

process.exit(result.status ?? 1)
