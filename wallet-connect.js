/* Shared Solana ownership UI. No transaction or broadcast methods. */
(() => {
  "use strict";
  const chain = "solana:mainnet";
  const wallets = new Set();
  const providers = [
    ["phantom", "Phantom", ["Phantom"]],
    ["solflare", "Solflare", ["Solflare"]],
    ["backpack", "Backpack", ["Backpack"]],
    ["jupiter", "Jupiter Wallet", ["Jupiter", "Jupiter Wallet"]],
    ["okx", "OKX Web3 Wallet", ["OKX Wallet", "OKX Web3 Wallet"]],
    ["trust", "Trust Wallet", ["Trust", "Trust Wallet"]],
  ];
  const registry = Object.freeze({register(...candidates) {
    for (const candidate of candidates) wallets.add(candidate);
    return () => { for (const candidate of candidates) wallets.delete(candidate); };
  }});
  window.addEventListener("wallet-standard:register-wallet", event => {
    if (typeof event.detail === "function") event.detail(registry);
  });
  window.dispatchEvent(new CustomEvent("wallet-standard:app-ready", {detail: registry}));

  const validAddress = value => typeof value === "string" && /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(value);
  // No external handoff has been admitted. Neither a URL payload nor a postMessage
  // is a source of accounts, signatures, or authentication for this connector.
  function forbiddenCallback(url) {
    const keys = new Set(["wallet_callback", "wallet_redirect", "redirect_link", "redirect_uri",
      "phantom_encryption_public_key", "solflare_encryption_public_key", "data", "nonce",
      "errorCode", "errorMessage", "public_key", "session", "signature"]);
    const suspicious = params => [...params.keys()].some(key => keys.has(key) || key.endsWith("_encryption_public_key"));
    return suspicious(url.searchParams) || suspicious(new URLSearchParams(url.hash.slice(1)));
  }
  function adapter(id) {
    const names = providers.find(p => p[0] === id)?.[2];
    const matches = [...wallets].filter(w => names?.includes(w?.name));
    if (matches.length !== 1) return null;
    const wallet = matches[0], features = wallet.features || {};
    const required = [["standard:connect", "connect"], ["standard:disconnect", "disconnect"],
      ["standard:events", "on"], ["solana:signMessage", "signMessage"]];
    return required.every(([feature, method]) => typeof features[feature]?.[method] === "function") ? wallet : null;
  }
  function usableAccount(account) {
    return validAddress(account?.address) && Array.isArray(account.chains) && account.chains.includes(chain)
      && Array.isArray(account.features) && account.features.includes("solana:signMessage");
  }
  function stopListening(cleanup) {
    try { if (typeof cleanup === "function") cleanup(); } catch { /* Local access is already cleared. */ }
  }

  function controller({request, authKey, synthetic = false}) {
    let host, language, identity, epoch = 0, selected = "", connection, unsubscribe, challengeBusy = false;
    let state, enabled = false, checked = false, verified, notice;
    const allowed = () => identity && enabled && !forbiddenCallback(new URL(location.href));
    function forget() {
      epoch++;
      const cleanup = unsubscribe;
      unsubscribe = connection = undefined;
      challengeBusy = false;
      stopListening(cleanup);
    }
    function syncIdentity() {
      const current = authKey();
      if (current !== identity) {
        forget();
        identity = current;
        state = verified = notice = undefined;
        enabled = checked = false;
      }
    }
    const current = (generation, key) => generation === epoch && key === authKey();
    function syncConnection() {
      if (connection && (adapter(selected) !== connection.wallet || !usableAccount(connection.account)
          || connection.account.address !== connection.address)) {
        forget();
        state = "changed";
        notice = undefined;
      }
      return connection;
    }
    function currentConnection(generation, key, pending) {
      if (!current(generation, key)) return false;
      if (syncConnection() === pending && allowed()) return true;
      if (connection === pending) forget();
      draw();
      return false;
    }
    async function read() {
      syncIdentity();
      if (!identity || forbiddenCallback(new URL(location.href))) return;
      const generation = epoch, key = identity;
      checked = true;
      try {
        const response = await request();
        if (!current(generation, key)) return;
        enabled = response.connect_enabled === true;
        verified = response.ownership_verified === true && validAddress(response.address) ? response : undefined;
      } catch {
        if (current(generation, key)) {
          forget();
          enabled = false;
          verified = undefined;
        }
      }
      draw();
    }
    function draw() {
      syncIdentity();
      syncConnection();
      if (!host?.isConnected) return;
      const t = (ru, en) => language === "en" ? en : ru;
      const blocked = forbiddenCallback(new URL(location.href));
      const usable = allowed();
      const labels = {
        connected: t("Подключён локально", "Connected locally"),
        verified: t("Владение подтверждено", "Ownership verified"),
        changed: t("Кошелёк изменился. Подключитесь снова.", "Wallet changed. Reconnect."),
        refused: t("Запрос отклонён или сессия истекла.", "Request declined or session expired."),
        unsupported: t("Нет совместимого Solana-провайдера", "No compatible Solana provider"),
        busy: t("Ожидание кошелька", "Waiting for wallet"),
      };
      host.innerHTML = `<section class="kc-wallet-panel" aria-label="Solana Wallet Connect">
        <h3>Solana Wallet Connect</h3>
        ${synthetic ? '<p class="kc-wallet-badge">SYNTHETIC / SIMULATION</p>' : ''}
        <label>${t("Кошелёк", "Wallet")}
          <select data-kc-select ${!usable || challengeBusy ? "disabled" : ""}>
            <option value="">${t("Выберите кошелёк", "Select wallet")}</option>
            ${providers.map(([id, name]) => `<option value="${id}" ${id === selected ? "selected" : ""}>${name}${adapter(id) ? "" : " · BLOCKED"}</option>`).join("")}
          </select>
        </label>
        <div class="kc-wallet-actions">
          <button type="button" data-kc-action="connect" ${usable && selected && adapter(selected) && !connection && !challengeBusy ? "" : "disabled"}>${t("Подключить", "Connect")}</button>
          <button type="button" data-kc-action="disconnect" ${connection ? "" : "disabled"}>${t("Отключить", "Disconnect")}</button>
          <button type="button" data-kc-action="verify" ${connection && !challengeBusy ? "" : "disabled"}>${t("Подтвердить адрес", "Verify address")}</button>
          <button type="button" data-kc-action="revoke" ${usable && verified && !challengeBusy ? "" : "disabled"}>${t("Отозвать привязку", "Revoke association")}</button>
        </div>
        <p data-kc-status role="status"></p><p data-kc-address></p><p data-kc-verified></p>
        <p>${t("Сеть проверки: Solana Mainnet", "Verification chain: Solana Mainnet")} · ${connection ? t("поддерживается аккаунтом", "supported by account") : t("не проверена", "unverified")}</p>
        <p>${t("Торговля и подпись транзакций", "Trading and transaction signing")} · BLOCKED</p>
        <p>${t("Переход из Telegram в мобильный кошелёк", "Telegram mobile wallet handoff")} · BLOCKED</p>
      </section>`;
      host.querySelector("[data-kc-status]").textContent = blocked ? t("Callback отклонён", "Callback rejected")
        : labels[notice || state] || (!usable ? "BLOCKED" : t("Кошелёк не подключён", "Wallet disconnected"));
      if (connection) host.querySelector("[data-kc-address]").textContent = connection.address;
      if (verified) host.querySelector("[data-kc-verified]").textContent =
        t("Подтверждённый адрес", "Verified address") + " · " + verified.address;
      host.querySelector("[data-kc-select]").onchange = async event => {
        const next = event.target.value, wallet = connection?.wallet;
        forget();
        selected = next;
        state = notice = undefined;
        draw();
        if (wallet) await disconnectProvider(wallet);
      };
      host.onclick = event => {
        const button = event.target.closest("[data-kc-action]");
        if (button && !button.disabled) void action(button.dataset.kcAction);
      };
    }
    async function disconnectProvider(wallet) {
      try { await wallet.features["standard:disconnect"].disconnect(); } catch { /* Local access already cleared. */ }
    }
    async function action(command) {
      syncIdentity();
      syncConnection();
      if (command === "disconnect" && connection) {
        const wallet = connection.wallet;
        forget();
        state = notice = undefined;
        draw();
        return disconnectProvider(wallet);
      }
      if (!allowed() || challengeBusy || (command === "verify" && !connection)) {
        draw();
        return;
      }
      const key = identity, generation = epoch;
      challengeBusy = true;
      notice = "busy";
      draw();
      try {
        if (command === "connect") {
          const wallet = adapter(selected);
          if (!wallet || connection) throw new Error();
          const response = await wallet.features["standard:connect"].connect();
          if (!current(generation, key)) return;
          const accounts = response?.accounts;
          const account = Array.isArray(accounts) && accounts.length === 1 ? accounts[0] : null;
          if (!allowed() || adapter(selected) !== wallet || !usableAccount(account)) {
            notice = "unsupported";
            await disconnectProvider(wallet);
            return;
          }
          const pending = {wallet, account, address: account.address};
          let subscribing = true, changed = false, cleanup;
          try {
            cleanup = wallet.features["standard:events"].on("change", () => {
              if (subscribing) changed = true;
              if (connection !== pending) return;
              forget();
              state = "changed";
              draw();
            });
            if (typeof cleanup !== "function" || changed || adapter(selected) !== wallet
                || !usableAccount(account) || account.address !== pending.address) throw new Error();
          } catch (error) {
            stopListening(cleanup);
            await disconnectProvider(wallet);
            throw error;
          } finally {
            subscribing = false;
          }
          unsubscribe = cleanup;
          connection = pending;
          state = "connected";
        } else if (command === "verify" && connection) {
          const pending = connection;
          const {wallet, account, address} = pending;
          const terms = {provider: selected, chain, address};
          const challenge = await request("challenge", terms);
          if (!currentConnection(generation, key, pending)) return;
          if (!/^[a-f0-9]{64}$/.test(challenge.challenge_id) || typeof challenge.message !== "string"
              || !Number.isSafeInteger(challenge.expires_at) || challenge.expires_at <= Date.now() / 1000) throw new Error();
          const message = new TextEncoder().encode(challenge.message);
          const [proof] = await wallet.features["solana:signMessage"].signMessage({account, message});
          if (!currentConnection(generation, key, pending)) return;
          if (!proof || !(proof.signature instanceof Uint8Array) || proof.signature.length !== 64
              || !(proof.signedMessage instanceof Uint8Array) || proof.signedMessage.length !== message.length
              || !message.every((byte, i) => byte === proof.signedMessage[i])) throw new Error();
          const signature = Array.from(proof.signature, byte => byte.toString(16).padStart(2, "0")).join("");
          const response = await request("verify", {...terms, challenge_id: challenge.challenge_id, signature});
          if (!currentConnection(generation, key, pending)) return;
          if (!response.ownership_verified || response.address !== address || response.chain !== chain
              || response.provider !== selected || response.trade_authorized !== false) throw new Error();
          verified = response;
          state = "verified";
        } else if (command === "revoke" && verified) {
          const response = await request("revoke", {});
          if (!current(generation, key)) return;
          if (response.ownership_verified !== false || response.trade_authorized !== false || response.address !== null)
            throw new Error();
          verified = undefined;
          state = connection ? "connected" : undefined;
        }
        notice = undefined;
      } catch {
        if (current(generation, key)) notice = "refused";
      } finally {
        if (current(generation, key)) {
          challengeBusy = false;
          draw();
        }
      }
    }
    return Object.freeze({mount(element, lang) {
      host = element;
      language = lang;
      draw();
      if (identity && !checked && !challengeBusy) void read();
    }, reset() {
      forget();
      enabled = checked = false;
      verified = state = notice = identity = undefined;
    }});
  }
  window.KeelWalletConnect = Object.freeze({controller});
})();
