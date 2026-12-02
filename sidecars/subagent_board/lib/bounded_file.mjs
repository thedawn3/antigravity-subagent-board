import { closeSync, constants, fstatSync, openSync, readSync } from 'node:fs';

export function readBoundedFile(path, maxBytes, { tail = false } = {}) {
  const fd = openSync(path, constants.O_RDONLY | constants.O_NONBLOCK | (constants.O_NOFOLLOW || 0));
  try {
    const stat = fstatSync(fd);
    if (!stat.isFile()) return { stat, bytes: null, truncated: false };
    const start = tail ? Math.max(0, stat.size - maxBytes) : 0;
    const buf = Buffer.allocUnsafe(Math.min(stat.size, maxBytes + (tail ? 0 : 1)));
    let bytesRead = 0;
    while (bytesRead < buf.length) {
      const n = readSync(fd, buf, bytesRead, buf.length - bytesRead, start + bytesRead);
      if (!n) break;
      bytesRead += n;
    }
    const truncated = tail ? start > 0 : bytesRead > maxBytes;
    let first = 0;
    if (tail && truncated) {
      const previous = Buffer.alloc(1);
      if (readSync(fd, previous, 0, 1, start - 1) !== 1 || previous[0] !== 10) {
        const newline = buf.subarray(0, bytesRead).indexOf(10);
        first = newline < 0 ? bytesRead : newline + 1;
      }
    }
    return { stat, bytes: buf.subarray(first, Math.min(bytesRead, maxBytes)), truncated };
  } finally {
    closeSync(fd);
  }
}
