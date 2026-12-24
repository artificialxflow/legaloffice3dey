/*
 * Content script strictly scoped to https://lawyer.adliran.ir/*
 * Zero-password policy: never reads passwords, OTP fields, or auth cookies.
 * Reads visible contract/client rows from the lawyer's active session and posts
 * them to the legal office panel using the user's revocable SyncToken.
 */

(function () {
  function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  function getDelayForSpeed(speedMode) {
    if (speedMode === 'SLOW') return 5000;
    if (speedMode === 'FAST') return 1000;
    return 3000;
  }

  function extractVisibleRows() {
    const rows = Array.from(document.querySelectorAll('table tbody tr'));
    const contracts = [];

    for (const row of rows) {
      const cells = Array.from(row.querySelectorAll('td')).map((td) =>
        (td.textContent || '').trim()
      );
      if (cells.length < 3) continue;

      const contractNumber = cells[0].replace(/[^\d۰-۹]/g, '');
      const clientFullName = cells[1];
      const nationalId = cells[2].replace(/[^\d۰-۹]/g, '');
      const phone = cells[3] || '';
      const caseTitle = cells[4] || `قرارداد وکالت ${contractNumber}`;

      if (!contractNumber || !clientFullName || nationalId.length < 8) {
        continue;
      }

      contracts.push({
        contractNumber,
        clientFullName,
        nationalId,
        phone,
        caseTitle,
      });
    }

    return contracts;
  }

  chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (!message || message.type !== 'START_ADLIRAN_SYNC') return false;

    (async () => {
      const startedAt = Date.now();
      let currentSpeed = message.speedMode || 'NORMAL';
      let delayMs = getDelayForSpeed(currentSpeed);
      const endpoint = `${message.panelUrl}/api/integrations/adliran/import`;

      const contracts = extractVisibleRows();
      if (contracts.length === 0) {
        sendResponse({
          ok: false,
          error: 'در صفحه فعلی جدول قرارداد یا موکل فعالی شناسایی نشد.',
        });
        return;
      }

      // Adaptive backoff if FAST mode experiences slow responses
      const batchSize = 50;
      let totalNew = 0;
      let totalDup = 0;

      for (let i = 0; i < contracts.length; i += batchSize) {
        const chunk = contracts.slice(i, i + batchSize);
        const reqStart = Date.now();

        const res = await fetch(endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${message.syncToken}`,
          },
          body: JSON.stringify({
            source: 'EXTENSION',
            speedMode: currentSpeed,
            contracts: chunk,
          }),
        });

        const reqDuration = Date.now() - reqStart;
        if (currentSpeed === 'FAST' && reqDuration > 4500) {
          currentSpeed = 'NORMAL';
          delayMs = getDelayForSpeed('NORMAL');
        }

        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          sendResponse({
            ok: false,
            error: errData.error || 'ارسال داده به پنل ناموفق بود.',
          });
          return;
        }

        const data = await res.json();
        if (data && data.job) {
          totalNew += data.job.newClientsCount || 0;
          totalDup += data.job.duplicateCount || 0;
        }

        if (i + batchSize < contracts.length) {
          await sleep(delayMs);
        }
      }

      sendResponse({
        ok: true,
        total: contracts.length,
        newClients: totalNew,
        duplicates: totalDup,
        durationSec: Math.max(1, Math.round((Date.now() - startedAt) / 1000)),
      });
    })().catch(() => {
      sendResponse({ ok: false, error: 'خطای شبکه هنگام ارتباط با پنل دفتر.' });
    });

    return true; // keep async message channel open
  });
})();
