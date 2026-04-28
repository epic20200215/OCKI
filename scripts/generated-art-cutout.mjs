import sharp from "sharp";

function averageColor(samples) {
  if (samples.length === 0) {
    return { r: 250, g: 250, b: 248 };
  }

  const totals = samples.reduce(
    (acc, item) => {
      acc.r += item.r;
      acc.g += item.g;
      acc.b += item.b;
      return acc;
    },
    { r: 0, g: 0, b: 0 }
  );

  return {
    r: totals.r / samples.length,
    g: totals.g / samples.length,
    b: totals.b / samples.length,
  };
}

function colorDistanceSquared(r, g, b, background) {
  const dr = r - background.r;
  const dg = g - background.g;
  const db = b - background.b;
  return dr * dr + dg * dg + db * db;
}

function isLowChroma(r, g, b, tolerance = 26) {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  return max - min <= tolerance;
}

function isBackgroundCandidate(r, g, b, background) {
  const brightness = (r + g + b) / 3;
  return (
    brightness >= 236 &&
    isLowChroma(r, g, b, 26) &&
    colorDistanceSquared(r, g, b, background) <= 38 * 38
  );
}

function trimTransparentBounds(data, width, height, margin = 8) {
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const alpha = data[(y * width + x) * 4 + 3];
      if (alpha === 0) {
        continue;
      }
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;
    }
  }

  if (maxX < minX || maxY < minY) {
    return { left: 0, top: 0, width, height };
  }

  const left = Math.max(0, minX - margin);
  const top = Math.max(0, minY - margin);
  const right = Math.min(width - 1, maxX + margin);
  const bottom = Math.min(height - 1, maxY + margin);

  return {
    left,
    top,
    width: right - left + 1,
    height: bottom - top + 1,
  };
}

function applyStraightBottomCutoff(data, width, height, ratio = 0.9) {
  const bounds = trimTransparentBounds(data, width, height, 0);
  const cutoffY = Math.max(
    bounds.top + 1,
    Math.min(height - 1, bounds.top + Math.round(bounds.height * ratio) - 1)
  );

  for (let y = cutoffY + 1; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      data[(y * width + x) * 4 + 3] = 0;
    }
  }
}

function collectForegroundComponents(data, width, height) {
  const visited = new Uint8Array(width * height);
  const components = [];

  function alphaAt(index) {
    return data[index * 4 + 3];
  }

  for (let index = 0; index < visited.length; index += 1) {
    if (visited[index] || alphaAt(index) === 0) {
      continue;
    }

    const queue = [index];
    const pixels = [];
    let head = 0;
    let touchesBorder = false;

    visited[index] = 1;

    while (head < queue.length) {
      const current = queue[head];
      head += 1;
      pixels.push(current);

      const x = current % width;
      const y = Math.floor(current / width);
      if (x === 0 || x === width - 1 || y === 0 || y === height - 1) {
        touchesBorder = true;
      }

      const neighbors = [];
      if (x > 0) neighbors.push(current - 1);
      if (x < width - 1) neighbors.push(current + 1);
      if (y > 0) neighbors.push(current - width);
      if (y < height - 1) neighbors.push(current + width);

      for (const neighbor of neighbors) {
        if (visited[neighbor] || alphaAt(neighbor) === 0) {
          continue;
        }
        visited[neighbor] = 1;
        queue.push(neighbor);
      }
    }

    components.push({ pixels, touchesBorder });
  }

  return components;
}

function removeSmallForegroundIslands(data, width, height) {
  const components = collectForegroundComponents(data, width, height);

  if (components.length <= 1) {
    return;
  }

  const sorted = [...components].sort((a, b) => b.pixels.length - a.pixels.length);
  const primary = sorted[0];
  const minKeepPixels = Math.max(64, Math.round(primary.pixels.length * 0.006));

  for (const component of components) {
    if (component === primary) {
      continue;
    }
    if (component.pixels.length >= minKeepPixels) {
      continue;
    }

    for (const pixel of component.pixels) {
      data[pixel * 4 + 3] = 0;
    }
  }
}

function keepLargestForegroundComponent(data, width, height) {
  const components = collectForegroundComponents(data, width, height);
  if (components.length <= 1) {
    return;
  }

  const primary = [...components].sort((a, b) => b.pixels.length - a.pixels.length)[0];
  const keep = new Set(primary.pixels);

  for (let index = 0; index < width * height; index += 1) {
    if (!keep.has(index)) {
      data[index * 4 + 3] = 0;
    }
  }
}

export async function buildTransparentCutout(sourcePath, options = {}) {
  const { data, info } = await sharp(sourcePath)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width, height } = info;
  const borderSamples = [];
  const sampleStep = Math.max(1, Math.round(Math.min(width, height) / 120));

  for (let x = 0; x < width; x += sampleStep) {
    for (const y of [0, height - 1]) {
      const offset = (y * width + x) * 4;
      const r = data[offset];
      const g = data[offset + 1];
      const b = data[offset + 2];
      if (((r + g + b) / 3) >= 236 && isLowChroma(r, g, b, 30)) {
        borderSamples.push({ r, g, b });
      }
    }
  }

  for (let y = 0; y < height; y += sampleStep) {
    for (const x of [0, width - 1]) {
      const offset = (y * width + x) * 4;
      const r = data[offset];
      const g = data[offset + 1];
      const b = data[offset + 2];
      if (((r + g + b) / 3) >= 236 && isLowChroma(r, g, b, 30)) {
        borderSamples.push({ r, g, b });
      }
    }
  }

  const background = averageColor(borderSamples);
  const visited = new Uint8Array(width * height);
  const queue = [];
  let head = 0;

  function enqueue(x, y) {
    const index = y * width + x;
    if (visited[index]) {
      return;
    }

    const offset = index * 4;
    const r = data[offset];
    const g = data[offset + 1];
    const b = data[offset + 2];

    if (!isBackgroundCandidate(r, g, b, background)) {
      return;
    }

    visited[index] = 1;
    queue.push(index);
  }

  for (let x = 0; x < width; x += 1) {
    enqueue(x, 0);
    enqueue(x, height - 1);
  }
  for (let y = 0; y < height; y += 1) {
    enqueue(0, y);
    enqueue(width - 1, y);
  }

  while (head < queue.length) {
    const index = queue[head];
    head += 1;

    const x = index % width;
    const y = Math.floor(index / width);

    if (x > 0) enqueue(x - 1, y);
    if (x < width - 1) enqueue(x + 1, y);
    if (y > 0) enqueue(x, y - 1);
    if (y < height - 1) enqueue(x, y + 1);
  }

  const output = Buffer.from(data);
  for (let index = 0; index < visited.length; index += 1) {
    if (!visited[index]) {
      continue;
    }
    const offset = index * 4;
    output[offset + 3] = 0;
  }

  removeSmallForegroundIslands(output, width, height);

  if (options.keepLargestComponentOnly) {
    keepLargestForegroundComponent(output, width, height);
  }

  if (typeof options.straightBottomRatio === "number") {
    applyStraightBottomCutoff(output, width, height, options.straightBottomRatio);
  }

  const bounds = trimTransparentBounds(output, width, height, 8);
  return sharp(output, { raw: { width, height, channels: 4 } }).extract(bounds);
}
