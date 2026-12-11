import { createHash } from 'node:crypto'
import { copyFile, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { zip } from 'wxt'

const pkg = JSON.parse(await readFile(resolve('package.json'), 'utf8'))
const version = pkg.version
const releaseDir = resolve('release')

async function sha256(filePath) {
  const buf = await readFile(filePath)
  return createHash('sha256').update(buf).digest('hex')
}

try {
  await rm(releaseDir, { recursive: true, force: true })
  await mkdir(releaseDir, { recursive: true })

  // Chrome MV3 包同时兼容 Chrome / Edge / Brave / Arc 等 Chromium 内核浏览器。
  await zip({ browser: 'chrome', manifestVersion: 3 })
  const sourceZip = resolve('.output', `${pkg.name}-${version}-chrome.zip`)

  const targetName = `boss-intern-assistant-v${version}-chrome-edge.zip`
  const targetPath = resolve(releaseDir, targetName)
  await copyFile(sourceZip, targetPath)

  const hash = await sha256(targetPath)
  await writeFile(resolve(releaseDir, 'SHA256SUMS.txt'), `${hash}  ${targetName}\n`, 'utf8')

  console.log(`Release package ready: ${targetPath}`)
  console.log(`SHA256: ${hash}`)
  // Build workers can keep MessagePorts alive after WXT has finished writing the ZIP.
  process.exit(0)
} catch (error) {
  console.error(error)
  process.exit(1)
}
