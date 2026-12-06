// Shared by the homepage, privacy page and static legal pages.
const legalRoutes = {pt:'identificacao-legal.html',en:'legal-information.html',fr:'mentions-legales.html'};
const legalLabels = {pt:'Identificação legal',en:'Legal information',fr:'Mentions légales'};
const facilityLegalLabels = {pt:'Consultar identificação legal dos estabelecimentos',en:'View the healthcare facilities’ legal information',fr:'Consulter les informations légales des établissements de santé'};
function updateLegalLinks(language) {
  document.querySelectorAll('.educational-disclaimer').forEach(node => {
    node.textContent = educationalContent[language].short;
  });
  document.querySelectorAll('.legal-link').forEach(link => {
    link.href = legalRoutes[language];
    link.textContent = legalLabels[language];
  });
  document.querySelectorAll('.facilities-legal-link').forEach(link => {
    link.href = `${legalRoutes[language]}#estabelecimentos`;
    link.textContent = facilityLegalLabels[language];
  });
}
updateLegalLinks(document.documentElement.lang.split('-')[0]);
document.querySelectorAll('.legal-language-nav a').forEach(link => link.addEventListener('click', () => {
  try { localStorage.setItem('meet-your-gut-language', link.getAttribute('lang').split('-')[0]); } catch (_) {}
}));
document.querySelectorAll('#year').forEach(node => { node.textContent = new Date().getFullYear(); });
