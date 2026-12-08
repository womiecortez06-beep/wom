(() => {
  const passwordSalt = 'efa572059fbb04ab1c9f0720ebcba1e4';
  const passwordHash = '2c8e2db158358df802946a6d7aeb796b3d7d0de7ba2477f1bcd7d1e9e779516e';
  const passwordIterations = 600000;

  function hexToBytes(hex) {
    const bytes = new Uint8Array(hex.length / 2);
    for (let index = 0; index < bytes.length; index += 1) {
      bytes[index] = parseInt(hex.slice(index * 2, index * 2 + 2), 16);
    }
    return bytes;
  }

  async function matchesPassword(password) {
    if (!window.crypto || !window.crypto.subtle) {
      throw new Error('Web Crypto is unavailable in this browser.');
    }

    const key = await window.crypto.subtle.importKey(
      'raw',
      new TextEncoder().encode(password),
      'PBKDF2',
      false,
      ['deriveBits']
    );
    const derived = await window.crypto.subtle.deriveBits({
      name: 'PBKDF2',
      salt: hexToBytes(passwordSalt),
      iterations: passwordIterations,
      hash: 'SHA-256'
    }, key, 256);
    const actualHash = new Uint8Array(derived);
    const expectedHash = hexToBytes(passwordHash);
    let difference = 0;

    for (let index = 0; index < actualHash.length; index += 1) {
      difference |= actualHash[index] ^ expectedHash[index];
    }

    return difference === 0;
  }

  document.querySelectorAll('[data-document-password]').forEach(link => {
    link.addEventListener('click', async event => {
      event.preventDefault();
      const password = window.prompt(`Enter the password to download the ${link.dataset.documentName}.`);
      if (password === null) return;

      try {
        if (!await matchesPassword(password)) {
          window.alert('Incorrect password.');
          return;
        }
      } catch (error) {
        console.error('Document password verification failed.', error);
        window.alert('Password verification failed in this browser. Please try another browser.');
        return;
      }

      const download = document.createElement('a');
      download.href = link.href;
      download.download = link.download || '';
      download.hidden = true;
      document.body.appendChild(download);
      download.click();
      download.remove();
    });
  });
})();
