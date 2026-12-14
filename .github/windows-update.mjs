import { createHash, verify } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const { version, plugins: { updater } } = JSON.parse(readFileSync('src-tauri/tauri.conf.json'));
const repo = 'yuu1111/iloader';
const base = 'https://github.com/' + repo + '/releases';
const file = 'iloader-windows-x64.msi';
assert.equal(process.env.GITHUB_REPOSITORY, repo);
assert.match(version, /^\d+\.\d+\.\d+$/);
assert.equal(process.env.GITHUB_REF, 'refs/tags/v' + version);
assert.deepEqual(updater.endpoints, [base + '/latest/download/latest.json']);
assert.equal(updater.requireSignedVersion, true);

const decode = value => Buffer.from(value, 'base64');
const lines = value => decode(value).toString().trim().split(/\r?\n/);
const pub = decode(lines(updater.pubkey)[1]);
const signature = readFileSync(file + '.sig', 'utf8').trim();
const [, payload, trusted, global] = lines(signature);
const packet = decode(payload);
assert.equal(pub.length, 42);
assert.equal(packet.length, 74);
assert.equal(packet.subarray(0, 2).toString(), 'ED');
assert.ok(pub.subarray(2, 10).equals(packet.subarray(2, 10)), 'Unexpected signer');
const key = {
  format: 'der', type: 'spki',
  key: Buffer.concat([Buffer.from('302a300506032b6570032100', 'hex'), pub.subarray(10)])
};
const sig = packet.subarray(10);
const digest = createHash('blake2b512').update(readFileSync(file)).digest();
assert.ok(verify(null, digest, key, sig), 'Invalid MSI signature');
assert.ok(trusted.startsWith('trusted comment: '));
const comment = trusted.slice('trusted comment: '.length);
assert.ok(verify(null, Buffer.concat([sig, Buffer.from(comment)]), key, decode(global)), 'Invalid version signature');
assert.ok(comment.split('\t').includes('version:' + version));
const url = base + '/download/v' + version + '/' + file;
writeFileSync('latest.json', JSON.stringify({
  version, pub_date: new Date().toISOString(), platforms: { 'windows-x86_64': { signature, url } }
}, null, 2));
