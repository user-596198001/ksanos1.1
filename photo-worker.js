/* Shrinks a photo off the main thread, so the page never stutters: longest side 1600 px, JPEG. */
onmessage = function (e) {
  createImageBitmap(e.data.file).then(function (b) {
    var k = Math.min(1, 1600 / Math.max(b.width, b.height)), c = new OffscreenCanvas(Math.round(b.width * k), Math.round(b.height * k)); c.getContext('2d').drawImage(b, 0, 0, c.width, c.height); b.close();
    return c.convertToBlob({ type: 'image/jpeg', quality: .86 });
  }).then(function (blob) { postMessage({ id: e.data.id, blob: blob }); }, function () { postMessage({ id: e.data.id }); });
};
