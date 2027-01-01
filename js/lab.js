(() => {
  'use strict';

  const ACCENTS = 6;
  const MAX_SAMPLES = 150;
  const TF_URL = 'https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@4.22.0/dist/tf.min.js';
  const MOBILENET_URL = 'https://cdn.jsdelivr.net/npm/@tensorflow-models/mobilenet@2.1.1/dist/mobilenet.min.js';
  const SVG_NS = 'http://www.w3.org/2000/svg';

  const $ = id => document.getElementById(`tmachine-${id}`);
  const root = $('root');
  const stage = $('stage');
  const layer = $('cable-layer');
  const classList = $('class-list');
  const classColumn = $('class-column');
  const trainNode = $('train-node');
  const trainButton = $('train-button');
  const progressFill = $('train-progress-fill');
  const previewPanel = $('preview-panel');
  const previewScreen = $('preview-screen');
  const previewImage = $('preview-image');
  const previewPlaceholder = $('preview-placeholder');
  const previewFile = $('preview-file');
  const testCameraButton = $('test-camera');
const testCameraBox = $('test-camera-box');
const testVideo = $('test-video');
const stopTestCameraButton = $('stop-test-camera');
const cameraStatus = $('camera-status');

  let classes = [];
  let nextId = 1;
  let training = false;
  let model = null;
  let visionModel = null;
  let previewRun = 0;
  let smoothed = null;

  const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function svgEl(tag, className) {
    const node = document.createElementNS(SVG_NS, tag);
    if (className) node.setAttribute('class', className);
    return node;
  }

  function nameOf(id) {
    if (model) {
      const index = model.classIds.indexOf(id);
      if (index >= 0 && model.classNames[index]) return model.classNames[index];
    }
    const c = classes.find(item => item.id === id);
    return c ? (c.name.trim() || 'Unnamed class') : 'Removed class';
  }

  const accentVar = slot => `var(--tmachine-c${slot})`;

  function makeCable() {
    const group = svgEl('g', 'tmachine-cable');
    const path = svgEl('path', 'tmachine-cable-track');
    group.append(path);
    layer.append(group);
    return { group, path };
  }

  function rect(element) {
    const s = stage.getBoundingClientRect();
    const r = element.getBoundingClientRect();
    return {
      left: r.left - s.left,
      right: r.right - s.left,
      top: r.top - s.top,
      bottom: r.bottom - s.top,
      midX: r.left - s.left + r.width / 2,
      midY: r.top - s.top + r.height / 2
    };
  }

  function layoutCables() {
    const node = rect(trainNode);
    const button = rect(trainButton);
    const stacked = rect(classColumn).bottom <= node.top + 1;
    const count = classes.length;

    classes.forEach((c, i) => {
      const card = rect(c.card);
      let start, end, d;

      if (!stacked) {
        start = { x: card.right, y: card.midY };
        end = { x: node.left, y: button.midY + (i - (count - 1) / 2) * 11 };
        const bend = (end.x - start.x) * .55;
        d = `M ${start.x} ${start.y} C ${start.x + bend} ${start.y}, ${end.x - bend} ${end.y}, ${end.x} ${end.y}`;
      } else {
        start = { x: card.left, y: card.midY };
        end = { x: node.left, y: node.top + 22 + i * 11 };
        const bend = 20 + (count - 1 - i) * 8;
        d = `M ${start.x} ${start.y} C ${start.x - bend} ${start.y}, ${end.x - bend} ${end.y}, ${end.x} ${end.y}`;
      }

      c.cable.path.setAttribute('d', d);
    });

    const panel = rect(previewPanel);
    const screen = rect(previewScreen);
    let start, end, d;

    if (!stacked) {
      start = { x: node.right, y: button.midY };
      end = { x: panel.left, y: screen.midY };
      const bend = (end.x - start.x) * .55;
      d = `M ${start.x} ${start.y} C ${start.x + bend} ${start.y}, ${end.x - bend} ${end.y}, ${end.x} ${end.y}`;
    } else {
      start = { x: node.midX, y: node.bottom };
      end = { x: panel.midX, y: panel.top };
      const bend = (end.y - start.y) * .55;
      d = `M ${start.x} ${start.y} C ${start.x} ${start.y + bend}, ${end.x} ${end.y - bend}, ${end.x} ${end.y}`;
    }

    outputCable.path.setAttribute('d', d);
  }

  const outputCable = makeCable();
  let layoutQueued = false;

  function queueLayout() {
    if (layoutQueued) return;
    layoutQueued = true;
    requestAnimationFrame(() => {
      layoutQueued = false;
      layoutCables();
    });
  }

  const resizeWatcher = new ResizeObserver(queueLayout);
  [stage, classColumn, trainNode, previewPanel].forEach(element => resizeWatcher.observe(element));
  window.addEventListener('resize', queueLayout);

  const camera = { stream: null, onClose: null, request: 0 };

  function closeCamera() {
    camera.request++;
    camera.stream?.getTracks().forEach(track => track.stop());
    camera.stream = null;
    const onClose = camera.onClose;
    camera.onClose = null;
    onClose?.();
  }

async function openCamera(video, onClose) {
  closeCamera();

  const request = camera.request;
  camera.onClose = onClose;

  if (!navigator.mediaDevices?.getUserMedia) {
    throw new Error('Camera unavailable');
  }

  const stream = await navigator.mediaDevices.getUserMedia({
    video: {
      width: 480,
      height: 480,
      facingMode: 'user'
    },
    audio: false
  });

  if (request !== camera.request) {
    stream.getTracks().forEach(track => track.stop());
    return false;
  }

  camera.stream = stream;
  video.srcObject = stream;

  await video.play();

  return true;
}

let liveTestActive = false;
let liveTestFrame = null;

async function startTestCamera() {
  if (!model || training || liveTestActive) return;

  cameraStatus.textContent = '';
  testCameraBox.hidden = false;
  testVideo.hidden = false;
  previewImage.hidden = true;
  previewPlaceholder.hidden = true;
  testCameraButton.disabled = true;

  previewRun++;
  smoothed = null;

  try {
  const opened = await openCamera(testVideo, () => {
  liveTestActive = false;

  if (liveTestFrame) {
    cancelAnimationFrame(liveTestFrame);
    liveTestFrame = null;
  }

  testVideo.hidden = true;
  testVideo.srcObject = null;
  testCameraBox.hidden = true;

  previewImage.hidden = true;
  previewPlaceholder.hidden = false;

  testCameraButton.disabled = !model || training;
});

    if (!opened) return;

    liveTestActive = true;
    cameraStatus.textContent = 'Live testing is running.';
    runLiveTest();

  } catch (error) {
    console.error('Could not open testing camera:', error);

    closeCamera();
    testVideo.hidden = true;
    testVideo.srcObject = null;
    testCameraBox.hidden = true;
    previewPlaceholder.hidden = false;
    testCameraButton.disabled = !model || training;

    cameraStatus.textContent =
      'Camera unavailable. Allow camera access and try again.';
  }
}
async function runLiveTest() {
  if (!liveTestActive || !model || training) return;

  if (testVideo.readyState >= 2 && testVideo.videoWidth > 0) {
    try {
      const canvas = cropSquare(
        testVideo,
        testVideo.videoWidth,
        testVideo.videoHeight,
        true
      );

      await classify(canvas);
    } catch (error) {
      console.error('Live camera prediction failed:', error);
    }
  }

  if (liveTestActive) {
    liveTestFrame = requestAnimationFrame(runLiveTest);
  }
}
function stopTestCamera() {
  closeCamera();
}
window.addEventListener('pagehide', closeCamera);

  function cropSquare(source, width, height, mirror = false) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 224;
    const ctx = canvas.getContext('2d');
    const side = Math.min(width, height);

    if (mirror) {
      ctx.translate(224, 0);
      ctx.scale(-1, 1);
    }

    ctx.drawImage(
      source,
      (width - side) / 2,
      (height - side) / 2,
      side,
      side,
      0,
      0,
      224,
      224
    );

    return canvas;
  }

  function fileToCanvas(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const image = new Image();

      image.onload = () => {
        URL.revokeObjectURL(url);
        resolve(cropSquare(image, image.naturalWidth, image.naturalHeight));
      };

      image.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error('Not an image'));
      };

      image.src = url;
    });
  }

  function addClass() {
    if (training) return;

    const id = nextId++;
    const c = {
      id,
      slot: ((id - 1) % ACCENTS) + 1,
      samples: []
    };

    let number = classes.length + 1;
    while (classes.some(other => other.name === `Class ${number}`)) number++;
    c.name = `Class ${number}`;

    const card = el('article', 'tmachine-class-card');
    card.style.setProperty('--tmachine-accent', accentVar(c.slot));

    const top = el('div', 'tmachine-card-top');
    const name = el('input', 'tmachine-class-name');
    name.value = c.name;
    name.maxLength = 24;
    name.setAttribute('aria-label', 'Class name');

    const remove = el('button', 'tmachine-class-delete', 'Delete');
    remove.type = 'button';
    top.append(name, remove);

    const charge = el('div', 'tmachine-charge-row');
    charge.append(el('span', 'tmachine-charge-count'));

    const actions = el('div', 'tmachine-capture-actions');
    const webcam = el('button', 'tmachine-webcam-open', 'Webcam');
    webcam.type = 'button';

    const upload = el('label', 'tmachine-file-button');
    const file = el('input', 'tmachine-upload-input');
    file.type = 'file';
    file.accept = 'image/*';
    file.multiple = true;
    upload.append(file, el('span', '', 'Upload'));
    actions.append(webcam, upload);

    const hint = el('p', 'tmachine-capture-hint', 'Use your camera or upload from your device.');

    const box = el('div', 'tmachine-webcam-box');
    box.hidden = true;

    const video = el('video', 'tmachine-capture-video');
    video.muted = true;
    video.playsInline = true;

    const record = el('button', 'tmachine-record-button', 'Hold to record');
    record.type = 'button';

    const shut = el('button', 'tmachine-webcam-close', 'Close camera');
    shut.type = 'button';
    box.append(video, record, shut);

    const note = el('p', 'tmachine-card-note');
    note.setAttribute('role', 'status');

    const strip = el('ul', 'tmachine-sample-strip');
    card.append(top, charge, actions, hint, box, note, strip);

    Object.assign(c, { card, strip, note, record, cable: makeCable() });
    c.cable.group.style.setProperty('--tmachine-accent', accentVar(c.slot));

    classes.push(c);
    classList.append(card);
    resizeWatcher.observe(card);

    name.addEventListener('input', () => {
      c.name = name.value;
      refreshNames();
    });

    let armed = null;

    remove.addEventListener('click', () => {
      if (c.samples.length && !armed) {
        remove.textContent = 'Confirm delete';
        armed = setTimeout(() => {
          armed = null;
          remove.textContent = 'Delete';
        }, 3000);
        return;
      }

      clearTimeout(armed);
      deleteClass(c);
    });

    let recorder = null;

    const stopRecording = () => {
      clearInterval(recorder);
      recorder = null;
      record.classList.remove('tmachine-is-recording');
    };

    const startRecording = () => {
      if (recorder || training || !video.videoWidth) return;

      const snap = () => addSample(
        c,
        cropSquare(video, video.videoWidth, video.videoHeight, true)
      );

      record.classList.add('tmachine-is-recording');
      snap();
      recorder = setInterval(snap, 140);
    };

    webcam.addEventListener('click', async () => {
      note.textContent = '';

      if (!box.hidden) {
        closeCamera();
        return;
      }

      box.hidden = false;

      try {
        await openCamera(video, () => {
          stopRecording();
          box.hidden = true;
        });
      } catch {
        closeCamera();
        box.hidden = true;
        note.textContent = 'Camera unavailable. Allow camera access or use Upload.';
      }
    });

    shut.addEventListener('click', closeCamera);

    record.addEventListener('pointerdown', event => {
      record.setPointerCapture(event.pointerId);
      startRecording();
    });

    ['pointerup', 'pointercancel', 'lostpointercapture', 'blur'].forEach(type => {
      record.addEventListener(type, stopRecording);
    });

    record.addEventListener('keydown', event => {
      if (event.key === ' ' || event.key === 'Enter') {
        event.preventDefault();
        if (!event.repeat) startRecording();
      }
    });

    record.addEventListener('keyup', event => {
      if (event.key === ' ' || event.key === 'Enter') stopRecording();
    });

    record.addEventListener('contextmenu', event => event.preventDefault());

    async function takeFiles(files) {
      note.textContent = '';
      let skipped = 0;

      for (const item of files) {
        try {
          addSample(c, await fileToCanvas(item));
        } catch {
          skipped++;
        }
      }

      if (skipped) note.textContent = `${skipped} file(s) could not be read as pictures.`;
    }

    file.addEventListener('change', async () => {
      await takeFiles([...file.files]);
      file.value = '';
    });

    card.addEventListener('dragover', event => {
      event.preventDefault();
      card.classList.add('tmachine-is-drop-target');
    });

    card.addEventListener('dragleave', () => {
      card.classList.remove('tmachine-is-drop-target');
    });

    card.addEventListener('drop', event => {
      event.preventDefault();
      card.classList.remove('tmachine-is-drop-target');
      takeFiles([...event.dataTransfer.files]);
    });

    updateCharge(c);
    clearModel();
    queueLayout();
  }

  function deleteClass(c) {
    if (classes.length <= 2 || training) return;

    if (!c.card.querySelector('.tmachine-webcam-box').hidden) closeCamera();

    resizeWatcher.unobserve(c.card);
    c.card.remove();
    c.cable.group.remove();
    classes = classes.filter(item => item !== c);

    clearModel();
    queueLayout();
  }

  function addSample(c, canvas) {
    if (training || c.samples.length >= MAX_SAMPLES || !classes.includes(c)) return;

    const sample = { canvas, features: {} };
    const item = el('li');
    const thumb = el('button', 'tmachine-sample-thumb');
    thumb.type = 'button';
    thumb.title = 'Remove this picture';
    thumb.setAttribute('aria-label', 'Remove this picture');

    const image = el('img');
    image.alt = '';
    image.src = canvas.toDataURL('image/jpeg', .7);
    thumb.append(image);
    item.append(thumb);

    thumb.addEventListener('click', () => {
      if (training) return;
      c.samples.splice(c.samples.indexOf(sample), 1);
      item.remove();
      samplesChanged(c);
    });

    c.samples.push(sample);
    c.strip.append(item);
    c.strip.scrollLeft = c.strip.scrollWidth;
    samplesChanged(c);
  }

  function samplesChanged(c) {
    updateCharge(c);
    updateTrainControls();
  }

  function updateCharge(c) {
    c.card.querySelector('.tmachine-charge-count').textContent = `${c.samples.length} examples`;
  }

  function updateTrainControls() {
    const empty = classes.some(c => !c.samples.length);
    trainButton.disabled = training || empty;
    $('add-class').disabled = training;

    classes.forEach(c => {
      c.card.querySelector('.tmachine-class-delete').disabled = training || classes.length <= 2;
    });
  }

  function refreshNames() {
    if (model) {
      model.classIds.forEach((id, index) => {
        const c = classes.find(item => item.id === id);
        if (c) model.classNames[index] = c.name.trim() || 'Unnamed class';
      });
    }

    updateTrainControls();

    if (!model) return;

    $('confidence-list').querySelectorAll('[data-tmachine-name]').forEach(label => {
      label.textContent = nameOf(Number(label.dataset.tmachineName));
    });
  }

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = src;
      script.onload = resolve;
      script.onerror = () => {
        script.remove();
        reject(new Error(src));
      };
      document.head.append(script);
    });
  }

  const visionReady = (async () => {
    if (!window.tf) await loadScript(TF_URL);
    if (!window.mobilenet) await loadScript(MOBILENET_URL);
    visionModel = await window.mobilenet.load({ version: 2, alpha: 1 });
  })().catch(() => {});

  function normalise(values) {
    let sum = 0;
    for (const value of values) sum += value * value;
    const size = Math.sqrt(sum) || 1;
    return Float32Array.from(values, value => value / size);
  }

  function basicFeatures(canvas) {
    const small = document.createElement('canvas');
    small.width = small.height = 32;

    const ctx = small.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(canvas, 0, 0, 32, 32);

    const data = ctx.getImageData(0, 0, 32, 32).data;
    const layout = new Array(192).fill(0);
    const colours = new Array(64).fill(0);
    const edges = new Array(128).fill(0);
    const grey = [];

    for (let y = 0; y < 32; y++) {
      for (let x = 0; x < 32; x++) {
        const i = (y * 32 + x) * 4;
        const r = data[i], g = data[i + 1], b = data[i + 2];
        const cell = ((y >> 2) * 8 + (x >> 2)) * 3;

        layout[cell] += r;
        layout[cell + 1] += g;
        layout[cell + 2] += b;
        colours[(r >> 6) * 16 + (g >> 6) * 4 + (b >> 6)]++;
        grey.push((r + g + b) / 3);
      }
    }

    for (let y = 1; y < 31; y++) {
      for (let x = 1; x < 31; x++) {
        const dx = grey[y * 32 + x + 1] - grey[y * 32 + x - 1];
        const dy = grey[(y + 1) * 32 + x] - grey[(y - 1) * 32 + x];
        const angle = Math.floor(
          ((Math.atan2(dy, dx) + Math.PI) / (2 * Math.PI)) * 8
        ) % 8;

        edges[((y >> 3) * 4 + (x >> 3)) * 8 + angle] += Math.hypot(dx, dy);
      }
    }

    const mean = layout.reduce((a, value) => a + value, 0) / layout.length;

    return normalise([
      ...normalise(layout.map(value => value - mean)),
      ...normalise(colours),
      ...normalise(edges)
    ]);
  }

  async function featuresFor(canvas, engine) {
    if (engine === 'basic') return basicFeatures(canvas);

    await visionReady;

    if (!visionModel || !window.tf) {
      throw new Error('The visual model could not load. Check the internet connection and reload the page.');
    }

    const tensor = window.tf.tidy(() => visionModel.infer(canvas, true));

    try {
      return normalise(await tensor.data());
    } finally {
      tensor.dispose();
    }
  }

  function predict(W, b, x, K) {
    const D = x.length;
    const z = new Array(K);

    for (let k = 0; k < K; k++) {
      let sum = b[k];
      for (let d = 0; d < D; d++) sum += W[k * D + d] * x[d];
      z[k] = sum;
    }

    const max = Math.max(...z);
    const exp = z.map(value => Math.exp(value - max));
    const total = exp.reduce((a, value) => a + value, 0);
    return exp.map(value => value / total);
  }

  async function fit(X, y, K, onProgress) {
    const N = X.length;
    const D = X[0].length;
    const size = K * D + K;
    const rounds = 60;

    const params = new Float32Array(size);
    const m = new Float32Array(size);
    const v = new Float32Array(size);
    const grad = new Float32Array(size);

    const W = params.subarray(0, K * D);
    const b = params.subarray(K * D);

    for (let round = 1; round <= rounds; round++) {
      grad.fill(0);

      for (let n = 0; n < N; n++) {
        const x = X[n];
        const p = predict(W, b, x, K);

        for (let k = 0; k < K; k++) {
          const error = (p[k] - (y[n] === k ? 1 : 0)) / N;

          for (let d = 0; d < D; d++) {
            grad[k * D + d] += error * x[d];
          }

          grad[K * D + k] += error;
        }
      }

      for (let i = 0; i < size; i++) {
        const g = grad[i] + .001 * params[i];
        m[i] = .9 * m[i] + .1 * g;
        v[i] = .999 * v[i] + .001 * g * g;

        params[i] -= .04 * (m[i] / (1 - .9 ** round)) /
          (Math.sqrt(v[i] / (1 - .999 ** round)) + 1e-8);
      }

      if (round % 5 === 0) {
        onProgress(round / rounds);
        await sleep(0);
      }
    }

    return { W, b };
  }

  const setProgress = fraction => {
    progressFill.style.width = `${Math.round(fraction * 100)}%`;
  };

  async function train() {
    if (training || classes.some(c => !c.samples.length)) return;

    training = true;
    closeCamera();
    testCameraBox.hidden = true;
    clearModel();
    root.classList.add('tmachine-is-training');
    updateTrainControls();
    setProgress(0);

    try {
      await Promise.race([visionReady, sleep(20000)]);
      const engine = visionModel ? 'vision' : 'basic';
      console.log('Training engine:', engine);
console.log(
  'Samples per class:',
  classes.map(c => ({
    name: c.name,
    samples: c.samples.length
  }))
);
      const total = classes.reduce((sum, c) => sum + c.samples.length, 0);
      let done = 0;
      const features = [];

      for (const c of classes) {
        const list = [];

        for (const sample of c.samples) {
          if (!sample.features[engine]) {
            sample.features[engine] = await featuresFor(sample.canvas, engine);
          }

          list.push(sample.features[engine]);
          done++;

          if (done % 4 === 0 || done === total) {
            setProgress(done / total * .55);
            await sleep(0);
          }
        }

        features.push(list);
      }

      const K = classes.length;
      const X = features.flat();
      const y = features.flatMap((list, k) => list.map(() => k));
      const final = await fit(X, y, K, p => setProgress(.55 + p * .45));

      model = {
        W: final.W,
        b: final.b,
        engine,
        classIds: classes.map(c => c.id),
        classNames: classes.map(c => c.name.trim() || 'Unnamed class')
      };

      unlockPreview();
    } catch (error) {
      console.error(error);
      model = null;
    } finally {
      training = false;
      root.classList.remove('tmachine-is-training');
      updateTrainControls();
    }
  }

  function clearModel() {
  closeCamera();

  model = null;
  liveTestActive = false;

  if (liveTestFrame) {
    cancelAnimationFrame(liveTestFrame);
    liveTestFrame = null;
  }

  previewRun++;
  previewImage.hidden = true;
  previewImage.removeAttribute('src');

  testVideo.hidden = true;
  testVideo.srcObject = null;

  previewPlaceholder.hidden = false;
  previewPlaceholder.textContent = 'Locked. Train your model to open testing.';

  previewPanel.classList.add('tmachine-is-locked');
  previewFile.disabled = true;
  testCameraButton.disabled = true;
  testCameraBox.hidden = true;
  cameraStatus.textContent = '';

  $('confidence-list').textContent = '';
  setProgress(0);
  updateTrainControls();
}

  function unlockPreview() {
    previewPanel.classList.remove('tmachine-is-locked');
    previewPlaceholder.textContent = 'Upload a picture to test your model.';
    previewFile.disabled = false;
    testCameraButton.disabled = false;

    const list = $('confidence-list');
    list.textContent = '';

    model.classIds.forEach((id, index) => {
      const c = classes.find(item => item.id === id);
      const row = el('li', 'tmachine-confidence-row');
      const slot = c ? c.slot : (index % ACCENTS) + 1;
      row.style.setProperty('--tmachine-accent', accentVar(slot));

      const label = el('div', 'tmachine-confidence-label');
      const name = el('span', '', nameOf(id));
      name.dataset.tmachineName = id;

      label.append(name, el('span', 'tmachine-confidence-value', '0%'));

      const track = el('div', 'tmachine-confidence-track');
      track.append(el('span', 'tmachine-confidence-fill'));
      row.append(label, track);
      list.append(row);
    });
  }

  function showPrediction(predictions) {
    [...$('confidence-list').children].forEach((row, i) => {
      const percent = Math.round(predictions[i] * 100);
      row.querySelector('.tmachine-confidence-value').textContent = `${percent}%`;
      row.querySelector('.tmachine-confidence-fill').style.width = `${percent}%`;
    });
  }

  async function classify(canvas) {
    const current = model;
    const run = previewRun;
    if (!current) return;

    const x = await featuresFor(canvas, current.engine);
    if (current !== model || run !== previewRun) return;

    const predictions = predict(current.W, current.b, x, current.classIds.length);
    smoothed = smoothed && smoothed.length === predictions.length
      ? predictions.map((value, i) => smoothed[i] * .5 + value * .5)
      : predictions;

    showPrediction(smoothed);
  }

previewFile.addEventListener('change', async () => {
  const file = previewFile.files[0];
  previewFile.value = '';

  if (!file || !model) return;

  closeCamera();

  try {
    const canvas = await fileToCanvas(file);

    previewImage.src = canvas.toDataURL('image/jpeg', 0.9);
    previewImage.hidden = false;
    previewPlaceholder.hidden = true;

    previewRun++;
    smoothed = null;

    await classify(canvas);
  } catch (error) {
    console.error('Could not test the selected model:', error);
  }
});

testCameraButton.addEventListener('click', startTestCamera);
stopTestCameraButton.addEventListener('click', stopTestCamera);
  trainButton.addEventListener('click', train);
  $('add-class').addEventListener('click', addClass);

  addClass();
  addClass();
})();

/* theme */


const themeButton = document.getElementById("tmachine-theme-toggle");
const labRoot = document.getElementById("tmachine-root");

const sunIcon = `
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="12" r="3.5"
      fill="none" stroke="currentColor" stroke-width="2.2"/>
    <path d="M12 2v2.2M12 19.8V22M4.93 4.93l1.55 1.55
      M17.52 17.52l1.55 1.55M2 12h2.2M19.8 12H22
      M4.93 19.07l1.55-1.55M17.52 6.48l1.55-1.55"
      fill="none" stroke="currentColor" stroke-width="2.2"
      stroke-linecap="round"/>
  </svg>`;

const moonIcon = `
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M20.2 15.2A8.5 8.5 0 0 1 8.8 3.8
      8.7 8.7 0 1 0 20.2 15.2Z"
      fill="currentColor"/>
  </svg>`;

function setLabTheme(theme) {
  labRoot.dataset.tmachineTheme = theme;

  if (themeButton) {
    themeButton.innerHTML = theme === "dark" ? sunIcon : moonIcon;
    themeButton.title = theme === "dark" ? "Light mode" : "Dark mode";
    themeButton.setAttribute(
      "aria-label",
      theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
    );
  }

  try {
    localStorage.setItem("tmachine-theme", theme);
  } catch (error) {}
}

let savedTheme;

try {
  savedTheme = localStorage.getItem("tmachine-theme");
} catch (error) {}

setLabTheme(savedTheme === "light" ? "light" : "dark");

themeButton?.addEventListener("click", () => {
  setLabTheme(
    labRoot.dataset.tmachineTheme === "dark" ? "light" : "dark"
  );
});