/* ==========================================================================
   Kód života – nastavenia platieb a e-mailov (jediné miesto na úpravu)
   ==========================================================================
   1) E-MAIL: všetky formuláre (rezervácia, koučing, SuperJump) sa posielajú
      na túto adresu cez službu FormSubmit. Pri úplne prvom odoslaní príde na
      adresu e-mail „Activate Form“ – treba raz kliknúť na tlačidlo v ňom.
   2) PLATBY: sem vlož odkazy Stripe Payment Links (karta Visa/Mastercard,
      Apple Pay, Google Pay, PayPal). Platba sa otvára v tom istom okne.
      Kým je odkaz prázdny '', doplnkové tlačidlá platby sa nezobrazia.
   ========================================================================== */
window.KZ = {
  email: 'traudt.martina@gmail.com',
  pay: {
    one:   'https://buy.stripe.com/14AaEW1O77g34FubJQgIo03', // Koučing a mentoring – individuálne stretnutie 45 €
    pack3: 'https://buy.stripe.com/8x28wOeATeIv1tig06gIo04', // Cesta k zmene – balík 3 stretnutí 125 €
    pack6: 'https://buy.stripe.com/00w9ASgJ143R8VK8xEgIo05', // Cesta k sebe – balík 6 stretnutí 240 €
    jump:  'https://buy.stripe.com/bJe4gy1O7gQD2xm29ggIo06'  // Kurz SuperJump 99 €
  }
};

/* Odoslanie formulára e-mailom. Vráti Promise, ktorý sa splní len ak
   služba potvrdí doručenie (inak vyhodí chybu). */
KZ.send = async function (data) {
  try { return await KZ.post(data); }
  catch (x) {
    /* Záložné riešenie: ak služba neodpovie, otvorí sa návštevníkovi e-mail
       s vyplnenými údajmi – stačí ho odoslať. */
    const body = Object.keys(data).filter(k => k[0] !== '_' && data[k]).map(k => k + ': ' + data[k]).join('\n');
    location.href = 'mailto:' + KZ.email + '?subject=' + encodeURIComponent(data._subject || 'Správa z webu') + '&body=' + encodeURIComponent(body);
    throw new Error('mailto');
  }
};
KZ.failMsg = 'Formulár sa nepodarilo odoslať priamo, preto sa ti otvoril e-mail s vyplnenými údajmi – stačí ho odoslať. Ak sa neotvoril, napíš mi na ' + KZ.email + '.';
KZ.post = async function (data) {
  const r = await fetch('https://formsubmit.co/ajax/' + KZ.email, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(Object.assign({ _template: 'table', _captcha: 'false' }, data))
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || String(j.success) !== 'true') {
    console.warn('FormSubmit:', r.status, j.message); // napr. „This form needs Activation…“ = treba kliknúť na Activate Form v e-maile
    throw new Error(j.message || r.status);
  }
  return j;
};

/* Odkaz na platbu pre danú ponuku, alebo '' ak ešte nie je nastavený. */
KZ.payUrl = key => (KZ.pay && KZ.pay[key]) || '';

/* Zobrazí všetky prvky s data-pay="kľúč", ktoré majú nastavený odkaz. */
KZ.showPay = (root = document) => root.querySelectorAll('[data-pay]').forEach(a => {
  const u = KZ.payUrl(a.dataset.pay);
  if (u) { a.href = u; a.hidden = false; a.removeAttribute('data-svc'); }
});
