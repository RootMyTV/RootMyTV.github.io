// the meat of the CVE-2017-5070 exploit lives in here (TODO)

class Api {
  add(a, b) { return a + b; }
}

const api = new Api();

self.onmessage = function (e) {
  const { id, method, args } = e.data;
  Promise.resolve()
    .then(() => {
      if (method === 'constructor' || typeof api[method] !== 'function') {
        throw new Error('No such method: ' + method);
      }
      return api[method].apply(api, args);
    })
    .then(
      result => self.postMessage({ id, result }),
      err => self.postMessage({ id, error: { message: err.message, stack: err.stack } })
    );
};
