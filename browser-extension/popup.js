const panelUrlInput = document.getElementById('panelUrl');
const syncTokenInput = document.getElementById('syncToken');
const speedModeSelect = document.getElementById('speedMode');
const startBtn = document.getElementById('startBtn');
const statusEl = document.getElementById('status');

function setStatus(message) {
  statusEl.textContent = message;
}

chrome.storage.local.get(['panelUrl', 'speedMode'], (stored) => {
  if (stored.panelUrl) panelUrlInput.value = stored.panelUrl;
  if (stored.speedMode) speedModeSelect.value = stored.speedMode;
});

startBtn.addEventListener('click', async () => {
  const panelUrl = panelUrlInput.value.trim().replace(/\/+$/, '');
  const syncToken = syncTokenInput.value.trim();
  const speedMode = speedModeSelect.value;

  if (!panelUrl || !/^https?:\/\//.test(panelUrl)) {
    setStatus('لطفاً آدرس معتبر پنل را وارد کنید.');
    return;
  }

  if (!syncToken.startsWith('sn_adl_')) {
    setStatus('کلید همگام‌سازی معتبر نیست (با sn_adl_ شروع می‌شود).');
    return;
  }

  await chrome.storage.local.set({ panelUrl, speedMode });
  startBtn.disabled = true;
  setStatus('در حال شروع استخراج از تب فعال عدل ایران...');

  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    const activeTab = tabs[0];
    if (!activeTab || !activeTab.id || !activeTab.url || !activeTab.url.startsWith('https://lawyer.adliran.ir/')) {
      setStatus('لطفاً ابتدا تب سامانه عدل ایران (lawyer.adliran.ir) را باز کنید.');
      startBtn.disabled = false;
      return;
    }

    chrome.tabs.sendMessage(
      activeTab.id,
      { type: 'START_ADLIRAN_SYNC', panelUrl, syncToken, speedMode },
      (response) => {
        startBtn.disabled = false;
        if (chrome.runtime.lastError) {
          setStatus('اسکریپت صفحه فعال نیست؛ صفحه عدل ایران را یک‌بار تازه‌سازی کنید.');
          return;
        }
        if (response && response.ok) {
          setStatus(`استخراج انجام شد. کل: ${response.total}، جدید: ${response.newClients}، تکراری: ${response.duplicates}`);
        } else {
          setStatus((response && response.error) || 'خطا در ارسال اطلاعات به پنل.');
        }
      }
    );
  });
});
